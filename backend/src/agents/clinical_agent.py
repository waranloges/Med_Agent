import base64
import time
import json
import os
from typing import Annotated, TypedDict, List, Optional, Literal
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
from langgraph.checkpoint.memory import MemorySaver
from langchain_core.messages import BaseMessage, SystemMessage, HumanMessage
from langchain_core.runnables.config import RunnableConfig
from src.core.config import llm, vision_llm
from src.services.imaging_service import monai_engine

# --- 1. STATE ---
class AgentState(TypedDict):
    messages: Annotated[List[BaseMessage], add_messages]
    image_bytes: Optional[bytes]      
    vision_report: Optional[str]      

# --- 2. RADIOLOGIST ---
def radiologist_node(state: AgentState):
    print(f"\n[{time.strftime('%H:%M:%S')}] DEBUG: Entering RADIOLOGIST")
    
    # Step A: Run DenseNet121 / UNet local MONAI deep learning
    modality = "general"
    query = state["messages"][-1].content.lower()
    if any(m in query for m in ["xray", "x-ray", "x ray"]):
        modality = "xray"
        
    engine_result = monai_engine.analyze_scan(state["image_bytes"], modality=modality)
    print(f"DEBUG MONAI Result: {engine_result}")
    
    # Step B: Run Gemini Vision with mathematical context appended
    base64_image = base64.b64encode(state["image_bytes"]).decode("utf-8")
    
    prompt = [
        SystemMessage(content=f"Analyze this clinical scan technically. You MUST factor in this mathematical prediction computed by our low-level PyTorch neural net: {engine_result}. Acknowledge this engine result in your clinical summary."),
        HumanMessage(content=[
            {"type": "text", "text": "Analyze scan."},
            {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{base64_image}"}}
        ])
    ]
    response = vision_llm.invoke(prompt)
    
    # Append the raw confidence score to the end of the report for the Primary Care agent to relay
    final_output = f"RADIOLOGY:\n{response.content}\n\n[PyTorch Analytics Result: {engine_result}]"
    
    return {"vision_report": final_output, "image_bytes": None}

# --- 2b. MEDICAL RECORDS CLERK ---
def medical_records_node(state: AgentState):
    print(f"\n[{time.strftime('%H:%M:%S')}] DEBUG: Entering MEDICAL_RECORDS")
    base64_image = base64.b64encode(state["image_bytes"]).decode("utf-8")
    
    prompt = [
        SystemMessage(content="You are a clinical transcriber. Extract all clinical text, doctor's notes, summaries, and patient instructions exactly as they appear in this document. Do not hallucinate radiology findings."),
        HumanMessage(content=[
            {"type": "text", "text": "Extract notes from document."},
            {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{base64_image}"}}
        ])
    ]
    response = vision_llm.invoke(prompt)
    return {"vision_report": f"MEDICAL RECORD / NOTES: {response.content}", "image_bytes": None}

# --- 3. PATHOLOGIST ---
def pathologist_node(state: AgentState, config: RunnableConfig):
    print(f"\n[{time.strftime('%H:%M:%S')}] DEBUG: Entering PATHOLOGIST")
    thread_id = config.get("configurable", {}).get("thread_id", "default")
    
    base64_image = base64.b64encode(state["image_bytes"]).decode("utf-8")
    
    sys_prompt = """Extract all biomarkers and patient metadata from this lab report.
CRITICAL RULE: If the uploaded document does NOT contain blood test data or biomarkers (e.g. it is a clinical note or prescription), you MUST leave the 'biomarkers' array empty []. Do NOT hallucinate or invent data.

Return ONLY valid JSON in this format:
{
  "patient_data": {
    "name": "Extracted Name (or Unknown)",
    "age": "Extracted Age (or Unknown)",
    "gender": "Extracted Gender (or Unknown)",
    "date": "Report Date (or Unknown)",
    "lab": "Lab Provider/Name (or Unknown)"
  },
  "biomarkers": [
    {"test": "Glucose", "value": "105", "range": "70-99", "status": "High"}
  ],
  "summary": "Brief clinical summary of findings"
}"""
    
    prompt = [
        SystemMessage(content=sys_prompt),
        HumanMessage(content=[
            {"type": "text", "text": "Extract data."},
            {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{base64_image}"}}
        ])
    ]
    response = vision_llm.invoke(prompt)
    
    # Parse and clean JSON
    json_text = response.content.strip()
    if json_text.startswith("```json"):
        json_text = json_text[7:]
    if json_text.endswith("```"):
        json_text = json_text[:-3]
    json_text = json_text.strip()
    
    try:
        new_data = json.loads(json_text)
    except json.JSONDecodeError:
        new_data = {"raw_text": response.content}
        
    # Save to file iteratively
    report_dir = os.path.join("data", "reports")
    os.makedirs(report_dir, exist_ok=True)
    report_file = os.path.join(report_dir, f"{thread_id}_report.json")
    
    history = {}
    if os.path.exists(report_file):
        try:
            with open(report_file, "r") as f:
                history = json.load(f)
        except Exception as e:
            print(f"Error loading history json: {e}")
            
    next_id = len(history) + 1
    history[f"image {next_id}"] = new_data
    
    with open(report_file, "w") as f:
        json.dump(history, f, indent=2)
    
    summary_text = new_data.get("summary", "Data successfully extracted to JSON patient file.")
    return {"vision_report": f"PATHOLOGY (New Lab Extracted): {summary_text}", "image_bytes": None}

# --- 4. PRIMARY CARE ---
def primary_care_node(state: AgentState, config: RunnableConfig):
    print(f"\n[{time.strftime('%H:%M:%S')}] DEBUG: Entering PRIMARY_CARE")
    thread_id = config.get("configurable", {}).get("thread_id", "default")
    
    active_report = state.get("vision_report") or "No new scan/report findings in this turn."
    
    # Load past report history
    lab_history = ""
    report_file = os.path.join("data", "reports", f"{thread_id}_report.json")
    if os.path.exists(report_file):
        try:
            with open(report_file, "r") as f:
                history = json.load(f)
                lab_history = f"\n[PATIENT LAB HISTORY JSON DATABASE]:\n{json.dumps(history, indent=2)}\n"
        except Exception:
            pass
    
    sys_msg = SystemMessage(content="You are Med-Agent-X. Explain findings simply to the patient. "
                                    "You have access to the PATIENT LAB HISTORY JSON database. "
                                    "CRITICAL RULE: DO NOT print or summarize the entire lab history database unless explicitly asked. "
                                    "Only reference specific historical biomarkers if they are highly relevant to answering the user's current question. "
                                    "When summarizing a newly uploaded scan or report, focus only on the [INTERNAL NEW REPORT] findings and ignore the past history unless contextually necessary.")
    
    user_context = f"{lab_history}\n[INTERNAL NEW REPORT]: {active_report}\n"
    
    # Strip images from history to keep Swagger fast
    clean_history = []
    for m in state["messages"]:
        if isinstance(m.content, list):
            text = next((i["text"] for i in m.content if i["type"] == "text"), "Image Analysis")
            clean_history.append(HumanMessage(content=text))
        else:
            clean_history.append(m)

    response = llm.invoke([sys_msg] + clean_history + [HumanMessage(content=user_context)])
    
    # Explicitly clear image and report from memory state
    return {
        "messages": [response], 
        "vision_report": None,
        "image_bytes": None 
    }

# --- 5. ROUTER ---
def route_input(state: AgentState) -> Literal["radiologist", "pathologist", "medical_records", "primary_care"]:
    print(f"\n[{time.strftime('%H:%M:%S')}] DEBUG: ROUTER CHECK")
    if state.get("image_bytes"):
        query = state["messages"][-1].content.lower()
        # Prioritize imaging terms so "MRI report" goes to Radiologist
        if any(m in query for m in ["mri", "scan", "xray", "x-ray", "ultrasound", "ct", "radiology", "image"]):
            return "radiologist"
        # Prioritize lab terms
        if any(w in query for w in ["blood", "test", "lab", "glucose", "biomarker"]):
            return "pathologist"
        # Check for general medical reports/notes
        if any(w in query for w in ["document", "note", "letter", "prescription", "record", "summary", "doctors", "report"]):
            return "medical_records"
        
        # Default fallback if image uploaded but unclear intent
        return "medical_records"
    return "primary_care"

builder = StateGraph(AgentState)
builder.add_node("radiologist", radiologist_node)
builder.add_node("pathologist", pathologist_node)
builder.add_node("medical_records", medical_records_node)
builder.add_node("primary_care", primary_care_node)

builder.add_conditional_edges(START, route_input, {
    "radiologist": "radiologist", 
    "pathologist": "pathologist", 
    "medical_records": "medical_records",
    "primary_care": "primary_care"
})
builder.add_edge("radiologist", "primary_care")
builder.add_edge("pathologist", "primary_care")
builder.add_edge("medical_records", "primary_care")
builder.add_edge("primary_care", END)

memory = MemorySaver()
clinical_graph = builder.compile(checkpointer=memory)
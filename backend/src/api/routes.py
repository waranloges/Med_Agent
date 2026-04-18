from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from src.agents.clinical_agent import clinical_graph
from langchain_core.messages import HumanMessage
import logging

# Set up logging to see the Agent flow in your terminal
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter()

@router.post("/chat")
async def chat_endpoint(
    prompt: str = Form(...),           # User's question or command
    thread_id: str = Form("default"),  # Memory session ID
    file: UploadFile = File(None)      # Optional: Medical scan or Lab report
):
    try:
        image_bytes = None
        
        # 1. Process the file if uploaded
        if file:
            # Validate file type (Optional but good for Phase 3)
            if file.content_type not in ["image/jpeg", "image/png", "application/octet-stream"]:
                logger.warning(f"Unsupported file type uploaded: {file.content_type}")
            
            image_bytes = await file.read()
            logger.info(f"File received: {file.filename} ({len(image_bytes)} bytes)")

        # 2. Prepare the payload for LangGraph
        # Note: image_bytes can be None; the Router handles this.
        inputs = {
            "messages": [HumanMessage(content=prompt)],
            "image_bytes": image_bytes
        }
        
        # 3. Configure the thread for working memory
        config = {"configurable": {"thread_id": thread_id}}
        
        # 4. Invoke the Multi-Agent System
        logger.info(f"Invoking Clinical Graph for thread: {thread_id}")
        result = clinical_graph.invoke(inputs, config=config)
        
        # 5. Extract the final response from the Primary Care Agent
        final_answer = result["messages"][-1].content
        
        return {
            "status": "success",
            "thread_id": thread_id,
            "response": final_answer
        }

    except Exception as e:
        logger.error(f"Error in chat_endpoint: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal Server Error: {str(e)}")

# Optional: Add an endpoint to clear memory/history
@router.delete("/chat/reset")
async def reset_chat(thread_id: str):
    # In a real app, you'd clear the MemorySaver checkpointer here
    return {"message": f"Memory for thread {thread_id} reset (Simulated)"}

import os
import json

@router.get("/chat/reports")
async def get_patient_reports(thread_id: str):
    report_file = os.path.join("data", "reports", f"{thread_id}_report.json")
    if os.path.exists(report_file):
        try:
            with open(report_file, "r") as f:
                history = json.load(f)
                # Map dict of "image X": {...} into a list for the frontend
                reports_list = []
                for key, data in history.items():
                    reports_list.append({
                        "id": key,
                        "patient_data": data.get("patient_data", {}),
                        "biomarkers": data.get("biomarkers", []),
                        "summary": data.get("summary", "")
                    })
                return {"status": "success", "reports": reports_list}
        except Exception as e:
            logger.error(f"Failed parsing report: {e}")
            raise HTTPException(status_code=500, detail="Error reading report history.")
    
    return {"status": "success", "reports": []}

@router.delete("/chat/reports/{report_id}")
async def delete_patient_report(report_id: str, thread_id: str):
    report_file = os.path.join("data", "reports", f"{thread_id}_report.json")
    if os.path.exists(report_file):
        try:
            with open(report_file, "r") as f:
                history = json.load(f)
            
            if report_id in history:
                del history[report_id]
                
                with open(report_file, "w") as f:
                    json.dump(history, f, indent=2)
                
                return {"status": "success", "message": f"Deleted {report_id}"}
            else:
                raise HTTPException(status_code=404, detail="Report ID not found.")
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Failed deleting report: {e}")
            raise HTTPException(status_code=500, detail="Error deleting report.")
    
    raise HTTPException(status_code=404, detail="Report history not found.")
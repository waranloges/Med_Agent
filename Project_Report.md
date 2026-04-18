# Med-Agent-X — Project Report
**Clinical AI Assistant with Multi-Agent Routing and Perpetual Memory**

## Abstract
Med-Agent-X is an advanced, full-stack medical AI application built to simulate a complex clinical evaluation pipeline using multi-agent architectures. By securely wrapping foundational Large Language Models (LLMs) and Vision models inside a LangGraph routing framework, the system autonomously categorizes and processes varied medical inputs—ranging from technical radiology scans to tabular blood reports. Coupled with a persistent JSON-based "medical history" datastore and a highly responsive React frontend, Med-Agent-X provides a cohesive, unified, and hallucination-resistant clinical assistant capable of cross-referencing past health records with real-time patient queries.

## Problem Statement
In modern healthcare, patient data is frequently fragmented across handwritten prescriptions, structured laboratory blood panels, and complex radiological imaging. Standard Generative AI models struggle to act as reliable clinical assistants because feeding unstructured or mixed-modality data into a single, generic LLM often leads to volatile context windows, hallucinated medical values, and an inability to track persistent patient history. There is a critical need for an intelligent orchestration system that can autonomously route diverse medical documents to specialized "AI Experts" while maintaining a secure, perpetual memory of verified patient health data that safely informs future interactions.

## 1. Project Overview
Med-Agent-X is an advanced, full-stack medical application designed to simulate a real-world clinical evaluation pipeline. Instead of relying on a single Large Language Model (LLM) to perform all tasks poorly, this application employs an intelligent **Multi-Agent Architecture** powered by LangGraph to dynamically route user queries and clinical documents to specialized "AI Experts."

## 2. Core Architecture
The system consists of a robust Python backend (FastAPI) interacting with state-of-the-art Generative AI models, securely coupled with a lightweight, premium-styled React frontend.

### 2.1 Multi-Agent Pipeline (LangGraph)

```mermaid
graph TD
    A[User Uploads Image/Query] --> B{LangGraph Router}
    
    B -- "Keywords: MRI, Scan, X-Ray" --> C[Radiologist Agent]
    B -- "Keywords: Blood, Lab, Test" --> D[Pathologist Agent]
    B -- "Keywords: Note, Document" --> E[Medical Records Clerk]
    
    C -- "PyTorch Math + Gemini Vision" --> F[Primary Care Agent]
    D -- "Strict JSON Extraction" --> G[(JSON Lab History DB)]
    D --> F
    E -- "Plain text transcription" --> F
    
    G -. "Dynamically Injected" .-> F
    
    F -- "Final Empathetic Summary" --> H[React Frontend Dashboard]
```

The backend is powered by a directed state graph holding four primary specialized agents:
- **The Router (Orchestrator):** Intercepts user prompts and image uploads. Based on intelligent keyword prioritization (e.g., "MRI", "blood", "prescription"), it flawlessly routes the payload to the correct internal specialist.
- **Radiologist Agent (Deep Learning Ensemble):** Powers visual analysis through a "Multi-Modal Ensemble" technique. 
  - Raw clinical images are simultaneously streamed to a local hardware-accelerated **PyTorch / MONAI engine** (running `DenseNet121` & `UNet` protocols) to extract a raw, mathematical probability score for clinical abnormalities. 
  - This hard statistical data is immediately injected into the constraint context window for Google's **Gemini 2.0 Vision** Generative AI model alongside the high-resolution base64 image. This prevents the LLM from loosely guessing clinical outcomes and anchors its generated text summary within calculated statistical confidence intervals.
- **Pathologist Agent:** Uses highly constrained prompts preventing LLM hallucination to seamlessly extract structured biomarkers (Glucose, Sodium, etc.) and patient demographics from uploaded lab reports, outputting standard JSON protocols.
- **Medical Records Clerk:** A new transcriber agent designed to exclusively process general paperwork, discharge summaries, and prescriptions natively.
- **Primary Care Agent:** Driven by Groq's high-speed Llama 3.3 70B text model, this node receives the extracted "Internal Reports" from the vision experts and generates a patient-facing, empathetic, and easily understandable clinical summary.

### 2.2 Perpetual Patient Context (JSON Datastore)
A critical feature of Med-Agent-X is its **Retrieval-Augmented persistence layer**. When the Pathologist extracts blood data, it saves a pristine representation to the backend (`data/reports/{thread_id}_report.json`). 
Whenever a user interacts with the Primary Care agent, this JSON document is dynamically loaded and injected into the LLM context. This provides the AI with "perpetual awareness", allowing it to intelligently cross-reference new MRI scans or symptoms against historical, verified blood parameters without requiring the user to re-upload files.

### 2.3 User Authentication & Persistence
- A custom `AuthService` handles secure multi-tenancy.
- User profiles and demographic details are persisted via Python's `openpyxl` to an encrypted `users_v2.xlsx` database.
- Industry-standard secure `bcrypt` hashing shields all passwords.

## 3. Frontend Implementation & Design
The user interface is built on **Vite + React** and enforces strict "Anti-Gravity" UI/UX principles to ensure weightless performance:
- **Immersive Design System:** Utilizes a seamless clinical "Light Green & White" glassmorphic aesthetic (`#064e3b`, `#16a34a`).
- **Tab Navigation & Dashboards:** Instantly hot-swaps between the conversational chat Assistant and a custom **Lab Records Dashboard**.
- **Edge-Computing Features:** The browser constructs and natively controls `.json` Blob downloads and object URLs (over base64 loading) to keep state execution ultra-lean.
- **Optimistic UI Data Loading:** Messages render conditionally via shimmer/skeleton physics before the actual API resolves, creating perception of zero-latency chat logic.

## 4. Conclusion
Med-Agent-X serves as a powerful demonstration of applied Graph-based AI systems, establishing safe boundaries around LLM hallucinations (via strict JSON extraction routing rules) while leveraging both Text-based and Image-based foundational models in a cohesive clinic-pipeline wrapper.

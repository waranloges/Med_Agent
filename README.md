# Med-Agent-X (CAT_2)

Med-Agent-X is a full-stack clinical assistant project with:
- A FastAPI backend for chat, authentication, and agent orchestration.
- A React + Vite frontend for user interaction.
- Multi-agent clinical reasoning powered by LangGraph/LangChain with Groq and OpenRouter models.

## Project Structure

- backend/ : FastAPI app and agent logic
- frontend/ : React Vite app
- Project_Report.md : project report

## Tech Stack

- Backend: FastAPI, LangGraph, LangChain, Groq, OpenRouter, MONAI, PyTorch
- Frontend: React, Vite, Framer Motion
- Auth/User Store: bcrypt + Excel files via openpyxl

## Prerequisites

- Python 3.10+ (recommended)
- Node.js 18+
- npm

## Backend Setup

1. Open terminal in backend folder.
2. Create and activate a virtual environment.
3. Install dependencies.
4. Start the FastAPI server.

Suggested commands:

Windows PowerShell:

cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install fastapi uvicorn python-dotenv langchain-openai langchain-groq langchain-core langgraph torch monai numpy pillow bcrypt openpyxl python-multipart
uvicorn main:app --reload --host 0.0.0.0 --port 8000

## Environment Variables

Create backend/.env with your keys:

GROQ_API_KEY=your_groq_key_here
OPENROUTER_API_KEY=your_openrouter_key_here

Important:
- Do not commit backend/.env.
- The root .gitignore already excludes backend/.env.

## Frontend Setup

1. Open a second terminal in frontend folder.
2. Install dependencies.
3. Run development server.

Commands:

cd frontend
npm install
npm run dev

Frontend runs on Vite default port (usually 5173).
Proxy in frontend/vite.config.js forwards:
- /chat -> http://localhost:8000
- /auth -> http://localhost:8000

## API Endpoints

- POST /chat
- DELETE /chat/reset
- POST /auth/signup
- POST /auth/login

## Notes

- Backend title: Med-Agent-X Phase 2.
- CORS is currently open to all origins for development.
- If PowerShell blocks venv activation, run:
  Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

## Git

This repository is initialized and connected to:
- origin: https://github.com/waranloges/Med_Agent.git
- branch: main

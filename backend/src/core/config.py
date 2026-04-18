import os
from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_groq import ChatGroq

load_dotenv()

groq_key = os.getenv("GROQ_API_KEY")
openrouter_key = os.getenv("OPENROUTER_API_KEY")


llm = ChatGroq(
    model_name="llama-3.3-70b-versatile",
    groq_api_key=groq_key
)

vision_llm = ChatOpenAI(
    model="google/gemini-2.0-flash-001", 
    openai_api_key=os.getenv("OPENROUTER_API_KEY"),
    openai_api_base="https://openrouter.ai/api/v1",
    max_tokens=1000
)
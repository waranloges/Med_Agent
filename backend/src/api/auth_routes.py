from fastapi import APIRouter, Form, HTTPException
from src.services.auth_service import auth_service
import logging

logger = logging.getLogger(__name__)
auth_router = APIRouter(prefix="/auth", tags=["Authentication"])

@auth_router.post("/signup")
async def signup(
    username: str = Form(...),
    password: str = Form(...),
    first_name: str = Form(...),
    last_name: str = Form(...),
    age: int = Form(...),
    gender: str = Form(...)
):
    try:
        if len(username.strip()) < 3 or len(password.strip()) < 4:
            raise HTTPException(status_code=400, detail="Username must be > 3 chars and password > 4 chars.")

        result = auth_service.create_user(username, password, first_name, last_name, age, gender)
        if "error" in result:
            raise HTTPException(status_code=400, detail=result["error"])
        
        return {
            "status": "success",
            "message": "Account created successfully.",
            "user": result
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in signup: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal Server Error")

@auth_router.post("/login")
async def login(
    username: str = Form(...),
    password: str = Form(...)
):
    try:
        user = auth_service.authenticate_user(username, password)
        if not user:
            raise HTTPException(status_code=401, detail="Invalid username or password.")
        
        return {
            "status": "success",
            "message": "Login successful.",
            "user": user
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in login: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal Server Error")

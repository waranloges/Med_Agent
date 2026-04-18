import os
import uuid
import bcrypt
from openpyxl import Workbook, load_workbook

EXCEL_FILE = "users_v2.xlsx"

class AuthService:
    def __init__(self):
        self._ensure_file_exists()

    def _ensure_file_exists(self):
        if not os.path.exists(EXCEL_FILE):
            wb = Workbook()
            ws = wb.active
            ws.title = "Users"
            ws.append(["Username", "PasswordHash", "ThreadID", "FirstName", "LastName", "Age", "Gender"])
            wb.save(EXCEL_FILE)

    def _hash_password(self, password: str):
        salt = bcrypt.gensalt()
        hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
        return hashed.decode('utf-8')

    def _verify_password(self, plain_password: str, hashed_password: str):
        try:
            return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))
        except Exception:
            return False

    def get_user(self, username: str):
        wb = load_workbook(EXCEL_FILE)
        ws = wb["Users"]
        
        # Skip header
        for row in ws.iter_rows(min_row=2, values_only=True):
            if row[0] == username:
                return {
                    "username": row[0], 
                    "password_hash": row[1], 
                    "thread_id": row[2],
                    "first_name": row[3],
                    "last_name": row[4],
                    "age": row[5],
                    "gender": row[6]
                }
        return None

    def create_user(self, username, password, first_name, last_name, age, gender):
        # 1. Check if user already exists
        if self.get_user(username):
            return {"error": "Username already exists."}

        # 2. Hash password and generate a new Thread ID
        hashed_pw = self._hash_password(password)
        new_thread_id = f"user_{uuid.uuid4().hex[:8]}"

        # 3. Append to Excel file
        wb = load_workbook(EXCEL_FILE)
        ws = wb["Users"]
        ws.append([username, hashed_pw, new_thread_id, first_name, last_name, age, gender])
        wb.save(EXCEL_FILE)

        return {
            "username": username, 
            "thread_id": new_thread_id,
            "first_name": first_name,
            "last_name": last_name
        }

    def authenticate_user(self, username: str, password: str):
        user = self.get_user(username)
        if not user:
            return None
        
        if self._verify_password(password, user["password_hash"]):
            return {
                "username": user["username"], 
                "thread_id": user["thread_id"],
                "first_name": user["first_name"],
                "last_name": user["last_name"]
            }
        return None

auth_service = AuthService()

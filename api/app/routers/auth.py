from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from jose import jwt
from datetime import datetime, timedelta

SECRET_KEY = "supersecretkey"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class LoginRequest(BaseModel):
    company_code: str
    email: EmailStr
    password: str

# Dummy user store – replace with real DB lookup
FAKE_USERS = {
    "user1@example.com": {
        "password": "password123",
        "user_id": 1,
        "company_id": 1,
        "dealer_id": 1,
        "role": "HQ_ADMIN",
    }
}

router = APIRouter()

def create_access_token(data: dict, expires_delta: timedelta | None = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

@router.post("/auth/login", response_model=Token)
async def login(payload: LoginRequest):
    user = FAKE_USERS.get(payload.email)
    if not user or user["password"] != payload.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token_data = {
        "user_id": user["user_id"],
        "company_id": user["company_id"],
        "dealer_id": user["dealer_id"],
        "role": user["role"],
        "company_code": payload.company_code,
    }
    access_token = create_access_token(token_data)
    return {"access_token": access_token}

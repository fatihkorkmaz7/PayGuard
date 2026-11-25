import os
from fastapi import FastAPI
from .routers import auth

app = FastAPI(title="PayGuard API", version="0.1.0")

# Include routers
app.include_router(auth.router, prefix="/api/v1")

# Root endpoint
def get_root():
    return {"message": "PayGuard API is running"}

app.get("/")(get_root)

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from .config import settings
from .database import Base, engine
from .routers import auth, dealers, reports, risk_rules, transfers, wallets
from . import models  # noqa: F401


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Dev convenience: create tables if they don't exist. Use Alembic in production.
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        try:
            await conn.execute(text("ALTER TABLE companies ADD COLUMN access_key_hash VARCHAR(255)"))
        except Exception:
            pass
    yield


app = FastAPI(title=settings.app_name, version=settings.app_version, lifespan=lifespan)

_default_origins = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000"
_origins = [item.strip() for item in os.getenv("CORS_ORIGINS", _default_origins).split(",") if item.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1")
app.include_router(dealers.router, prefix="/api/v1")
app.include_router(wallets.router, prefix="/api/v1")
app.include_router(transfers.router, prefix="/api/v1")
app.include_router(risk_rules.router, prefix="/api/v1")
app.include_router(reports.router, prefix="/api/v1")


@app.get("/")
def get_root():
    return {"message": "PayGuard API is running", "version": settings.app_version}


@app.get("/health")
def health():
    return {"status": "ok"}

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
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


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    lifespan=lifespan,
    docs_url="/docs" if settings.debug else None,
    redoc_url="/redoc" if settings.debug else None,
    openapi_url="/openapi.json" if settings.debug else None,
)

_default_origins = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,https://pay-guard-omega.vercel.app"
_origins = [item.strip().rstrip("/") for item in os.getenv("CORS_ORIGINS", _default_origins).split(",") if item.strip()]
if "https://pay-guard-omega.vercel.app" not in _origins:
    _origins.append("https://pay-guard-omega.vercel.app")

app.add_middleware(GZipMiddleware, minimum_size=500)
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-Idempotency-Key"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    if request.url.path.startswith("/api/v1/auth"):
        response.headers["Cache-Control"] = "no-store"
        response.headers["Pragma"] = "no-cache"
    return response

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

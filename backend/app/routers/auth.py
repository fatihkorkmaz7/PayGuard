import secrets
from collections import defaultdict
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from ..config import settings
from ..database import get_db
from ..deps import get_current_user
from ..models import Company, CompanyStatus, User
from ..schemas import (
    ForgotPasswordRequest,
    LoginRequest,
    ResetPasswordRequest,
    TokenResponse,
    TwoFARequest,
    TwoFAVerifyRequest,
    UserOut,
    VerifyCompanyRequest,
    VerifyCompanyResponse,
)
from ..security import create_access_token, hash_password, verify_password
from ..services.audit_service import write_audit_log

router = APIRouter(prefix="/auth", tags=["auth"])

MAX_FAILED_ATTEMPTS = 5
LOCKOUT_MINUTES = 15

# IP bazlı kayan pencere rate limiter (brute-force & credential stuffing koruması)
VERIFY_RATE_LIMIT = 10
LOGIN_IP_RATE_LIMIT = 20
RATE_WINDOW_SECONDS = 300
_verify_attempts: dict[str, list[datetime]] = defaultdict(list)
_login_ip_attempts: dict[str, list[datetime]] = defaultdict(list)


def _check_rate_limit(store: dict[str, list[datetime]], key: str, limit: int) -> None:
    now = datetime.now(timezone.utc)
    cutoff = now - timedelta(seconds=RATE_WINDOW_SECONDS)
    recent = [ts for ts in store[key] if ts > cutoff]
    if len(recent) >= limit:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Çok fazla deneme yaptınız. Lütfen birkaç dakika sonra tekrar deneyin.",
        )
    recent.append(now)
    store[key] = recent


@router.post("/verify-company", response_model=VerifyCompanyResponse)
async def verify_company(payload: VerifyCompanyRequest, request: Request, db: AsyncSession = Depends(get_db)):
    client_ip = request.client.host if request.client else "unknown"
    _check_rate_limit(_verify_attempts, client_ip, VERIFY_RATE_LIMIT)

    company_result = await db.execute(
        select(Company).where(func.upper(Company.company_code) == payload.company_code.strip().upper())
    )
    company = company_result.scalar_one_or_none()
    if not company or company.status != CompanyStatus.ACTIVE:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Şirket kodu veya şirket özel parolası hatalı.")

    if not company.access_key_hash or not verify_password(payload.company_passcode, company.access_key_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Şirket kodu veya şirket özel parolası hatalı.")

    return VerifyCompanyResponse(
        verified=True,
        company_code=company.company_code,
        company_name=company.name,
    )


@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest, request: Request, db: AsyncSession = Depends(get_db)):
    client_ip = request.client.host if request.client else "unknown"
    _check_rate_limit(_login_ip_attempts, client_ip, LOGIN_IP_RATE_LIMIT)

    company_result = await db.execute(select(Company).where(func.upper(Company.company_code) == payload.company_code.strip().upper()))
    company = company_result.scalar_one_or_none()
    if not company or company.status != CompanyStatus.ACTIVE:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    if company.access_key_hash:
        if not payload.company_passcode or not verify_password(payload.company_passcode, company.access_key_hash):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Şirket özel parolası doğrulanamadı.")

    user_result = await db.execute(select(User).where(func.lower(User.email) == payload.email.strip().lower(), User.company_id == company.id))
    user = user_result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    now = datetime.now(timezone.utc)
    if user.locked_until:
        locked_until = user.locked_until if user.locked_until.tzinfo else user.locked_until.replace(tzinfo=timezone.utc)
        if locked_until > now:
            raise HTTPException(status_code=status.HTTP_423_LOCKED, detail="Account temporarily locked. Try again later.")

    if not verify_password(payload.password, user.password_hash):
        user.failed_login_count = (user.failed_login_count or 0) + 1
        if user.failed_login_count >= MAX_FAILED_ATTEMPTS:
            user.locked_until = now + timedelta(minutes=LOCKOUT_MINUTES)
            user.failed_login_count = 0
        await write_audit_log(
            db,
            company_id=company.id,
            actor_user_id=user.id,
            action_type="LOGIN_FAILED",
            entity_type="user",
            entity_id=user.id,
            ip_address=request.client.host if request.client else None,
            payload={"email": payload.email},
        )
        await db.commit()
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    user.failed_login_count = 0
    user.locked_until = None
    token = create_access_token(
        {
            "user_id": user.id,
            "company_id": user.company_id,
            "dealer_id": user.dealer_id,
            "role": user.role.value,
        }
    )
    await write_audit_log(
        db,
        company_id=company.id,
        actor_user_id=user.id,
        action_type="LOGIN_SUCCESS",
        entity_type="user",
        entity_id=user.id,
        ip_address=request.client.host if request.client else None,
        payload={"email": payload.email},
    )
    return TokenResponse(access_token=token)


@router.get("/me", response_model=UserOut)
async def me(current_user: User = Depends(get_current_user)):
    return current_user


@router.post("/forgot-password")
async def forgot_password(payload: ForgotPasswordRequest, request: Request, db: AsyncSession = Depends(get_db)):
    company_result = await db.execute(select(Company).where(Company.company_code == payload.company_code))
    company = company_result.scalar_one_or_none()
    if not company:
        return {"message": "If the account exists, a reset token has been generated."}
    user_result = await db.execute(select(User).where(User.email == payload.email, User.company_id == company.id))
    user = user_result.scalar_one_or_none()
    if user:
        token = secrets.token_urlsafe(32)
        user.reset_token_hash = hash_password(token)
        user.reset_token_expires_at = datetime.now(timezone.utc) + timedelta(minutes=30)
        await write_audit_log(db, company_id=company.id, actor_user_id=user.id, action_type="PASSWORD_RESET_REQUESTED", entity_type="user", entity_id=user.id, ip_address=request.client.host if request.client else None)
        await db.commit()
        if settings.debug:
            return {"message": "Reset token generated", "dev_token": token}
    return {"message": "If the account exists, a reset token has been generated."}


@router.post("/reset-password")
async def reset_password(payload: ResetPasswordRequest, request: Request, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.reset_token_expires_at.is_not(None)))
    users = list(result.scalars().all())
    now = datetime.now(timezone.utc)
    for user in users:
        if user.reset_token_hash and user.reset_token_expires_at and user.reset_token_expires_at > now:
            if verify_password(payload.token, user.reset_token_hash):
                user.password_hash = hash_password(payload.new_password)
                user.reset_token_hash = None
                user.reset_token_expires_at = None
                user.failed_login_count = 0
                user.locked_until = None
                await write_audit_log(db, company_id=user.company_id, actor_user_id=user.id, action_type="PASSWORD_RESET_COMPLETED", entity_type="user", entity_id=user.id, ip_address=request.client.host if request.client else None)
                await db.commit()
                return {"message": "Password updated"}
    raise HTTPException(status_code=400, detail="Invalid or expired reset token")


@router.post("/2fa/request")
async def request_2fa(payload: TwoFARequest, request: Request, db: AsyncSession = Depends(get_db)):
    company_result = await db.execute(select(Company).where(Company.company_code == payload.company_code))
    company = company_result.scalar_one_or_none()
    if not company:
        return {"message": "If the account exists, a 2FA code has been generated."}
    user_result = await db.execute(select(User).where(User.email == payload.email, User.company_id == company.id))
    user = user_result.scalar_one_or_none()
    if user:
        code = f"{secrets.randbelow(1000000):06d}"
        user.twofa_code_hash = hash_password(code)
        user.twofa_expires_at = datetime.now(timezone.utc) + timedelta(minutes=5)
        await write_audit_log(db, company_id=company.id, actor_user_id=user.id, action_type="2FA_REQUESTED", entity_type="user", entity_id=user.id, ip_address=request.client.host if request.client else None)
        await db.commit()
        if settings.debug:
            return {"message": "2FA code generated", "dev_code": code}
    return {"message": "If the account exists, a 2FA code has been generated."}


@router.post("/2fa/verify", response_model=TokenResponse)
async def verify_2fa(payload: TwoFAVerifyRequest, request: Request, db: AsyncSession = Depends(get_db)):
    company_result = await db.execute(select(Company).where(Company.company_code == payload.company_code))
    company = company_result.scalar_one_or_none()
    if not company:
        raise HTTPException(status_code=401, detail="Invalid 2FA code")
    user_result = await db.execute(select(User).where(User.email == payload.email, User.company_id == company.id))
    user = user_result.scalar_one_or_none()
    now = datetime.now(timezone.utc)
    if not user or not user.twofa_code_hash or not user.twofa_expires_at or user.twofa_expires_at <= now:
        raise HTTPException(status_code=401, detail="Invalid 2FA code")
    if not verify_password(payload.code, user.twofa_code_hash):
        raise HTTPException(status_code=401, detail="Invalid 2FA code")
    user.twofa_code_hash = None
    user.twofa_expires_at = None
    token = create_access_token({"user_id": user.id, "company_id": user.company_id, "dealer_id": user.dealer_id, "role": user.role.value})
    await write_audit_log(db, company_id=company.id, actor_user_id=user.id, action_type="2FA_VERIFIED", entity_type="user", entity_id=user.id, ip_address=request.client.host if request.client else None)
    return TokenResponse(access_token=token)

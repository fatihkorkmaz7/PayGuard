from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..database import get_db
from ..deps import get_current_user, get_idempotency_key, require_roles
from ..models import User, UserRole, Wallet
from ..schemas import BatchTopupRequest, TopupRequest, TransferOut, WalletOut
from ..services.transfer_service import batch_topup, topup_wallet

router = APIRouter(prefix="/wallets", tags=["wallets"])


@router.get("/{wallet_id}", response_model=WalletOut)
async def get_wallet(wallet_id: int, db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)):
    result = await db.execute(select(Wallet).where(Wallet.id == wallet_id, Wallet.company_id == current_user.company_id))
    wallet = result.scalar_one_or_none()
    if not wallet:
        raise HTTPException(status_code=404, detail="Wallet not found")
    if current_user.role in {UserRole.DEALER_MANAGER, UserRole.DEALER_OPERATOR} and wallet.dealer_id != current_user.dealer_id:
        raise HTTPException(status_code=403, detail="Cross-dealer access denied")
    return wallet


@router.post("/{wallet_id}/topup", response_model=TransferOut)
async def topup(
    wallet_id: int,
    payload: TopupRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.HQ_ADMIN)),
    idempotency_key: str | None = Depends(get_idempotency_key),
):
    if not idempotency_key:
        raise HTTPException(status_code=400, detail="X-Idempotency-Key header required")
    transfer = await topup_wallet(
        db,
        company_id=current_user.company_id,
        actor=current_user,
        wallet_id=wallet_id,
        amount=payload.amount,
        idempotency_key=idempotency_key,
        description=payload.description,
        ip_address=request.client.host if request.client else None,
    )
    return transfer


@router.post("/batch-topup", response_model=TransferOut)
async def batch_topup_endpoint(
    payload: BatchTopupRequest,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.HQ_ADMIN)),
    idempotency_key: str | None = Depends(get_idempotency_key),
):
    if not idempotency_key:
        raise HTTPException(status_code=400, detail="X-Idempotency-Key header required")
    transfer = await batch_topup(
        db,
        company_id=current_user.company_id,
        actor=current_user,
        items=[i.model_dump() for i in payload.items],
        idempotency_key=idempotency_key,
        ip_address=request.client.host if request.client else None,
    )
    return transfer

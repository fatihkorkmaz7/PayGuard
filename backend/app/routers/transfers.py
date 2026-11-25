from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..database import get_db
from ..deps import get_current_user, get_idempotency_key, require_roles
from ..models import Transfer, User, UserRole, Wallet
from ..schemas import TransferCreate, TransferDecision, TransferOut
from ..services.transfer_service import approve_transfer, create_b2b_transfer, get_transfer_by_key, reject_transfer, reverse_transfer

router = APIRouter(prefix="/transfers", tags=["transfers"])


@router.get("", response_model=list[TransferOut])
async def list_transfers(
    status: str | None = None,
    page: int = 1,
    size: int = 50,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    page = max(1, page)
    size = min(200, max(1, size))
    query = select(Transfer).where(Transfer.company_id == current_user.company_id)
    if status:
        query = query.where(Transfer.status == status)
    if current_user.role in {UserRole.DEALER_MANAGER, UserRole.DEALER_OPERATOR}:
        w_res = await db.execute(select(Wallet.id).where(Wallet.company_id == current_user.company_id, Wallet.dealer_id == current_user.dealer_id))
        wallet_ids = [r[0] for r in w_res.all()]
        if wallet_ids:
            query = query.where((Transfer.sender_wallet_id.in_(wallet_ids)) | (Transfer.receiver_wallet_id.in_(wallet_ids)))
        else:
            return []
    query = query.order_by(Transfer.created_at.desc()).offset((page - 1) * size).limit(size)
    result = await db.execute(query)
    return list(result.scalars().all())


@router.post("", response_model=TransferOut)
async def create_transfer(
    payload: TransferCreate,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.HQ_ADMIN, UserRole.DEALER_MANAGER, UserRole.DEALER_OPERATOR)),
    idempotency_key: str | None = Depends(get_idempotency_key),
):
    if not idempotency_key:
        raise HTTPException(status_code=400, detail="X-Idempotency-Key header required")

    # Determine sender wallet
    sender_wallet_id = None
    if current_user.role in {UserRole.DEALER_MANAGER, UserRole.DEALER_OPERATOR}:
        if current_user.dealer_id is None:
            raise HTTPException(status_code=403, detail="Dealer user has no dealer_id")
        w_res = await db.execute(select(Wallet).where(Wallet.company_id == current_user.company_id, Wallet.dealer_id == current_user.dealer_id))
        wallet = w_res.scalar_one_or_none()
        if not wallet:
            raise HTTPException(status_code=404, detail="Sender wallet not found")
        sender_wallet_id = wallet.id
    else:
        # HQ users must specify sender via query not in schema; for simplicity, require dealer users for B2B
        # or look up by receiver? Better: allow HQ_ADMIN to pass sender_wallet_id as query param.
        raise HTTPException(status_code=400, detail="HQ transfer initiation requires /transfers/hq endpoint (not implemented) or use dealer account")

    transfer = await create_b2b_transfer(
        db,
        company_id=current_user.company_id,
        actor=current_user,
        sender_wallet_id=sender_wallet_id,
        receiver_wallet_id=payload.receiver_wallet_id,
        amount=payload.amount,
        idempotency_key=idempotency_key,
        description=payload.description,
        ip_address=request.client.host if request.client else None,
    )
    return transfer


@router.post("/hq", response_model=TransferOut)
async def create_transfer_hq(
    payload: TransferCreate,
    request: Request,
    sender_wallet_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.HQ_ADMIN)),
    idempotency_key: str | None = Depends(get_idempotency_key),
):
    if not idempotency_key:
        raise HTTPException(status_code=400, detail="X-Idempotency-Key header required")
    transfer = await create_b2b_transfer(
        db,
        company_id=current_user.company_id,
        actor=current_user,
        sender_wallet_id=sender_wallet_id,
        receiver_wallet_id=payload.receiver_wallet_id,
        amount=payload.amount,
        idempotency_key=idempotency_key,
        description=payload.description,
        ip_address=request.client.host if request.client else None,
    )
    return transfer


@router.get("/by-key/{idempotency_key}", response_model=TransferOut)
async def transfer_by_key(
    idempotency_key: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return await get_transfer_by_key(db, company_id=current_user.company_id, idempotency_key=idempotency_key)


@router.post("/{transfer_id}/approve", response_model=TransferOut)
async def approve(
    transfer_id: int,
    payload: TransferDecision,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.HQ_ADMIN)),
):
    return await approve_transfer(
        db,
        company_id=current_user.company_id,
        actor=current_user,
        transfer_id=transfer_id,
        ip_address=request.client.host if request.client else None,
    )


@router.post("/{transfer_id}/reject", response_model=TransferOut)
async def reject(
    transfer_id: int,
    payload: TransferDecision,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.HQ_ADMIN)),
):
    return await reject_transfer(
        db,
        company_id=current_user.company_id,
        actor=current_user,
        transfer_id=transfer_id,
        reason=payload.note,
        ip_address=request.client.host if request.client else None,
    )


@router.post("/{transfer_id}/reverse", response_model=TransferOut)
async def reverse(
    transfer_id: int,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.HQ_ADMIN)),
    idempotency_key: str | None = Depends(get_idempotency_key),
):
    if not idempotency_key:
        raise HTTPException(status_code=400, detail="X-Idempotency-Key header required")
    return await reverse_transfer(
        db,
        company_id=current_user.company_id,
        actor=current_user,
        transfer_id=transfer_id,
        idempotency_key=idempotency_key,
        ip_address=request.client.host if request.client else None,
    )


@router.get("/{transfer_id}/receipt")
async def receipt(
    transfer_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(Transfer).where(Transfer.id == transfer_id, Transfer.company_id == current_user.company_id))
    t = result.scalar_one_or_none()
    if not t:
        raise HTTPException(status_code=404, detail="Transfer not found")
    return {
        "receipt_id": f"PG-{t.company_id}-{t.id}",
        "transfer_id": t.id,
        "type": t.type.value,
        "status": t.status.value,
        "amount": str(t.amount),
        "sender_wallet_id": t.sender_wallet_id,
        "receiver_wallet_id": t.receiver_wallet_id,
        "idempotency_key": str(t.idempotency_key),
        "created_at": t.created_at.isoformat(),
        "rejection_reason": t.rejection_reason,
    }

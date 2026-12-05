from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..database import get_db
from ..deps import get_current_user, require_roles
from ..models import Dealer, DealerStatus, User, UserRole, Wallet, WalletStatus, WhitelistedAccount
from ..schemas import DealerCreate, DealerOut, DealerStatusUpdate, DealerWithWalletOut, WhitelistCreate, WhitelistOut
from ..services.audit_service import write_audit_log

router = APIRouter(prefix="/dealers", tags=["dealers"])


@router.get("", response_model=list[DealerWithWalletOut])
async def list_dealers(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = select(Dealer).where(Dealer.company_id == current_user.company_id).order_by(Dealer.id.asc())
    if current_user.role in {UserRole.DEALER_MANAGER, UserRole.DEALER_OPERATOR}:
        if current_user.dealer_id is None:
            return []
        query = query.where(Dealer.id == current_user.dealer_id)
    result = await db.execute(query)
    dealers = list(result.scalars().all())
    dealer_ids = [d.id for d in dealers]
    wallets_by_dealer: dict[int, Wallet] = {}
    if dealer_ids:
        w_res = await db.execute(select(Wallet).where(Wallet.company_id == current_user.company_id, Wallet.dealer_id.in_(dealer_ids)))
        wallets_by_dealer = {w.dealer_id: w for w in w_res.scalars().all() if w.dealer_id is not None}

    out: list[DealerWithWalletOut] = []
    for d in dealers:
        w = wallets_by_dealer.get(d.id)
        out.append(DealerWithWalletOut(
            id=d.id,
            company_id=d.company_id,
            dealer_code=d.dealer_code,
            name=d.name,
            region=d.region,
            city=d.city,
            latitude=d.latitude,
            longitude=d.longitude,
            is_headquarters=d.is_headquarters,
            status=d.status,
            created_at=d.created_at,
            wallet=w,
        ))
    return out


@router.post("", response_model=DealerWithWalletOut, status_code=status.HTTP_201_CREATED)
async def create_dealer(
    payload: DealerCreate,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.HQ_ADMIN)),
):
    existing = await db.execute(
        select(Dealer).where(Dealer.company_id == current_user.company_id, Dealer.dealer_code == payload.dealer_code)
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Dealer code already exists")

    dealer = Dealer(
        company_id=current_user.company_id,
        dealer_code=payload.dealer_code,
        name=payload.name,
        region=payload.region,
        status=DealerStatus.ACTIVE,
    )
    db.add(dealer)
    await db.flush()

    wallet = Wallet(company_id=current_user.company_id, dealer_id=dealer.id, status=WalletStatus.ACTIVE)
    db.add(wallet)
    await db.flush()

    await write_audit_log(
        db,
        company_id=current_user.company_id,
        actor_user_id=current_user.id,
        action_type="DEALER_CREATED",
        entity_type="dealer",
        entity_id=dealer.id,
        ip_address=request.client.host if request.client else None,
        payload={"dealer_code": dealer.dealer_code},
    )
    out = DealerWithWalletOut.model_validate(dealer)
    out.wallet = wallet  # type: ignore[assignment]
    return out


@router.patch("/{dealer_id}/status", response_model=DealerOut)
async def update_dealer_status(
    dealer_id: int,
    payload: DealerStatusUpdate,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.HQ_ADMIN, UserRole.RISK_ADMIN)),
):
    result = await db.execute(select(Dealer).where(Dealer.id == dealer_id, Dealer.company_id == current_user.company_id))
    dealer = result.scalar_one_or_none()
    if not dealer:
        raise HTTPException(status_code=404, detail="Dealer not found")
    dealer.status = payload.status

    # Also sync wallet status
    w_res = await db.execute(select(Wallet).where(Wallet.dealer_id == dealer.id, Wallet.company_id == current_user.company_id))
    wallet = w_res.scalar_one_or_none()
    if wallet:
        wallet.status = WalletStatus.FROZEN if payload.status == DealerStatus.FROZEN else WalletStatus.ACTIVE

    await write_audit_log(
        db,
        company_id=current_user.company_id,
        actor_user_id=current_user.id,
        action_type="DEALER_STATUS_CHANGED",
        entity_type="dealer",
        entity_id=dealer.id,
        ip_address=request.client.host if request.client else None,
        payload={"status": payload.status.value},
    )
    return dealer


@router.get("/{dealer_id}/whitelist", response_model=list[WhitelistOut])
async def list_whitelist(
    dealer_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role in {UserRole.DEALER_MANAGER, UserRole.DEALER_OPERATOR} and current_user.dealer_id != dealer_id:
        raise HTTPException(status_code=403, detail="Cross-dealer access denied")
    result = await db.execute(
        select(WhitelistedAccount).where(
            WhitelistedAccount.company_id == current_user.company_id,
            WhitelistedAccount.dealer_id == dealer_id,
        ).order_by(WhitelistedAccount.id.asc())
    )
    return list(result.scalars().all())


@router.post("/{dealer_id}/whitelist", response_model=WhitelistOut, status_code=status.HTTP_201_CREATED)
async def add_whitelist(
    dealer_id: int,
    payload: WhitelistCreate,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.HQ_ADMIN)),
):
    dealer_res = await db.execute(select(Dealer).where(Dealer.id == dealer_id, Dealer.company_id == current_user.company_id))
    dealer = dealer_res.scalar_one_or_none()
    if not dealer:
        raise HTTPException(status_code=404, detail="Dealer not found")

    target_res = await db.execute(select(Wallet).where(Wallet.id == payload.target_wallet_id, Wallet.company_id == current_user.company_id))
    target = target_res.scalar_one_or_none()
    if not target:
        raise HTTPException(status_code=404, detail="Target wallet not found")

    wl = WhitelistedAccount(
        company_id=current_user.company_id,
        dealer_id=dealer_id,
        target_wallet_id=payload.target_wallet_id,
        alias_name=payload.alias_name,
        approved_by_user_id=current_user.id,
        is_active=True,
    )
    db.add(wl)
    await db.flush()
    await write_audit_log(
        db,
        company_id=current_user.company_id,
        actor_user_id=current_user.id,
        action_type="WHITELIST_ADDED",
        entity_type="whitelisted_account",
        entity_id=wl.id,
        ip_address=request.client.host if request.client else None,
        payload={"dealer_id": dealer_id, "target_wallet_id": payload.target_wallet_id},
    )
    return wl


class WhitelistToggle(BaseModel):
    is_active: bool


@router.patch("/{dealer_id}/whitelist/{whitelist_id}", response_model=WhitelistOut)
async def toggle_whitelist(
    dealer_id: int,
    whitelist_id: int,
    payload: WhitelistToggle,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.HQ_ADMIN)),
):
    result = await db.execute(
        select(WhitelistedAccount).where(
            WhitelistedAccount.id == whitelist_id,
            WhitelistedAccount.dealer_id == dealer_id,
            WhitelistedAccount.company_id == current_user.company_id,
        )
    )
    wl = result.scalar_one_or_none()
    if not wl:
        raise HTTPException(status_code=404, detail="Whitelist entry not found")
    wl.is_active = payload.is_active
    await db.flush()
    await write_audit_log(
        db,
        company_id=current_user.company_id,
        actor_user_id=current_user.id,
        action_type="WHITELIST_TOGGLED",
        entity_type="whitelisted_account",
        entity_id=wl.id,
        ip_address=request.client.host if request.client else None,
        payload={"dealer_id": dealer_id, "is_active": wl.is_active},
    )
    return wl

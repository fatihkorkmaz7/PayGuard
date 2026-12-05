from datetime import datetime
from decimal import Decimal

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from ..database import get_db
from ..deps import get_current_user, require_roles
from ..models import AuditLog, LedgerDirection, LedgerEntry, Transfer, User, UserRole, Wallet, WalletStatus
from ..schemas import AuditLogOut, ReconcileResult, TransferOut
from ..services.audit_service import write_audit_log

router = APIRouter(prefix="/reports", tags=["reports"])


@router.get("/transactions", response_model=list[TransferOut])
async def report_transactions(
    start_date: datetime | None = None,
    end_date: datetime | None = None,
    status: str | None = Query(default=None),
    dealer_id: int | None = None,
    transfer_type: str | None = Query(default=None, alias="type"),
    page: int = Query(default=1, ge=1),
    size: int = Query(default=50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.HQ_ADMIN, UserRole.RISK_ADMIN, UserRole.AUDITOR)),
):
    query = select(Transfer).where(Transfer.company_id == current_user.company_id)
    if start_date:
        query = query.where(Transfer.created_at >= start_date)
    if end_date:
        query = query.where(Transfer.created_at <= end_date)
    if status:
        query = query.where(Transfer.status == status)
    if transfer_type:
        query = query.where(Transfer.type == transfer_type)
    if dealer_id:
        w_res = await db.execute(select(Wallet.id).where(Wallet.company_id == current_user.company_id, Wallet.dealer_id == dealer_id))
        wallet_ids = [r[0] for r in w_res.all()]
        if wallet_ids:
            query = query.where((Transfer.sender_wallet_id.in_(wallet_ids)) | (Transfer.receiver_wallet_id.in_(wallet_ids)))
        else:
            return []
    query = query.order_by(Transfer.created_at.desc()).offset((page - 1) * size).limit(size)
    result = await db.execute(query)
    return list(result.scalars().all())


@router.get("/audit-logs", response_model=list[AuditLogOut])
async def get_audit_logs(
    page: int = Query(default=1, ge=1),
    size: int = Query(default=50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.HQ_ADMIN, UserRole.RISK_ADMIN, UserRole.AUDITOR)),
):
    result = await db.execute(
        select(AuditLog)
        .where(AuditLog.company_id == current_user.company_id)
        .order_by(AuditLog.created_at.desc())
        .offset((page - 1) * size)
        .limit(size)
    )
    return list(result.scalars().all())


@router.post("/reconcile", response_model=list[ReconcileResult])
async def reconcile(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.HQ_ADMIN, UserRole.AUDITOR)),
):
    wallets_res = await db.execute(select(Wallet).where(Wallet.company_id == current_user.company_id).order_by(Wallet.id.asc()))
    wallets = list(wallets_res.scalars().all())
    results: list[ReconcileResult] = []

    for wallet in wallets:
        credit_res = await db.execute(
            select(func.coalesce(func.sum(LedgerEntry.amount), 0)).where(
                LedgerEntry.company_id == current_user.company_id,
                LedgerEntry.wallet_id == wallet.id,
                LedgerEntry.direction == LedgerDirection.CREDIT,
            )
        )
        debit_res = await db.execute(
            select(func.coalesce(func.sum(LedgerEntry.amount), 0)).where(
                LedgerEntry.company_id == current_user.company_id,
                LedgerEntry.wallet_id == wallet.id,
                LedgerEntry.direction == LedgerDirection.DEBIT,
            )
        )
        credits = Decimal(str(credit_res.scalar_one()))
        debits = Decimal(str(debit_res.scalar_one()))
        ledger_total = credits - debits
        expected = Decimal(wallet.balance) + Decimal(wallet.reserved_balance)
        delta = expected - ledger_total
        status = "RECONCILED_OK" if delta == Decimal("0.00") else "CRITICAL_LEDGER_MISMATCH"
        if status != "RECONCILED_OK":
            wallet.status = WalletStatus.FROZEN
        results.append(
            ReconcileResult(
                wallet_id=wallet.id,
                dealer_id=wallet.dealer_id,
                balance=Decimal(wallet.balance),
                reserved_balance=Decimal(wallet.reserved_balance),
                ledger_total=ledger_total,
                delta=delta,
                status=status,
            )
        )

    await write_audit_log(
        db,
        company_id=current_user.company_id,
        actor_user_id=current_user.id,
        action_type="RECONCILIATION_RUN",
        entity_type="company",
        entity_id=current_user.company_id,
        payload={"mismatches": [r.wallet_id for r in results if r.status != "RECONCILED_OK"]},
    )
    return results


@router.post("/audit-logs/verify-chain")
async def verify_audit_chain(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.HQ_ADMIN, UserRole.RISK_ADMIN, UserRole.AUDITOR)),
):
    result = await db.execute(
        select(AuditLog)
        .where(AuditLog.company_id == current_user.company_id)
        .order_by(AuditLog.id.asc())
    )
    logs = list(result.scalars().all())
    prev_expected = None
    broken_id = None
    for row in logs:
        if prev_expected is not None and row.prev_hash != prev_expected:
            broken_id = row.id
            break
        prev_expected = row.record_hash
    return {
        "valid": broken_id is None,
        "checked_count": len(logs),
        "broken_id": broken_id,
        "status": "CHAIN_INTACT" if broken_id is None else "CHAIN_BROKEN",
    }

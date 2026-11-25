import uuid
from datetime import datetime, timezone
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from ..models import (
    AuditLog,
    Dealer,
    DealerStatus,
    LedgerDirection,
    LedgerEntry,
    Transfer,
    TransferStatus,
    TransferType,
    User,
    Wallet,
    WalletStatus,
    WhitelistedAccount,
)
from .audit_service import write_audit_log
from .risk_service import evaluate_transfer_risk, record_risk_violation_and_maybe_freeze


def _as_uuid(value: str | uuid.UUID) -> uuid.UUID:
    if isinstance(value, uuid.UUID):
        return value
    try:
        return uuid.UUID(str(value))
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Invalid X-Idempotency-Key; must be UUID") from exc


async def get_transfer_by_idempotency(db: AsyncSession, company_id: int, idempotency_key: uuid.UUID) -> Transfer | None:
    result = await db.execute(
        select(Transfer).where(Transfer.company_id == company_id, Transfer.idempotency_key == idempotency_key)
    )
    return result.scalar_one_or_none()


async def _flush_or_return_existing(db: AsyncSession, company_id: int, ikey: uuid.UUID) -> Transfer | None:
    try:
        await db.flush()
        return None
    except IntegrityError:
        await db.rollback()
        return await get_transfer_by_idempotency(db, company_id, ikey)


async def _lock_wallets(db: AsyncSession, wallet_ids: list[int]) -> dict[int, Wallet]:
    ordered = sorted(set(wallet_ids))
    result = await db.execute(select(Wallet).where(Wallet.id.in_(ordered)).order_by(Wallet.id.asc()).with_for_update())
    wallets = list(result.scalars().all())
    by_id = {w.id: w for w in wallets}
    missing = [wid for wid in ordered if wid not in by_id]
    if missing:
        raise HTTPException(status_code=404, detail=f"Wallet(s) not found: {missing}")
    return by_id


def _ensure_wallet_active(wallet: Wallet, label: str) -> None:
    if wallet.status != WalletStatus.ACTIVE:
        raise HTTPException(status_code=423, detail=f"{label} wallet is frozen")


def _append_ledger(
    db: AsyncSession,
    *,
    company_id: int,
    wallet: Wallet,
    transfer_id: int,
    direction: LedgerDirection,
    amount: Decimal,
    before: Decimal,
    after: Decimal,
    reference_reversal_id: int | None = None,
) -> None:
    db.add(
        LedgerEntry(
            company_id=company_id,
            wallet_id=wallet.id,
            transfer_id=transfer_id,
            direction=direction,
            amount=amount,
            balance_before=before,
            balance_after=after,
            reference_reversal_id=reference_reversal_id,
        )
    )


async def topup_wallet(
    db: AsyncSession,
    *,
    company_id: int,
    actor: User,
    wallet_id: int,
    amount: Decimal,
    idempotency_key: str,
    description: str | None = None,
    ip_address: str | None = None,
) -> Transfer:
    ikey = _as_uuid(idempotency_key)
    existing = await get_transfer_by_idempotency(db, company_id, ikey)
    if existing:
        return existing

    try:
        async with db.begin_nested():
            wallets = await _lock_wallets(db, [wallet_id])
            wallet = wallets[wallet_id]
            if wallet.company_id != company_id:
                raise HTTPException(status_code=403, detail="Cross-tenant access denied")
            _ensure_wallet_active(wallet, "Target")

            before = Decimal(wallet.balance)
            wallet.balance = before + amount

            transfer = Transfer(
                company_id=company_id,
                idempotency_key=ikey,
                type=TransferType.TOPUP,
                sender_wallet_id=None,
                receiver_wallet_id=wallet.id,
                amount=amount,
                status=TransferStatus.SUCCESS,
                initiated_by=actor.id,
            )
            db.add(transfer)
            await db.flush()

            _append_ledger(
                db,
                company_id=company_id,
                wallet=wallet,
                transfer_id=transfer.id,
                direction=LedgerDirection.CREDIT,
                amount=amount,
                before=before,
                after=Decimal(wallet.balance),
            )
            await write_audit_log(
                db,
                company_id=company_id,
                actor_user_id=actor.id,
                action_type="WALLET_TOPUP",
                entity_type="transfer",
                entity_id=transfer.id,
                ip_address=ip_address,
                payload={"wallet_id": wallet.id, "amount": str(amount), "description": description},
            )
            await db.flush()
    except IntegrityError:
        existing = await get_transfer_by_idempotency(db, company_id, ikey)
        if existing:
            return existing
        raise
    return transfer


async def batch_topup(
    db: AsyncSession,
    *,
    company_id: int,
    actor: User,
    items: list[dict],
    idempotency_key: str,
    ip_address: str | None = None,
) -> Transfer:
    """Atomically top up multiple dealer wallets. Single idempotency key represents the whole batch."""
    ikey = _as_uuid(idempotency_key)
    existing = await get_transfer_by_idempotency(db, company_id, ikey)
    if existing:
        return existing

    if not items:
        raise HTTPException(status_code=400, detail="No items provided")

    try:
        async with db.begin_nested():
            dealer_ids = [int(i["dealer_id"]) for i in items]
        amounts: dict[int, Decimal] = {}
        for item in items:
            did = int(item["dealer_id"])
            amt = Decimal(str(item["amount"]))
            if amt <= 0:
                raise HTTPException(status_code=400, detail="Amount must be positive")
            amounts[did] = amounts.get(did, Decimal("0")) + amt

        dealer_result = await db.execute(select(Dealer).where(Dealer.company_id == company_id, Dealer.id.in_(list(amounts.keys()))))
        dealers = {d.id: d for d in dealer_result.scalars().all()}
        if len(dealers) != len(amounts):
            raise HTTPException(status_code=404, detail="One or more dealers not found")

        wallet_result = await db.execute(select(Wallet).where(Wallet.company_id == company_id, Wallet.dealer_id.in_(list(amounts.keys()))))
        wallets_by_dealer = {w.dealer_id: w for w in wallet_result.scalars().all()}
        for did, dealer in dealers.items():
            w = wallets_by_dealer.get(did)
            if not w:
                raise HTTPException(status_code=404, detail=f"Wallet not found for dealer {did}")
            if dealer.status != DealerStatus.ACTIVE or w.status != WalletStatus.ACTIVE:
                raise HTTPException(status_code=423, detail=f"Dealer/wallet {did} is not active")

        total_amount = sum(amounts.values(), Decimal("0"))
        batch_transfer = Transfer(
            company_id=company_id,
            idempotency_key=ikey,
            type=TransferType.BATCH_TOPUP,
            sender_wallet_id=None,
            receiver_wallet_id=None,
            amount=total_amount,
            status=TransferStatus.SUCCESS,
            initiated_by=actor.id,
        )
        db.add(batch_transfer)
        await db.flush()

        locked = await _lock_wallets(db, [wallets_by_dealer[did].id for did in amounts])
        for did, amount in amounts.items():
            wallet = locked[wallets_by_dealer[did].id]
            before = Decimal(wallet.balance)
            wallet.balance = before + amount
            _append_ledger(
                db,
                company_id=company_id,
                wallet=wallet,
                transfer_id=batch_transfer.id,
                direction=LedgerDirection.CREDIT,
                amount=amount,
                before=before,
                after=Decimal(wallet.balance),
            )

            await write_audit_log(
                db,
                company_id=company_id,
                actor_user_id=actor.id,
                action_type="BATCH_TOPUP",
                entity_type="transfer",
                entity_id=batch_transfer.id,
                ip_address=ip_address,
                payload={"count": len(amounts), "total": str(total_amount)},
            )
            await db.flush()
    except IntegrityError:
        existing = await get_transfer_by_idempotency(db, company_id, ikey)
        if existing:
            return existing
        raise
    return batch_transfer


async def create_b2b_transfer(
    db: AsyncSession,
    *,
    company_id: int,
    actor: User,
    sender_wallet_id: int,
    receiver_wallet_id: int,
    amount: Decimal,
    idempotency_key: str,
    description: str | None = None,
    ip_address: str | None = None,
) -> Transfer:
    ikey = _as_uuid(idempotency_key)
    existing = await get_transfer_by_idempotency(db, company_id, ikey)
    if existing:
        return existing

    if sender_wallet_id == receiver_wallet_id:
        raise HTTPException(status_code=400, detail="Sender and receiver wallets must be different")
    if amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be positive")

    # Lock wallets in deterministic order to prevent deadlocks
    locked = await _lock_wallets(db, [sender_wallet_id, receiver_wallet_id])
    sender = locked[sender_wallet_id]
    receiver = locked[receiver_wallet_id]

    if sender.company_id != company_id or receiver.company_id != company_id:
        raise HTTPException(status_code=403, detail="Cross-tenant access denied")
    _ensure_wallet_active(sender, "Sender")
    _ensure_wallet_active(receiver, "Receiver")

    # Whitelist enforcement: sender's dealer must have receiver whitelisted
    if sender.dealer_id is not None:
        wl_result = await db.execute(
            select(WhitelistedAccount).where(
                WhitelistedAccount.company_id == company_id,
                WhitelistedAccount.dealer_id == sender.dealer_id,
                WhitelistedAccount.target_wallet_id == receiver_wallet_id,
                WhitelistedAccount.is_active.is_(True),
            )
        )
        if wl_result.scalar_one_or_none() is None:
            transfer = Transfer(
                company_id=company_id,
                idempotency_key=ikey,
                type=TransferType.B2B_TRANSFER,
                sender_wallet_id=sender.id,
                receiver_wallet_id=receiver.id,
                amount=amount,
                status=TransferStatus.RISK_REJECTED,
                rejection_reason="Receiver not in whitelist",
                initiated_by=actor.id,
            )
            db.add(transfer)
            await db.flush()
            await write_audit_log(
                db,
                company_id=company_id,
                actor_user_id=actor.id,
                action_type="TRANSFER_WHITELIST_REJECTED",
                entity_type="transfer",
                entity_id=transfer.id,
                ip_address=ip_address,
                payload={"sender_wallet_id": sender.id, "receiver_wallet_id": receiver.id, "amount": str(amount)},
            )
            return transfer

    # Risk evaluation
    risk = await evaluate_transfer_risk(db, company_id=company_id, sender_wallet=sender, amount=amount)
    if not risk.allowed:
        transfer = Transfer(
            company_id=company_id,
            idempotency_key=ikey,
            type=TransferType.B2B_TRANSFER,
            sender_wallet_id=sender.id,
            receiver_wallet_id=receiver.id,
            amount=amount,
            status=TransferStatus.RISK_REJECTED,
            rejection_reason=risk.reason,
            initiated_by=actor.id,
        )
        db.add(transfer)
        await db.flush()
        frozen = await record_risk_violation_and_maybe_freeze(db, company_id=company_id, wallet=sender, reason=risk.reason or "risk")
        await write_audit_log(
            db,
            company_id=company_id,
            actor_user_id=actor.id,
            action_type="TRANSFER_RISK_REJECTED",
            entity_type="transfer",
            entity_id=transfer.id,
            ip_address=ip_address,
            payload={"reason": risk.reason, "code": risk.code, "auto_frozen": frozen},
        )
        if risk.code == "VELOCITY_RULE_TRIGGERED":
            raise HTTPException(status_code=429, detail=risk.reason)
        raise HTTPException(status_code=403, detail=risk.reason)

    if Decimal(sender.balance) < amount:
        raise HTTPException(status_code=400, detail="Insufficient balance")

    # Maker-checker threshold
    from .risk_service import get_effective_risk_rule

    rule = await get_effective_risk_rule(db, company_id, sender.dealer_id)
    if amount > Decimal(rule.maker_checker_threshold):
        sender_before = Decimal(sender.balance)
        sender.balance = sender_before - amount
        sender.reserved_balance = Decimal(sender.reserved_balance) + amount
        transfer = Transfer(
            company_id=company_id,
            idempotency_key=ikey,
            type=TransferType.B2B_TRANSFER,
            sender_wallet_id=sender.id,
            receiver_wallet_id=receiver.id,
            amount=amount,
            status=TransferStatus.PENDING_APPROVAL,
            initiated_by=actor.id,
        )
        db.add(transfer)
        try:
            await db.flush()
        except IntegrityError:
            await db.rollback()
            existing = await get_transfer_by_idempotency(db, company_id, ikey)
            if existing:
                return existing
            raise
        _append_ledger(
            db,
            company_id=company_id,
            wallet=sender,
            transfer_id=transfer.id,
            direction=LedgerDirection.DEBIT,
            amount=amount,
            before=sender_before,
            after=Decimal(sender.balance),
        )
        await write_audit_log(
            db,
            company_id=company_id,
            actor_user_id=actor.id,
            action_type="TRANSFER_PENDING_APPROVAL",
            entity_type="transfer",
            entity_id=transfer.id,
            ip_address=ip_address,
            payload={"amount": str(amount), "threshold": str(rule.maker_checker_threshold)},
        )
        return transfer

    # Direct transfer
    sender_before = Decimal(sender.balance)
    receiver_before = Decimal(receiver.balance)
    sender.balance = sender_before - amount
    receiver.balance = receiver_before + amount

    transfer = Transfer(
        company_id=company_id,
        idempotency_key=ikey,
        type=TransferType.B2B_TRANSFER,
        sender_wallet_id=sender.id,
        receiver_wallet_id=receiver.id,
        amount=amount,
        status=TransferStatus.SUCCESS,
        initiated_by=actor.id,
    )
    db.add(transfer)
    try:
        await db.flush()
    except IntegrityError:
        await db.rollback()
        existing = await get_transfer_by_idempotency(db, company_id, ikey)
        if existing:
            return existing
        raise
    _append_ledger(db, company_id=company_id, wallet=sender, transfer_id=transfer.id, direction=LedgerDirection.DEBIT, amount=amount, before=sender_before, after=Decimal(sender.balance))
    _append_ledger(db, company_id=company_id, wallet=receiver, transfer_id=transfer.id, direction=LedgerDirection.CREDIT, amount=amount, before=receiver_before, after=Decimal(receiver.balance))
    await write_audit_log(
        db,
        company_id=company_id,
        actor_user_id=actor.id,
        action_type="TRANSFER_SUCCESS",
        entity_type="transfer",
        entity_id=transfer.id,
        ip_address=ip_address,
        payload={"amount": str(amount), "sender_wallet_id": sender.id, "receiver_wallet_id": receiver.id},
    )
    return transfer


async def approve_transfer(
    db: AsyncSession,
    *,
    company_id: int,
    actor: User,
    transfer_id: int,
    ip_address: str | None = None,
) -> Transfer:
    result = await db.execute(select(Transfer).where(Transfer.id == transfer_id, Transfer.company_id == company_id).with_for_update())
    transfer = result.scalar_one_or_none()
    if not transfer:
        raise HTTPException(status_code=404, detail="Transfer not found")
    if transfer.status != TransferStatus.PENDING_APPROVAL:
        raise HTTPException(status_code=409, detail="Transfer is not pending approval")
    if transfer.initiated_by == actor.id:
        raise HTTPException(status_code=403, detail="Maker cannot approve their own transfer")
    if not transfer.sender_wallet_id or not transfer.receiver_wallet_id:
        raise HTTPException(status_code=400, detail="Invalid transfer state")

    locked = await _lock_wallets(db, [transfer.sender_wallet_id, transfer.receiver_wallet_id])
    sender = locked[transfer.sender_wallet_id]
    receiver = locked[transfer.receiver_wallet_id]
    if sender.company_id != company_id or receiver.company_id != company_id:
        raise HTTPException(status_code=403, detail="Cross-tenant access denied")
    _ensure_wallet_active(sender, "Sender")
    _ensure_wallet_active(receiver, "Receiver")

    amount = Decimal(transfer.amount)
    if Decimal(sender.reserved_balance) < amount:
        raise HTTPException(status_code=409, detail="Reserved balance insufficient for approval")

    sender.reserved_balance = Decimal(sender.reserved_balance) - amount
    receiver_before = Decimal(receiver.balance)
    receiver.balance = receiver_before + amount
    transfer.status = TransferStatus.SUCCESS
    transfer.approved_by = actor.id

    _append_ledger(db, company_id=company_id, wallet=receiver, transfer_id=transfer.id, direction=LedgerDirection.CREDIT, amount=amount, before=receiver_before, after=Decimal(receiver.balance))
    await write_audit_log(
        db, company_id=company_id, actor_user_id=actor.id, action_type="TRANSFER_APPROVED",
        entity_type="transfer", entity_id=transfer.id, ip_address=ip_address, payload={"amount": str(amount)}
    )
    return transfer


async def reject_transfer(
    db: AsyncSession,
    *,
    company_id: int,
    actor: User,
    transfer_id: int,
    reason: str | None = None,
    ip_address: str | None = None,
) -> Transfer:
    result = await db.execute(select(Transfer).where(Transfer.id == transfer_id, Transfer.company_id == company_id).with_for_update())
    transfer = result.scalar_one_or_none()
    if not transfer:
        raise HTTPException(status_code=404, detail="Transfer not found")
    if transfer.status != TransferStatus.PENDING_APPROVAL:
        raise HTTPException(status_code=409, detail="Transfer is not pending approval")
    if transfer.initiated_by == actor.id:
        raise HTTPException(status_code=403, detail="Maker cannot reject their own transfer")
    if not transfer.sender_wallet_id:
        raise HTTPException(status_code=400, detail="Invalid transfer state")

    locked = await _lock_wallets(db, [transfer.sender_wallet_id])
    sender = locked[transfer.sender_wallet_id]
    if sender.company_id != company_id:
        raise HTTPException(status_code=403, detail="Cross-tenant access denied")

    amount = Decimal(transfer.amount)
    if Decimal(sender.reserved_balance) < amount:
        raise HTTPException(status_code=409, detail="Reserved balance insufficient for rejection")

    sender_before = Decimal(sender.balance)
    sender.reserved_balance = Decimal(sender.reserved_balance) - amount
    sender.balance = sender_before + amount
    transfer.status = TransferStatus.REJECTED
    transfer.rejection_reason = reason or "Rejected by checker"
    transfer.approved_by = actor.id

    _append_ledger(db, company_id=company_id, wallet=sender, transfer_id=transfer.id, direction=LedgerDirection.CREDIT, amount=amount, before=sender_before, after=Decimal(sender.balance))
    await write_audit_log(
        db, company_id=company_id, actor_user_id=actor.id, action_type="TRANSFER_REJECTED",
        entity_type="transfer", entity_id=transfer.id, ip_address=ip_address, payload={"reason": transfer.rejection_reason}
    )
    return transfer


async def reverse_transfer(
    db: AsyncSession,
    *,
    company_id: int,
    actor: User,
    transfer_id: int,
    idempotency_key: str,
    ip_address: str | None = None,
) -> Transfer:
    ikey = _as_uuid(idempotency_key)
    existing = await get_transfer_by_idempotency(db, company_id, ikey)
    if existing:
        return existing

    result = await db.execute(select(Transfer).where(Transfer.id == transfer_id, Transfer.company_id == company_id))
    original = result.scalar_one_or_none()
    if not original:
        raise HTTPException(status_code=404, detail="Transfer not found")
    if original.status != TransferStatus.SUCCESS:
        raise HTTPException(status_code=409, detail="Only successful transfers can be reversed")
    if original.type == TransferType.REVERSAL:
        raise HTTPException(status_code=409, detail="Cannot reverse a reversal")

    # Check if already reversed
    rev_check = await db.execute(
        select(Transfer).where(
            Transfer.company_id == company_id,
            Transfer.type == TransferType.REVERSAL,
            Transfer.rejection_reason == f"REVERSAL_OF:{original.id}",
            Transfer.status == TransferStatus.SUCCESS,
        )
    )
    if rev_check.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Transfer already reversed")

    # Determine wallet to debit (where money landed)
    if original.receiver_wallet_id is None:
        raise HTTPException(status_code=400, detail="Original transfer has no receiver wallet")
    locked = await _lock_wallets(db, [original.receiver_wallet_id])
    wallet = locked[original.receiver_wallet_id]
    if wallet.company_id != company_id:
        raise HTTPException(status_code=403, detail="Cross-tenant access denied")
    _ensure_wallet_active(wallet, "Target")

    amount = Decimal(original.amount)
    if Decimal(wallet.balance) < amount:
        raise HTTPException(status_code=400, detail="Insufficient balance to reverse")

    before = Decimal(wallet.balance)
    wallet.balance = before - amount

    reversal = Transfer(
        company_id=company_id,
        idempotency_key=ikey,
        type=TransferType.REVERSAL,
        sender_wallet_id=original.receiver_wallet_id,
        receiver_wallet_id=original.sender_wallet_id,
        amount=amount,
        status=TransferStatus.SUCCESS,
        rejection_reason=f"REVERSAL_OF:{original.id}",
        initiated_by=actor.id,
    )
    db.add(reversal)
    try:
        await db.flush()
    except IntegrityError:
        await db.rollback()
        existing = await get_transfer_by_idempotency(db, company_id, ikey)
        if existing:
            return existing
        raise
    _append_ledger(
        db,
        company_id=company_id,
        wallet=wallet,
        transfer_id=reversal.id,
        direction=LedgerDirection.DEBIT,
        amount=amount,
        before=before,
        after=Decimal(wallet.balance),
        reference_reversal_id=original.id,
    )
    await write_audit_log(
        db, company_id=company_id, actor_user_id=actor.id, action_type="TRANSFER_REVERSED",
        entity_type="transfer", entity_id=reversal.id, ip_address=ip_address,
        payload={"original_transfer_id": original.id, "amount": str(amount)}
    )
    return reversal


async def get_transfer_by_key(db: AsyncSession, *, company_id: int, idempotency_key: str) -> Transfer:
    ikey = _as_uuid(idempotency_key)
    transfer = await get_transfer_by_idempotency(db, company_id, ikey)
    if not transfer:
        raise HTTPException(status_code=404, detail="Transfer not found for idempotency key")
    return transfer

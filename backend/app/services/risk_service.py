from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from ..models import RiskRule, Transfer, TransferStatus, Wallet, WalletStatus


@dataclass
class RiskDecision:
    allowed: bool
    reason: str | None = None
    code: str | None = None


async def get_effective_risk_rule(db: AsyncSession, company_id: int, dealer_id: int | None) -> RiskRule:
    if dealer_id is not None:
        result = await db.execute(
            select(RiskRule).where(RiskRule.company_id == company_id, RiskRule.dealer_id == dealer_id).limit(1)
        )
        rule = result.scalar_one_or_none()
        if rule:
            return rule

    result = await db.execute(
        select(RiskRule).where(RiskRule.company_id == company_id, RiskRule.dealer_id.is_(None)).limit(1)
    )
    rule = result.scalar_one_or_none()
    if rule:
        return rule

    # Fallback default (not persisted)
    return RiskRule(
        company_id=company_id,
        dealer_id=None,
        max_single_amount=Decimal("100000.00"),
        max_daily_amount=Decimal("250000.00"),
        maker_checker_threshold=Decimal("50000.00"),
        velocity_window_minutes=10,
        velocity_max_tx_count=5,
        auto_freeze_violation_limit=3,
    )


async def evaluate_transfer_risk(
    db: AsyncSession,
    *,
    company_id: int,
    sender_wallet: Wallet,
    amount: Decimal,
) -> RiskDecision:
    rule = await get_effective_risk_rule(db, company_id, sender_wallet.dealer_id)

    if amount > rule.max_single_amount:
        return RiskDecision(False, f"Single transfer limit exceeded ({rule.max_single_amount})", "SINGLE_LIMIT_EXCEEDED")

    # Daily cumulative: SUCCESS + PENDING_APPROVAL outgoing from sender today
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    daily_result = await db.execute(
        select(func.coalesce(func.sum(Transfer.amount), 0)).where(
            Transfer.company_id == company_id,
            Transfer.sender_wallet_id == sender_wallet.id,
            Transfer.status.in_([TransferStatus.SUCCESS, TransferStatus.PENDING_APPROVAL]),
            Transfer.created_at >= today_start,
        )
    )
    daily_total = Decimal(str(daily_result.scalar_one()))
    if daily_total + amount > rule.max_daily_amount:
        return RiskDecision(False, f"Daily limit exceeded ({rule.max_daily_amount})", "DAILY_LIMIT_EXCEEDED")

    # Velocity: successful transfers in last N minutes
    window_start = datetime.now(timezone.utc) - timedelta(minutes=int(rule.velocity_window_minutes))
    velocity_result = await db.execute(
        select(func.count(Transfer.id)).where(
            Transfer.company_id == company_id,
            Transfer.sender_wallet_id == sender_wallet.id,
            Transfer.status == TransferStatus.SUCCESS,
            Transfer.created_at >= window_start,
        )
    )
    velocity_count = int(velocity_result.scalar_one())
    if velocity_count >= int(rule.velocity_max_tx_count):
        return RiskDecision(
            False,
            f"Velocity rule triggered: {velocity_count} successful transfers in last {rule.velocity_window_minutes} minutes",
            "VELOCITY_RULE_TRIGGERED",
        )

    return RiskDecision(True)


async def record_risk_violation_and_maybe_freeze(
    db: AsyncSession,
    *,
    company_id: int,
    wallet: Wallet,
    reason: str,
) -> bool:
    """Increment violation-like behavior by counting recent RISK_REJECTED transfers; freeze if threshold reached."""
    rule = await get_effective_risk_rule(db, company_id, wallet.dealer_id)
    window_start = datetime.now(timezone.utc) - timedelta(minutes=30)
    result = await db.execute(
        select(func.count(Transfer.id)).where(
            Transfer.company_id == company_id,
            Transfer.sender_wallet_id == wallet.id,
            Transfer.status == TransferStatus.RISK_REJECTED,
            Transfer.created_at >= window_start,
        )
    )
    violations = int(result.scalar_one())
    if violations >= int(rule.auto_freeze_violation_limit):
        wallet.status = WalletStatus.FROZEN
        await db.flush()
        return True
    return False

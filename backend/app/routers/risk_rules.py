from fastapi import APIRouter, Depends, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..database import get_db
from ..deps import require_roles
from ..models import RiskRule, User, UserRole
from ..schemas import RiskRuleOut, RiskRuleUpdate
from ..services.audit_service import write_audit_log

router = APIRouter(prefix="/risk-rules", tags=["risk-rules"])


@router.get("", response_model=list[RiskRuleOut])
async def list_risk_rules(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.HQ_ADMIN, UserRole.RISK_ADMIN, UserRole.AUDITOR)),
):
    result = await db.execute(select(RiskRule).where(RiskRule.company_id == current_user.company_id).order_by(RiskRule.id.asc()))
    return list(result.scalars().all())


@router.put("", response_model=RiskRuleOut)
async def upsert_risk_rule(
    payload: RiskRuleUpdate,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.HQ_ADMIN, UserRole.RISK_ADMIN)),
):
    query = select(RiskRule).where(RiskRule.company_id == current_user.company_id)
    if payload.dealer_id is None:
        query = query.where(RiskRule.dealer_id.is_(None))
    else:
        query = query.where(RiskRule.dealer_id == payload.dealer_id)
    result = await db.execute(query.limit(1))
    rule = result.scalar_one_or_none()
    if rule is None:
        rule = RiskRule(company_id=current_user.company_id, dealer_id=payload.dealer_id)
        db.add(rule)

    rule.max_single_amount = payload.max_single_amount
    rule.max_daily_amount = payload.max_daily_amount
    rule.maker_checker_threshold = payload.maker_checker_threshold
    rule.velocity_window_minutes = payload.velocity_window_minutes
    rule.velocity_max_tx_count = payload.velocity_max_tx_count
    rule.auto_freeze_violation_limit = payload.auto_freeze_violation_limit
    await db.flush()

    await write_audit_log(
        db,
        company_id=current_user.company_id,
        actor_user_id=current_user.id,
        action_type="RISK_RULE_UPDATED",
        entity_type="risk_rule",
        entity_id=rule.id,
        ip_address=request.client.host if request.client else None,
        payload=payload.model_dump(mode="json"),
    )
    return rule

import hashlib
import json
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..models import AuditLog


def _canonical(payload: dict[str, Any]) -> str:
    return json.dumps(payload, sort_keys=True, default=str, separators=(",", ":"))


async def write_audit_log(
    db: AsyncSession,
    *,
    company_id: int | None,
    actor_user_id: int | None,
    action_type: str,
    entity_type: str | None = None,
    entity_id: str | int | None = None,
    ip_address: str | None = None,
    payload: dict[str, Any] | None = None,
) -> AuditLog:
    prev_result = await db.execute(
        select(AuditLog.record_hash).where(AuditLog.company_id == company_id).order_by(AuditLog.id.desc()).limit(1)
    )
    prev_hash = prev_result.scalar_one_or_none()

    body = {
        "company_id": company_id,
        "actor_user_id": actor_user_id,
        "action_type": action_type,
        "entity_type": entity_type,
        "entity_id": str(entity_id) if entity_id is not None else None,
        "ip_address": ip_address,
        "payload": payload or {},
        "prev_hash": prev_hash,
    }
    record_hash = hashlib.sha256(_canonical(body).encode("utf-8")).hexdigest()

    log = AuditLog(
        company_id=company_id,
        actor_user_id=actor_user_id,
        action_type=action_type,
        entity_type=entity_type,
        entity_id=str(entity_id) if entity_id is not None else None,
        ip_address=ip_address,
        payload_json=payload or {},
        prev_hash=prev_hash,
        record_hash=record_hash,
    )
    db.add(log)
    await db.flush()
    return log

import uuid

import pytest


async def login(client, company_code, email, password):
    res = await client.post("/api/v1/auth/login", json={"company_code": company_code, "email": email, "password": password})
    assert res.status_code == 200, res.text
    return res.json()["access_token"]


@pytest.mark.asyncio
async def test_cross_tenant_wallet_access_denied(client, seeded, db_session):
    # Create another company + wallet
    from app.models import Company, CompanyStatus, Dealer, Wallet, WalletStatus
    from app.security import hash_password
    from app.models import User, UserRole

    other = Company(company_code="OTHER", name="Other Co", tax_number="999", status=CompanyStatus.ACTIVE)
    db_session.add(other)
    await db_session.flush()
    other_admin = User(company_id=other.id, email="admin@other.com", password_hash=hash_password("Admin123!"), role=UserRole.HQ_ADMIN)
    db_session.add(other_admin)
    await db_session.flush()
    d = Dealer(company_id=other.id, dealer_code="O-1", name="Other Dealer", status="ACTIVE")
    db_session.add(d)
    await db_session.flush()
    w = Wallet(company_id=other.id, dealer_id=d.id, balance=1000, reserved_balance=0, status=WalletStatus.ACTIVE)
    db_session.add(w)
    await db_session.commit()

    token = await login(client, "MEGA", "admin@megagross.com", "Admin123!")
    res = await client.get(f"/api/v1/wallets/{w.id}", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 404  # tenant-scoped query hides it


@pytest.mark.asyncio
async def test_idempotent_parallel_topup(client, seeded):
    import asyncio

    token = await login(client, "MEGA", "admin@megagross.com", "Admin123!")
    w1 = seeded["w1"].id
    headers = {"Authorization": f"Bearer {token}", "X-Idempotency-Key": str(uuid.uuid4())}

    async def call():
        return await client.post(f"/api/v1/wallets/{w1}/topup", json={"amount": 100}, headers=headers)

    results = await asyncio.gather(*[call() for _ in range(10)])
    assert all(r.status_code == 200 for r in results)
    ids = {r.json()["id"] for r in results}
    assert len(ids) == 1

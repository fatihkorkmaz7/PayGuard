import uuid

import pytest


async def login(client, company_code, email, password):
    res = await client.post("/api/v1/auth/login", json={"company_code": company_code, "email": email, "password": password})
    assert res.status_code == 200, res.text
    return res.json()["access_token"]


@pytest.mark.asyncio
async def test_login_success(client, seeded):
    token = await login(client, "MEGA", "admin@megagross.com", "Admin123!")
    assert token


@pytest.mark.asyncio
async def test_idempotent_topup(client, seeded):
    token = await login(client, "MEGA", "admin@megagross.com", "Admin123!")
    headers = {"Authorization": f"Bearer {token}", "X-Idempotency-Key": str(uuid.uuid4())}
    w1 = seeded["w1"].id

    r1 = await client.post(f"/api/v1/wallets/{w1}/topup", json={"amount": 500}, headers=headers)
    r2 = await client.post(f"/api/v1/wallets/{w1}/topup", json={"amount": 500}, headers=headers)
    assert r1.status_code == 200, r1.text
    assert r2.status_code == 200, r2.text
    assert r1.json()["id"] == r2.json()["id"]


@pytest.mark.asyncio
async def test_b2b_transfer_success(client, seeded):
    token = await login(client, "MEGA", "bayi1@megagross.com", "Bayi123!")
    headers = {"Authorization": f"Bearer {token}", "X-Idempotency-Key": str(uuid.uuid4())}
    r = await client.post("/api/v1/transfers", json={"receiver_wallet_id": seeded["w2"].id, "amount": 1000}, headers=headers)
    assert r.status_code == 200, r.text
    assert r.json()["status"] == "SUCCESS"


@pytest.mark.asyncio
async def test_transfer_velocity_rule(client, seeded):
    token = await login(client, "MEGA", "bayi1@megagross.com", "Bayi123!")
    # 5 successful transfers
    for i in range(5):
        headers = {"Authorization": f"Bearer {token}", "X-Idempotency-Key": str(uuid.uuid4())}
        r = await client.post("/api/v1/transfers", json={"receiver_wallet_id": seeded["w2"].id, "amount": 10}, headers=headers)
        assert r.status_code == 200, r.text
        assert r.json()["status"] == "SUCCESS"

    # 6th should be blocked
    headers = {"Authorization": f"Bearer {token}", "X-Idempotency-Key": str(uuid.uuid4())}
    r6 = await client.post("/api/v1/transfers", json={"receiver_wallet_id": seeded["w2"].id, "amount": 10}, headers=headers)
    assert r6.status_code in (403, 429), r6.text


@pytest.mark.asyncio
async def test_maker_checker_flow(client, seeded):
    token = await login(client, "MEGA", "bayi1@megagross.com", "Bayi123!")
    headers = {"Authorization": f"Bearer {token}", "X-Idempotency-Key": str(uuid.uuid4())}
    r = await client.post("/api/v1/transfers", json={"receiver_wallet_id": seeded["w2"].id, "amount": 60000}, headers=headers)
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["status"] == "PENDING_APPROVAL"

    # Approve as HQ admin
    admin_token = await login(client, "MEGA", "admin@megagross.com", "Admin123!")
    a = await client.post(f"/api/v1/transfers/{body['id']}/approve", json={}, headers={"Authorization": f"Bearer {admin_token}"})
    assert a.status_code == 200, a.text
    assert a.json()["status"] == "SUCCESS"


@pytest.mark.asyncio
async def test_reconcile_endpoint(client, seeded):
    token = await login(client, "MEGA", "admin@megagross.com", "Admin123!")
    r = await client.post("/api/v1/reports/reconcile", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200, r.text
    rows = r.json()
    assert len(rows) >= 1
    assert all(row["status"] == "RECONCILED_OK" for row in rows)


@pytest.mark.asyncio
async def test_audit_chain_verification(client, seeded):
    token = await login(client, "MEGA", "admin@megagross.com", "Admin123!")
    r = await client.post("/api/v1/reports/audit-logs/verify-chain", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["valid"] is True
    assert data["status"] == "CHAIN_INTACT"

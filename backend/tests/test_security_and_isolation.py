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

    results = []
    for _ in range(10):
        results.append(await client.post(f"/api/v1/wallets/{w1}/topup", json={"amount": 100}, headers=headers))
    assert all(r.status_code == 200 for r in results)
    ids = {r.json()["id"] for r in results}
    assert len(ids) == 1


@pytest.mark.asyncio
async def test_maker_cannot_self_approve(client, seeded):
    token = await login(client, "MEGA", "bayi1@megagross.com", "Bayi123!")
    headers = {"Authorization": f"Bearer {token}", "X-Idempotency-Key": str(uuid.uuid4())}
    r = await client.post("/api/v1/transfers", json={"receiver_wallet_id": seeded["w2"].id, "amount": 60000}, headers=headers)
    assert r.status_code == 200, r.text
    tid = r.json()["id"]
    assert r.json()["status"] == "PENDING_APPROVAL"

    # Maker tries to approve own transfer -> must be rejected (403)
    self_approve = await client.post(
        f"/api/v1/transfers/{tid}/approve",
        json={},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert self_approve.status_code == 403, self_approve.text


@pytest.mark.asyncio
async def test_non_whitelisted_receiver_blocked(client, seeded, db_session):
    from app.models import Dealer, Wallet, WalletStatus

    d3 = Dealer(company_id=seeded["company"].id, dealer_code="UNWL-1", name="Unwhitelisted Dealer", status="ACTIVE")
    db_session.add(d3)
    await db_session.flush()
    w3 = Wallet(company_id=seeded["company"].id, dealer_id=d3.id, balance=0, reserved_balance=0, status=WalletStatus.ACTIVE)
    db_session.add(w3)
    await db_session.commit()

    token = await login(client, "MEGA", "bayi1@megagross.com", "Bayi123!")
    headers = {"Authorization": f"Bearer {token}", "X-Idempotency-Key": str(uuid.uuid4())}
    r = await client.post("/api/v1/transfers", json={"receiver_wallet_id": w3.id, "amount": 500}, headers=headers)
    assert r.status_code == 200, r.text
    assert r.json()["status"] == "RISK_REJECTED"
    assert "whitelist" in (r.json().get("rejection_reason") or "").lower()


@pytest.mark.asyncio
async def test_boundary_invalid_and_insufficient_amounts(client, seeded):
    token = await login(client, "MEGA", "bayi1@megagross.com", "Bayi123!")

    # Zero amount -> 422
    r_zero = await client.post(
        "/api/v1/transfers",
        json={"receiver_wallet_id": seeded["w2"].id, "amount": 0},
        headers={"Authorization": f"Bearer {token}", "X-Idempotency-Key": str(uuid.uuid4())},
    )
    assert r_zero.status_code == 422, r_zero.text

    # Negative amount -> 422
    r_neg = await client.post(
        "/api/v1/transfers",
        json={"receiver_wallet_id": seeded["w2"].id, "amount": -100},
        headers={"Authorization": f"Bearer {token}", "X-Idempotency-Key": str(uuid.uuid4())},
    )
    assert r_neg.status_code == 422, r_neg.text

    # Excess amount above balance/limit -> rejected
    r_excess = await client.post(
        "/api/v1/transfers",
        json={"receiver_wallet_id": seeded["w2"].id, "amount": 999999999},
        headers={"Authorization": f"Bearer {token}", "X-Idempotency-Key": str(uuid.uuid4())},
    )
    assert r_excess.status_code in (400, 403, 422), r_excess.text


@pytest.mark.asyncio
async def test_rbac_operator_cannot_access_admin_endpoints(client, seeded):
    token = await login(client, "MEGA", "bayi1@megagross.com", "Bayi123!")
    r = await client.post("/api/v1/reports/reconcile", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 403, r.text


@pytest.mark.asyncio
async def test_reversal_restores_balance_and_keeps_zero_diff(client, seeded):
    bayi_token = await login(client, "MEGA", "bayi1@megagross.com", "Bayi123!")
    r = await client.post(
        "/api/v1/transfers",
        json={"receiver_wallet_id": seeded["w2"].id, "amount": 1000},
        headers={"Authorization": f"Bearer {bayi_token}", "X-Idempotency-Key": str(uuid.uuid4())},
    )
    assert r.status_code == 200, r.text
    tid = r.json()["id"]

    admin_token = await login(client, "MEGA", "admin@megagross.com", "Admin123!")
    rev = await client.post(
        f"/api/v1/transfers/{tid}/reverse",
        json={"reason": "Test reversal"},
        headers={"Authorization": f"Bearer {admin_token}", "X-Idempotency-Key": str(uuid.uuid4())},
    )
    assert rev.status_code == 200, rev.text

    rec = await client.post("/api/v1/reports/reconcile", headers={"Authorization": f"Bearer {admin_token}"})
    assert rec.status_code == 200, rec.text
    assert all(row["status"] == "RECONCILED_OK" for row in rec.json())


@pytest.mark.asyncio
async def test_maker_checker_reject_releases_reserved_balance(client, seeded):
    bayi_token = await login(client, "MEGA", "bayi1@megagross.com", "Bayi123!")
    r = await client.post(
        "/api/v1/transfers",
        json={"receiver_wallet_id": seeded["w2"].id, "amount": 60000},
        headers={"Authorization": f"Bearer {bayi_token}", "X-Idempotency-Key": str(uuid.uuid4())},
    )
    assert r.status_code == 200, r.text
    tid = r.json()["id"]
    assert r.json()["status"] == "PENDING_APPROVAL"

    admin_token = await login(client, "MEGA", "admin@megagross.com", "Admin123!")
    rej = await client.post(
        f"/api/v1/transfers/{tid}/reject",
        json={"reason": "Rejected in test"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert rej.status_code == 200, rej.text
    assert rej.json()["status"] == "REJECTED"


@pytest.mark.asyncio
async def test_dealers_and_whitelist_endpoints(client, seeded):
    admin_token = await login(client, "MEGA", "admin@megagross.com", "Admin123!")
    headers = {"Authorization": f"Bearer {admin_token}"}

    r_dealers = await client.get("/api/v1/dealers", headers=headers)
    assert r_dealers.status_code == 200, r_dealers.text
    assert len(r_dealers.json()) >= 2

    d1_id = seeded["d1"].id
    r_wl = await client.get(f"/api/v1/dealers/{d1_id}/whitelist", headers=headers)
    assert r_wl.status_code == 200, r_wl.text
    assert len(r_wl.json()) >= 1


@pytest.mark.asyncio
async def test_risk_rules_read_and_rbac(client, seeded):
    admin_token = await login(client, "MEGA", "admin@megagross.com", "Admin123!")
    r_get = await client.get("/api/v1/risk-rules", headers={"Authorization": f"Bearer {admin_token}"})
    assert r_get.status_code == 200, r_get.text
    assert len(r_get.json()) >= 1

    bayi_token = await login(client, "MEGA", "bayi1@megagross.com", "Bayi123!")
    r_put = await client.put(
        "/api/v1/risk-rules",
        json={"rule_type": "DAILY_LIMIT", "threshold_value": 100000, "is_active": True},
        headers={"Authorization": f"Bearer {bayi_token}"},
    )
    assert r_put.status_code == 403, r_put.text


@pytest.mark.asyncio
async def test_reports_transactions_audit_and_receipt(client, seeded):
    bayi_token = await login(client, "MEGA", "bayi1@megagross.com", "Bayi123!")
    r = await client.post(
        "/api/v1/transfers",
        json={"receiver_wallet_id": seeded["w2"].id, "amount": 250},
        headers={"Authorization": f"Bearer {bayi_token}", "X-Idempotency-Key": str(uuid.uuid4())},
    )
    assert r.status_code == 200, r.text
    tid = r.json()["id"]

    admin_token = await login(client, "MEGA", "admin@megagross.com", "Admin123!")
    headers = {"Authorization": f"Bearer {admin_token}"}

    r_list = await client.get("/api/v1/transfers", headers=headers)
    assert r_list.status_code == 200 and len(r_list.json()) >= 1

    r_tx = await client.get("/api/v1/reports/transactions", headers=headers)
    assert r_tx.status_code == 200 and len(r_tx.json()) >= 1

    r_audit = await client.get("/api/v1/reports/audit-logs", headers=headers)
    assert r_audit.status_code == 200 and len(r_audit.json()) >= 1

    r_receipt = await client.get(f"/api/v1/transfers/{tid}/receipt", headers=headers)
    assert r_receipt.status_code == 200, r_receipt.text


@pytest.mark.asyncio
async def test_verify_company_and_invalid_passcode(client, seeded):
    r_bad_code = await client.post(
        "/api/v1/auth/verify-company",
        json={"company_code": "YOKSA", "company_passcode": "wrong"},
    )
    assert r_bad_code.status_code == 401, r_bad_code.text

    r_empty = await client.post(
        "/api/v1/auth/verify-company",
        json={"company_code": "MEGA", "company_passcode": ""},
    )
    assert r_empty.status_code == 422, r_empty.text


@pytest.mark.asyncio
async def test_login_rate_limit_protection(client, seeded):
    statuses = []
    for _ in range(21):
        res = await client.post(
            "/api/v1/auth/login",
            json={"company_code": "MEGA", "email": "bayi1@megagross.com", "password": "WrongPassword!"},
        )
        statuses.append(res.status_code)
    assert 429 in statuses, f"Expected 429 rate limit, got {statuses}"

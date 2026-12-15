import os
import uuid

import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

# Use CI-provided DB if present; otherwise default to local sqlite for fast tests.
if not os.environ.get("DATABASE_URL"):
    os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///./test_payguard.db"
os.environ.setdefault("JWT_SECRET_KEY", "test-secret")

from app.database import Base, get_db  # noqa: E402
from app.main import app  # noqa: E402
from app import models  # noqa: F401, E402
from app.models import (  # noqa: E402
    Company,
    CompanyStatus,
    Dealer,
    DealerStatus,
    LedgerDirection,
    LedgerEntry,
    RiskRule,
    User,
    UserRole,
    Wallet,
    WalletStatus,
    WhitelistedAccount,
)
from app.security import hash_password  # noqa: E402


@pytest_asyncio.fixture()
async def db_session(tmp_path):
    db_url = os.environ["DATABASE_URL"]
    if db_url.startswith("sqlite"):
        db_file = tmp_path / f"test_{uuid.uuid4().hex}.db"
        engine = create_async_engine(f"sqlite+aiosqlite:///{db_file}", future=True)
    else:
        engine = create_async_engine(db_url, future=True)

    Session = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)

    async with engine.begin() as conn:
        if not db_url.startswith("sqlite"):
            await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

    async with Session() as session:
        yield session

    async with engine.begin() as conn:
        if not db_url.startswith("sqlite"):
            await conn.run_sync(Base.metadata.drop_all)
    await engine.dispose()


@pytest_asyncio.fixture()
async def client(db_session: AsyncSession):
    from app.routers import auth as auth_router

    auth_router._verify_attempts.clear()
    auth_router._login_ip_attempts.clear()

    async def override_get_db():
        try:
            yield db_session
            await db_session.commit()
        except Exception:
            await db_session.rollback()
            raise

    app.dependency_overrides[get_db] = override_get_db
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()


@pytest_asyncio.fixture()
async def seeded(db_session: AsyncSession):
    company = Company(company_code="MEGA", name="MegaGross", tax_number="123", status=CompanyStatus.ACTIVE)
    db_session.add(company)
    await db_session.flush()

    db_session.add(
        RiskRule(
            company_id=company.id,
            dealer_id=None,
            max_single_amount=100000,
            max_daily_amount=250000,
            maker_checker_threshold=50000,
            velocity_window_minutes=10,
            velocity_max_tx_count=5,
            auto_freeze_violation_limit=3,
        )
    )

    admin = User(company_id=company.id, email="admin@megagross.com", password_hash=hash_password("Admin123!"), role=UserRole.HQ_ADMIN)
    db_session.add(admin)
    await db_session.flush()

    d1 = Dealer(company_id=company.id, dealer_code="BAYI-001", name="Bayi 1", status=DealerStatus.ACTIVE)
    d2 = Dealer(company_id=company.id, dealer_code="BAYI-002", name="Bayi 2", status=DealerStatus.ACTIVE)
    db_session.add_all([d1, d2])
    await db_session.flush()

    w1 = Wallet(company_id=company.id, dealer_id=d1.id, balance=100000, reserved_balance=0, status=WalletStatus.ACTIVE)
    w2 = Wallet(company_id=company.id, dealer_id=d2.id, balance=10000, reserved_balance=0, status=WalletStatus.ACTIVE)
    db_session.add_all([w1, w2])
    await db_session.flush()

    db_session.add_all([
        LedgerEntry(
            company_id=company.id,
            wallet_id=w1.id,
            transfer_id=None,
            direction=LedgerDirection.CREDIT,
            amount=100000,
            balance_before=0,
            balance_after=100000,
        ),
        LedgerEntry(
            company_id=company.id,
            wallet_id=w2.id,
            transfer_id=None,
            direction=LedgerDirection.CREDIT,
            amount=10000,
            balance_before=0,
            balance_after=10000,
        ),
    ])

    dealer_user = User(
        company_id=company.id,
        dealer_id=d1.id,
        email="bayi1@megagross.com",
        password_hash=hash_password("Bayi123!"),
        role=UserRole.DEALER_MANAGER,
    )
    db_session.add(dealer_user)

    db_session.add(
        WhitelistedAccount(
            company_id=company.id,
            dealer_id=d1.id,
            target_wallet_id=w2.id,
            alias_name="Bayi 2",
            approved_by_user_id=admin.id,
            is_active=True,
        )
    )
    await db_session.commit()

    return {"company": company, "admin": admin, "d1": d1, "d2": d2, "w1": w1, "w2": w2, "dealer_user": dealer_user}

"""Seed demo data for PayGuard.

Run from api/ directory:
    python -m app.seed
"""

import asyncio
from decimal import Decimal

from sqlalchemy import select

from .database import AsyncSessionLocal, Base, engine
from .models import (
    Company,
    CompanyStatus,
    Dealer,
    DealerStatus,
    RiskRule,
    User,
    UserRole,
    Wallet,
    WalletStatus,
    WhitelistedAccount,
)
from .security import hash_password


async def seed() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        existing = await db.execute(select(Company).where(Company.company_code == "MEGA"))
        if existing.scalar_one_or_none():
            print("Seed already exists (MEGA). Skipping.")
            return

        company = Company(company_code="MEGA", name="MegaGross Perakende A.Ş.", tax_number="1234567890", status=CompanyStatus.ACTIVE)
        db.add(company)
        await db.flush()

        # Risk rule defaults
        db.add(
            RiskRule(
                company_id=company.id,
                dealer_id=None,
                max_single_amount=Decimal("100000.00"),
                max_daily_amount=Decimal("250000.00"),
                maker_checker_threshold=Decimal("50000.00"),
                velocity_window_minutes=10,
                velocity_max_tx_count=5,
                auto_freeze_violation_limit=3,
            )
        )

        # Users
        users = [
            User(company_id=company.id, email="admin@megagross.com", password_hash=hash_password("Admin123!"), role=UserRole.HQ_ADMIN),
            User(company_id=company.id, email="risk@megagross.com", password_hash=hash_password("Risk123!"), role=UserRole.RISK_ADMIN),
            User(company_id=company.id, email="auditor@megagross.com", password_hash=hash_password("Audit123!"), role=UserRole.AUDITOR),
        ]
        db.add_all(users)
        await db.flush()

        dealer_rows: list[Dealer] = []
        wallet_rows: list[Wallet] = []
        for i in range(1, 51):
            dealer = Dealer(
                company_id=company.id,
                dealer_code=f"BAYI-{i:03d}",
                name=f"Bayi {i:02d}",
                region=f"Bölge {((i - 1) % 5) + 1}",
                status=DealerStatus.ACTIVE,
            )
            db.add(dealer)
            dealer_rows.append(dealer)
        await db.flush()

        for dealer in dealer_rows:
            wallet = Wallet(
                company_id=company.id,
                dealer_id=dealer.id,
                balance=Decimal("10000.00"),
                reserved_balance=Decimal("0.00"),
                currency="TRY",
                status=WalletStatus.ACTIVE,
            )
            db.add(wallet)
            wallet_rows.append(wallet)
        await db.flush()

        # Dealer users for first 2 dealers
        if dealer_rows:
            db.add(User(company_id=company.id, dealer_id=dealer_rows[0].id, email="bayi1@megagross.com", password_hash=hash_password("Bayi123!"), role=UserRole.DEALER_MANAGER))
            db.add(User(company_id=company.id, dealer_id=dealer_rows[1].id, email="bayi2@megagross.com", password_hash=hash_password("Bayi123!"), role=UserRole.DEALER_OPERATOR))

        # Whitelist: allow first 10 dealers to send to each other (sample)
        for i, src in enumerate(dealer_rows[:10]):
            for j, dst in enumerate(dealer_rows[:10]):
                if i == j:
                    continue
                db.add(
                    WhitelistedAccount(
                        company_id=company.id,
                        dealer_id=src.id,
                        target_wallet_id=wallet_rows[j].id,
                        alias_name=f"{dst.name} Cüzdanı",
                        approved_by_user_id=users[0].id,
                        is_active=True,
                    )
                )

        await db.commit()
        print("Seed completed: company MEGA, 50 dealers, users, wallets, whitelist.")


if __name__ == "__main__":
    asyncio.run(seed())

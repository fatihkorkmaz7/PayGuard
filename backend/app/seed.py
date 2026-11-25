"""Seed demo data for PayGuard with rich realistic dealers, wallets, users, and transactions.

Run from api/ directory:
    python -m app.seed
"""

import asyncio
import hashlib
import uuid
from decimal import Decimal

from sqlalchemy import select

from .database import AsyncSessionLocal, Base, engine
from .models import (
    AuditLog,
    Company,
    CompanyStatus,
    Dealer,
    DealerStatus,
    LedgerDirection,
    LedgerEntry,
    RiskRule,
    Transfer,
    TransferStatus,
    TransferType,
    User,
    UserRole,
    Wallet,
    WalletStatus,
    WhitelistedAccount,
)
from .security import hash_password

REALISTIC_DEALERS = [
    ("Kadıköy Merkez Mağaza", "İstanbul / Kadıköy", Decimal("1450000.00"), Decimal("75000.00")),
    ("Beşiktaş Çarşı Şubesi", "İstanbul / Beşiktaş", Decimal("890400.00"), Decimal("120000.00")),
    ("Şişli Bomonti Bayi", "İstanbul / Şişli", Decimal("620000.00"), Decimal("0.00")),
    ("Bakırköy İncirli Bayi", "İstanbul / Bakırköy", Decimal("510250.00"), Decimal("0.00")),
    ("Üsküdar Altunizade Şube", "İstanbul / Üsküdar", Decimal("430000.00"), Decimal("0.00")),
    ("Çankaya Tunalı Şube", "Ankara / Çankaya", Decimal("1280000.00"), Decimal("0.00")),
    ("Kızılay Atatürk Bulvarı", "Ankara / Altındağ", Decimal("740000.00"), Decimal("0.00")),
    ("Yenimahalle Batıkent Bayi", "Ankara / Yenimahalle", Decimal("380000.00"), Decimal("0.00")),
    ("Karşıyaka Çarşı Şube", "İzmir / Karşıyaka", Decimal("950000.00"), Decimal("0.00")),
    ("Alsancak Kordon Bayi", "İzmir / Konak", Decimal("810500.00"), Decimal("0.00")),
    ("Bornova Küçükpark Şube", "İzmir / Bornova", Decimal("490000.00"), Decimal("0.00")),
    ("Nilüfer Odunluk Mağaza", "Bursa / Nilüfer", Decimal("670000.00"), Decimal("0.00")),
    ("Osmangazi Heykel Şube", "Bursa / Osmangazi", Decimal("340000.00"), Decimal("0.00")),
    ("Konyaaltı Akdeniz Bayi", "Antalya / Konyaaltı", Decimal("560000.00"), Decimal("0.00")),
    ("Muratpaşa Lara Şube", "Antalya / Muratpaşa", Decimal("480000.00"), Decimal("0.00")),
    ("Seyhan Barajyolu Bayi", "Adana / Seyhan", Decimal("420000.00"), Decimal("0.00")),
    ("Çukurova Turgut Özal Şube", "Adana / Çukurova", Decimal("310000.00"), Decimal("0.00")),
    ("Şehitkamil Organize Bayi", "Gaziantep / Şehitkamil", Decimal("590000.00"), Decimal("0.00")),
    ("Şahinbey Çarşı Şube", "Gaziantep / Şahinbey", Decimal("290000.00"), Decimal("0.00")),
    ("Selçuklu Nalçacı Şube", "Konya / Selçuklu", Decimal("450000.00"), Decimal("0.00")),
    ("Meram Yeni Yol Bayi", "Konya / Meram", Decimal("220000.00"), Decimal("0.00")),
    ("Melikgazi Sivas Cad. Şube", "Kayseri / Melikgazi", Decimal("380000.00"), Decimal("0.00")),
    ("Kocasinan Meydan Bayi", "Kayseri / Kocasinan", Decimal("210000.00"), Decimal("0.00")),
    ("İzmit Yürüyüş Yolu Şube", "Kocaeli / İzmit", Decimal("520000.00"), Decimal("0.00")),
    ("Gebze Organize Sanayi Bayi", "Kocaeli / Gebze", Decimal("680000.00"), Decimal("0.00")),
]


async def seed() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        existing = await db.execute(select(Company).where(Company.company_code == "MEGA"))
        if existing.scalar_one_or_none():
            print("Seed already exists (MEGA). Skipping.")
            return

        company = Company(
            company_code="MEGA",
            name="MegaGross Perakende A.Ş.",
            tax_number="1234567890",
            status=CompanyStatus.ACTIVE,
        )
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

        dealer_rows: list[Dealer] = []
        wallet_rows: list[Wallet] = []

        # Create 50 realistic dealers
        for i in range(1, 51):
            if i <= len(REALISTIC_DEALERS):
                name, region, bal, reserved = REALISTIC_DEALERS[i - 1]
            else:
                name = f"Bayi {i:02d} Bölge Dağıtım"
                region = f"Bölge {((i - 1) % 7) + 1}"

            # Every status represented: Bayi 25 & 40 are FROZEN, others ACTIVE
            status = DealerStatus.FROZEN if i in (25, 40) else DealerStatus.ACTIVE

            dealer = Dealer(
                company_id=company.id,
                dealer_code=f"BAYI-{i:03d}",
                name=name,
                region=region,
                status=status,
            )
            db.add(dealer)
            dealer_rows.append(dealer)

        await db.flush()

        # Create Wallets for each dealer
        for idx, dealer in enumerate(dealer_rows):
            if idx < len(REALISTIC_DEALERS):
                bal = REALISTIC_DEALERS[idx][2]
                res = REALISTIC_DEALERS[idx][3]
            else:
                bal = Decimal(f"{(idx * 15400) + 12000}.00")
                res = Decimal("0.00")

            wallet = Wallet(
                company_id=company.id,
                dealer_id=dealer.id,
                balance=bal,
                reserved_balance=res,
                currency="TRY",
                status=WalletStatus.ACTIVE,
            )
            db.add(wallet)
            wallet_rows.append(wallet)

        await db.flush()

        # Users requested by user:
        # Fatih Korkmaz, Emre İleri, Ömer Faruk Karageriş, Yusuf Dünya, Yusuf Aykut, Mehmet Ünal
        users_to_create = [
            # 1. Fatih Korkmaz - SUPER_ADMIN
            User(
                company_id=company.id,
                email="fatih.korkmaz@megagross.com",
                password_hash=hash_password("Admin123!"),
                role=UserRole.SUPER_ADMIN,
            ),
            # 2. Emre İleri - RISK_ADMIN
            User(
                company_id=company.id,
                email="emre.ileri@megagross.com",
                password_hash=hash_password("Risk123!"),
                role=UserRole.RISK_ADMIN,
            ),
            # 3. Ömer Faruk Karageriş - AUDITOR
            User(
                company_id=company.id,
                email="omer.karageris@megagross.com",
                password_hash=hash_password("Audit123!"),
                role=UserRole.AUDITOR,
            ),
            # 4. Yusuf Dünya - DEALER_MANAGER (Kadıköy Şube)
            User(
                company_id=company.id,
                dealer_id=dealer_rows[0].id,
                email="yusuf.dunya@megagross.com",
                password_hash=hash_password("Bayi123!"),
                role=UserRole.DEALER_MANAGER,
            ),
            # 5. Yusuf Aykut - DEALER_OPERATOR (Beşiktaş Şube)
            User(
                company_id=company.id,
                dealer_id=dealer_rows[1].id,
                email="yusuf.aykut@megagross.com",
                password_hash=hash_password("Bayi123!"),
                role=UserRole.DEALER_OPERATOR,
            ),
            # 6. Mehmet Ünal - DEALER_OPERATOR (Normal Kullanıcı / Şişli Bomonti)
            User(
                company_id=company.id,
                dealer_id=dealer_rows[2].id,
                email="mehmet.unal@megagross.com",
                password_hash=hash_password("Bayi123!"),
                role=UserRole.DEALER_OPERATOR,
            ),
            # Compatibility users for existing scripts
            User(
                company_id=company.id,
                email="admin@megagross.com",
                password_hash=hash_password("Admin123!"),
                role=UserRole.HQ_ADMIN,
            ),
            User(
                company_id=company.id,
                email="risk@megagross.com",
                password_hash=hash_password("Risk123!"),
                role=UserRole.RISK_ADMIN,
            ),
            User(
                company_id=company.id,
                email="auditor@megagross.com",
                password_hash=hash_password("Audit123!"),
                role=UserRole.AUDITOR,
            ),
            User(
                company_id=company.id,
                dealer_id=dealer_rows[0].id,
                email="bayi1@megagross.com",
                password_hash=hash_password("Bayi123!"),
                role=UserRole.DEALER_MANAGER,
            ),
        ]
        db.add_all(users_to_create)
        await db.flush()

        primary_admin = users_to_create[0]  # Fatih Korkmaz

        # Whitelist: Both ACTIVE and INACTIVE accounts
        for i, src in enumerate(dealer_rows[:12]):
            for j, dst in enumerate(dealer_rows[:12]):
                if i == j:
                    continue
                # Mark every 5th as inactive to represent inactive whitelist status
                is_active = not ((i + j) % 5 == 0)
                db.add(
                    WhitelistedAccount(
                        company_id=company.id,
                        dealer_id=src.id,
                        target_wallet_id=wallet_rows[j].id,
                        alias_name=f"{dst.name} Hesabı",
                        approved_by_user_id=primary_admin.id,
                        is_active=is_active,
                    )
                )

        await db.flush()

        # Initial ledger entries matching balances so reconciliation starts at %0 delta
        for w in wallet_rows:
            db.add(
                LedgerEntry(
                    company_id=company.id,
                    wallet_id=w.id,
                    transfer_id=None,
                    direction=LedgerDirection.CREDIT,
                    amount=w.balance + w.reserved_balance,
                    balance_before=Decimal("0.00"),
                    balance_after=w.balance + w.reserved_balance,
                )
            )

        # Sample Transfers covering EVERY status:
        # 1. SUCCESS (B2B Transfer & Topup)
        # 2. PENDING_APPROVAL (Maker-Checker threshold)
        # 3. RISK_REJECTED (Velocity or limit breach)
        # 4. REJECTED (Rejected by checker)
        # 5. FAILED (Insufficient balance / error)
        # 6. REVERSAL (Reversal transaction)
        # 7. BATCH_TOPUP (Batch distribution)
        transfers_sample = [
            # SUCCESS Topup
            Transfer(
                company_id=company.id,
                idempotency_key=uuid.uuid4(),
                type=TransferType.TOPUP,
                sender_wallet_id=None,
                receiver_wallet_id=wallet_rows[0].id,
                amount=Decimal("500000.00"),
                status=TransferStatus.SUCCESS,
                initiated_by=primary_admin.id,
            ),
            # SUCCESS B2B Transfer
            Transfer(
                company_id=company.id,
                idempotency_key=uuid.uuid4(),
                type=TransferType.B2B_TRANSFER,
                sender_wallet_id=wallet_rows[0].id,
                receiver_wallet_id=wallet_rows[1].id,
                amount=Decimal("125000.00"),
                status=TransferStatus.SUCCESS,
                initiated_by=primary_admin.id,
                approved_by=primary_admin.id,
            ),
            # PENDING_APPROVAL (Maker-Checker queue)
            Transfer(
                company_id=company.id,
                idempotency_key=uuid.uuid4(),
                type=TransferType.B2B_TRANSFER,
                sender_wallet_id=wallet_rows[0].id,
                receiver_wallet_id=wallet_rows[2].id,
                amount=Decimal("75000.00"),
                status=TransferStatus.PENDING_APPROVAL,
                rejection_reason="50.000 TL üzeri işlem - Maker-checker onayı bekleniyor",
                initiated_by=primary_admin.id,
            ),
            # PENDING_APPROVAL (Second item)
            Transfer(
                company_id=company.id,
                idempotency_key=uuid.uuid4(),
                type=TransferType.B2B_TRANSFER,
                sender_wallet_id=wallet_rows[1].id,
                receiver_wallet_id=wallet_rows[3].id,
                amount=Decimal("120000.00"),
                status=TransferStatus.PENDING_APPROVAL,
                rejection_reason="50.000 TL üzeri işlem - Maker-checker onayı bekleniyor",
                initiated_by=primary_admin.id,
            ),
            # RISK_REJECTED (Single limit breach)
            Transfer(
                company_id=company.id,
                idempotency_key=uuid.uuid4(),
                type=TransferType.B2B_TRANSFER,
                sender_wallet_id=wallet_rows[4].id,
                receiver_wallet_id=wallet_rows[5].id,
                amount=Decimal("350000.00"),
                status=TransferStatus.RISK_REJECTED,
                rejection_reason="Tek işlem tavanı aşıldı (100.000 TL limiti)",
                initiated_by=primary_admin.id,
            ),
            # REJECTED (Explicit rejection by Checker)
            Transfer(
                company_id=company.id,
                idempotency_key=uuid.uuid4(),
                type=TransferType.B2B_TRANSFER,
                sender_wallet_id=wallet_rows[2].id,
                receiver_wallet_id=wallet_rows[4].id,
                amount=Decimal("65000.00"),
                status=TransferStatus.REJECTED,
                rejection_reason="Onay masası ret gerekçesi: Fatura numarası mutabık değil",
                initiated_by=primary_admin.id,
                approved_by=users_to_create[1].id,  # Emre İleri
            ),
            # FAILED (Insufficient balance)
            Transfer(
                company_id=company.id,
                idempotency_key=uuid.uuid4(),
                type=TransferType.B2B_TRANSFER,
                sender_wallet_id=wallet_rows[6].id,
                receiver_wallet_id=wallet_rows[7].id,
                amount=Decimal("9999999.00"),
                status=TransferStatus.FAILED,
                rejection_reason="Yetersiz bakiye (Insufficient funds)",
                initiated_by=primary_admin.id,
            ),
            # REVERSAL (Neutralizing reversal)
            Transfer(
                company_id=company.id,
                idempotency_key=uuid.uuid4(),
                type=TransferType.REVERSAL,
                sender_wallet_id=wallet_rows[1].id,
                receiver_wallet_id=wallet_rows[0].id,
                amount=Decimal("25000.00"),
                status=TransferStatus.SUCCESS,
                rejection_reason="Hatalı bakiye transferi düzeltme kaydı (Reversal)",
                initiated_by=primary_admin.id,
                approved_by=primary_admin.id,
            ),
            # BATCH_TOPUP (Batch distribution)
            Transfer(
                company_id=company.id,
                idempotency_key=uuid.uuid4(),
                type=TransferType.BATCH_TOPUP,
                sender_wallet_id=None,
                receiver_wallet_id=wallet_rows[0].id,
                amount=Decimal("250000.00"),
                status=TransferStatus.SUCCESS,
                initiated_by=primary_admin.id,
            ),
        ]
        db.add_all(transfers_sample)

        # Sample Audit Logs with cryptographic SHA-256 chain
        prev = "0000000000000000000000000000000000000000000000000000000000000000"
        actions = [
            ("TENANT_CREATED", "company", str(company.id), {"company_code": "MEGA"}),
            ("USER_REGISTERED", "user", str(primary_admin.id), {"name": "Fatih Korkmaz", "role": "SUPER_ADMIN"}),
            ("USER_REGISTERED", "user", str(users_to_create[1].id), {"name": "Emre İleri", "role": "RISK_ADMIN"}),
            ("USER_REGISTERED", "user", str(users_to_create[2].id), {"name": "Ömer Faruk Karageriş", "role": "AUDITOR"}),
            ("USER_REGISTERED", "user", str(users_to_create[3].id), {"name": "Yusuf Dünya", "role": "DEALER_MANAGER"}),
            ("USER_REGISTERED", "user", str(users_to_create[4].id), {"name": "Yusuf Aykut", "role": "DEALER_OPERATOR"}),
            ("USER_REGISTERED", "user", str(users_to_create[5].id), {"name": "Mehmet Ünal", "role": "DEALER_OPERATOR"}),
            ("USER_LOGIN_SUCCESS", "user", str(primary_admin.id), {"email": primary_admin.email, "role": "SUPER_ADMIN"}),
            ("DEALERS_INITIALIZED", "dealers", "50", {"count": 50, "frozen": [25, 40]}),
            ("RISK_RULES_APPLIED", "risk_rules", "1", {"velocity": "10m/5tx", "maker_checker": "50000"}),
            ("TOPUP_COMPLETED", "transfer", "1", {"amount": "500000.00", "wallet_id": 1}),
            ("TRANSFER_EXECUTED", "transfer", "2", {"amount": "125000.00", "status": "SUCCESS"}),
            ("TRANSFER_PENDING_APPROVAL", "transfer", "3", {"amount": "75000.00", "maker": primary_admin.id}),
            ("TRANSFER_REJECTED", "transfer", "6", {"amount": "65000.00", "reason": "Fatura numarası mutabık değil"}),
            ("RISK_VIOLATION_TRIGGERED", "transfer", "5", {"reason": "Tek işlem tavanı aşıldı"}),
            ("REVERSAL_EXECUTED", "transfer", "8", {"amount": "25000.00"}),
            ("RECONCILIATION_RUN", "reconcile", "MEGA", {"status": "RECONCILED_OK", "delta": "0.00"}),
        ]

        for action, etype, eid, payload in actions:
            raw = f"{prev}:{action}:{etype}:{eid}:{payload}"
            cur_hash = hashlib.sha256(raw.encode()).hexdigest()
            db.add(
                AuditLog(
                    company_id=company.id,
                    actor_user_id=primary_admin.id,
                    action_type=action,
                    entity_type=etype,
                    entity_id=eid,
                    ip_address="127.0.0.1",
                    payload_json=payload,
                    prev_hash=prev,
                    record_hash=cur_hash,
                )
            )
            prev = cur_hash

        await db.commit()
        print("Seed completed: Company MEGA, team members (Fatih Korkmaz, Emre İleri, Ömer Faruk Karageriş, Yusuf Dünya, Yusuf Aykut, Mehmet Ünal), 50 dealers with all statuses, and rich transactions.")


if __name__ == "__main__":
    asyncio.run(seed())

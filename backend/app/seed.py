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

# Sabit 16 karakterli güçlü şirket özel parolası (MEGA)
MEGA_COMPANY_PASSCODE = "PgM3g@9#K2x!7QvR"

TURKEY_CITY_COORDS: dict[str, tuple[float, float]] = {
    "İstanbul": (41.0082, 28.9784),
    "Ankara": (39.9334, 32.8597),
    "İzmir": (38.4237, 27.1428),
    "Bursa": (40.1885, 29.0610),
    "Antalya": (36.8969, 30.7133),
    "Adana": (37.0000, 35.3213),
    "Gaziantep": (37.0662, 37.3833),
    "Konya": (37.8746, 32.4932),
    "Kayseri": (38.7312, 35.4787),
    "Eskişehir": (39.7767, 30.5206),
    "Samsun": (41.2867, 36.3300),
    "Trabzon": (41.0027, 39.7168),
    "Erzurum": (39.9055, 41.2658),
    "Diyarbakır": (37.9144, 40.2306),
    "Van": (38.4891, 43.4089),
    "Mersin": (36.8121, 34.6415),
    "Denizli": (37.7765, 29.0864),
    "Muğla": (37.2153, 28.3636),
    "Kocaeli": (40.8533, 29.8815),
    "Sakarya": (40.7569, 30.3781),
    "Tekirdağ": (40.9833, 27.5167),
    "Balıkesir": (39.6484, 27.8826),
    "Manisa": (38.6191, 27.4289),
    "Aydın": (37.8560, 27.8416),
    "Hatay": (36.4018, 36.3498),
    "Şanlıurfa": (37.1591, 38.7969),
    "Malatya": (38.3552, 38.3095),
    "Sivas": (39.7477, 37.0179),
    "Ordu": (40.9839, 37.8764),
    "Rize": (41.0201, 40.5234),
    "Kahramanmaraş": (37.5858, 36.9371),
    "Afyonkarahisar": (38.7507, 30.5567),
    "Çanakkale": (40.1553, 26.4142),
    "Edirne": (41.6818, 26.5623),
    "Isparta": (37.7648, 30.5566),
    "Elazığ": (38.6810, 39.2264),
    "Mardin": (37.3212, 40.7245),
    "Zonguldak": (41.4564, 31.7987),
    "Bolu": (40.7350, 31.6061),
    "Kütahya": (39.4167, 29.9833),
}

FALLBACK_SPREAD_CITIES = list(TURKEY_CITY_COORDS.keys())


def resolve_dealer_geo(region: str | None, index: int) -> tuple[str, float, float, bool]:
    raw_city = (region or "").split("/")[0].strip()
    city = raw_city if raw_city in TURKEY_CITY_COORDS else FALLBACK_SPREAD_CITIES[(index - 1) % len(FALLBACK_SPREAD_CITIES)]
    base_lat, base_lng = TURKEY_CITY_COORDS[city]
    # Small deterministic jitter so multiple branches in the same metro don't overlap on the map
    angle = ((index * 137) % 360) * 0.0174533
    radius = 0.0 if index == 1 else (0.04 + (index % 4) * 0.025)
    lat = round(base_lat + radius * (0.6 if index % 2 == 0 else -0.6) * (0.5 + (angle % 1.0) * 0.5), 4)
    lng = round(base_lng + radius * (0.8 if index % 3 == 0 else -0.8) * (0.5 + ((angle * 1.3) % 1.0) * 0.5), 4)
    return city, lat, lng, (index == 1)


REALISTIC_DEALERS = [
    ("Kadıköy Merkez Mağaza", "İstanbul / Kadıköy", Decimal("1485000.00"), Decimal("75000.00")),
    ("Beşiktaş Çarşı Şubesi", "İstanbul / Beşiktaş", Decimal("912400.00"), Decimal("120000.00")),
    ("Şişli Bomonti Dağıtım", "İstanbul / Şişli", Decimal("648750.00"), Decimal("0.00")),
    ("Bakırköy İncirli Mağaza", "İstanbul / Bakırköy", Decimal("534250.00"), Decimal("0.00")),
    ("Üsküdar Altunizade Şube", "İstanbul / Üsküdar", Decimal("468900.00"), Decimal("0.00")),
    ("Çankaya Tunalı Merkez", "Ankara / Çankaya", Decimal("1295000.00"), Decimal("64500.00")),
    ("Kızılay Atatürk Bulvarı", "Ankara / Altındağ", Decimal("742600.00"), Decimal("0.00")),
    ("Yenimahalle Batıkent Şube", "Ankara / Yenimahalle", Decimal("396400.00"), Decimal("0.00")),
    ("Karşıyaka Çarşı Merkez", "İzmir / Karşıyaka", Decimal("964200.00"), Decimal("88000.00")),
    ("Alsancak Kordon Mağaza", "İzmir / Konak", Decimal("823500.00"), Decimal("0.00")),
    ("Bornova Küçükpark Şube", "İzmir / Bornova", Decimal("498300.00"), Decimal("0.00")),
    ("Nilüfer Odunluk Gross", "Bursa / Nilüfer", Decimal("684500.00"), Decimal("0.00")),
    ("Osmangazi Heykel Şube", "Bursa / Osmangazi", Decimal("358200.00"), Decimal("0.00")),
    ("Konyaaltı Akdeniz Mağaza", "Antalya / Konyaaltı", Decimal("574800.00"), Decimal("0.00")),
    ("Muratpaşa Lara Şube", "Antalya / Muratpaşa", Decimal("489600.00"), Decimal("0.00")),
    ("Seyhan Barajyolu Merkez", "Adana / Seyhan", Decimal("436900.00"), Decimal("0.00")),
    ("Çukurova Turgut Özal Şube", "Adana / Çukurova", Decimal("328400.00"), Decimal("0.00")),
    ("Şehitkamil Organize Gross", "Gaziantep / Şehitkamil", Decimal("612500.00"), Decimal("0.00")),
    ("Şahinbey Çarşı Şube", "Gaziantep / Şahinbey", Decimal("304700.00"), Decimal("0.00")),
    ("Selçuklu Nalçacı Mağaza", "Konya / Selçuklu", Decimal("462800.00"), Decimal("0.00")),
    ("Meram Yeni Yol Şube", "Konya / Meram", Decimal("248500.00"), Decimal("0.00")),
    ("Melikgazi Sivas Cad. Şube", "Kayseri / Melikgazi", Decimal("394200.00"), Decimal("0.00")),
    ("Kocasinan Meydan Mağaza", "Kayseri / Kocasinan", Decimal("236900.00"), Decimal("0.00")),
    ("İzmit Yürüyüş Yolu Şube", "Kocaeli / İzmit", Decimal("538400.00"), Decimal("0.00")),
    ("Gebze Organize Sanayi Bayi", "Kocaeli / Gebze", Decimal("692000.00"), Decimal("0.00")),
    ("Tepebaşı Espark Mağaza", "Eskişehir / Tepebaşı", Decimal("418750.00"), Decimal("0.00")),
    ("Odunpazarı Hamamyolu Şube", "Eskişehir / Odunpazarı", Decimal("276300.00"), Decimal("0.00")),
    ("Atakum Sahil Gross", "Samsun / Atakum", Decimal("512400.00"), Decimal("0.00")),
    ("İlkadım Çiftlik Cad. Şube", "Samsun / İlkadım", Decimal("319800.00"), Decimal("0.00")),
    ("Ortahisar Meydan Mağaza", "Trabzon / Ortahisar", Decimal("447600.00"), Decimal("0.00")),
    ("Akçaabat Sahil Şubesi", "Trabzon / Akçaabat", Decimal("218900.00"), Decimal("0.00")),
    ("Yenişehir Pozcu Gross", "Mersin / Yenişehir", Decimal("548200.00"), Decimal("0.00")),
    ("Mezitli Viranşehir Şube", "Mersin / Mezitli", Decimal("294500.00"), Decimal("0.00")),
    ("Pamukkale Çamlık Mağaza", "Denizli / Pamukkale", Decimal("476800.00"), Decimal("0.00")),
    ("Merkezefendi Sümer Şube", "Denizli / Merkezefendi", Decimal("342100.00"), Decimal("0.00")),
    ("Adapazarı Çark Cad. Şube", "Sakarya / Adapazarı", Decimal("405900.00"), Decimal("0.00")),
    ("Serdivan Mavi Durak Gross", "Sakarya / Serdivan", Decimal("368400.00"), Decimal("0.00")),
    ("Bodrum Konacık Dağıtım", "Muğla / Bodrum", Decimal("624500.00"), Decimal("0.00")),
    ("Fethiye Merkez Mağaza", "Muğla / Fethiye", Decimal("312700.00"), Decimal("0.00")),
    ("Çorlu Orion Bölge Şube", "Tekirdağ / Çorlu", Decimal("529400.00"), Decimal("0.00")),
    ("Süleymanpaşa Sahil Bayi", "Tekirdağ / Süleymanpaşa", Decimal("264800.00"), Decimal("0.00")),
    ("Efeler Adnan Menderes Şube", "Aydın / Efeler", Decimal("338600.00"), Decimal("0.00")),
    ("Kuşadası Marina Gross", "Aydın / Kuşadası", Decimal("289400.00"), Decimal("0.00")),
    ("Altıeylül Milli Kuvvetler", "Balıkesir / Altıeylül", Decimal("374200.00"), Decimal("0.00")),
    ("Bandırma İskele Mağaza", "Balıkesir / Bandırma", Decimal("296500.00"), Decimal("0.00")),
    ("Yunusemre Organize Bayi", "Manisa / Yunusemre", Decimal("452300.00"), Decimal("0.00")),
    ("İskenderun Primemall Şube", "Hatay / İskenderun", Decimal("384900.00"), Decimal("0.00")),
    ("Battalgazi İnönü Cad. Bayi", "Malatya / Battalgazi", Decimal("258400.00"), Decimal("0.00")),
    ("Kayapınar Diclekent Gross", "Diyarbakır / Kayapınar", Decimal("492600.00"), Decimal("0.00")),
    ("Dadaş Emre Şubesi", "Erzurum / Yakutiye", Decimal("234800.00"), Decimal("0.00")),
]

FROZEN_DEALER_INDICES = {25, 38, 46}


async def seed() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        existing = await db.execute(select(Company).where(Company.company_code == "MEGA"))
        existing_company = existing.scalar_one_or_none()
        if existing_company:
            if not existing_company.access_key_hash:
                existing_company.access_key_hash = hash_password(MEGA_COMPANY_PASSCODE)
            # Complete partial/older installations without overwriting existing dealer data.
            dealers_result = await db.execute(select(Dealer).where(Dealer.company_id == existing_company.id))
            dealers_by_code = {dealer.dealer_code: dealer for dealer in dealers_result.scalars().all()}
            added_dealers = 0
            updated_demo_labels = 0
            for i in range(1, 51):
                code = f"BAYI-{i:03d}"
                real_name, real_region, _, _ = REALISTIC_DEALERS[i - 1]
                city, lat, lng, is_hq = resolve_dealer_geo(real_region, i)
                if code in dealers_by_code:
                    dealer = dealers_by_code[code]
                    is_generic = dealer.name.startswith("Bayi ") or (dealer.region or "").startswith("Bölge ")
                    if is_generic or dealer.name != real_name:
                        dealer.name = real_name
                        dealer.region = real_region
                        updated_demo_labels += 1
                    dealer.city = city
                    dealer.latitude = lat
                    dealer.longitude = lng
                    dealer.is_headquarters = is_hq
                    if i in FROZEN_DEALER_INDICES:
                        dealer.status = DealerStatus.FROZEN
                    continue
                dealer = Dealer(
                    company_id=existing_company.id,
                    dealer_code=code,
                    name=real_name,
                    region=real_region,
                    city=city,
                    latitude=lat,
                    longitude=lng,
                    is_headquarters=is_hq,
                    status=DealerStatus.FROZEN if i in FROZEN_DEALER_INDICES else DealerStatus.ACTIVE,
                )
                db.add(dealer)
                dealers_by_code[code] = dealer
                added_dealers += 1
            await db.flush()

            wallets_result = await db.execute(select(Wallet).where(Wallet.company_id == existing_company.id))
            wallets_by_dealer = {wallet.dealer_id: wallet for wallet in wallets_result.scalars().all() if wallet.dealer_id is not None}
            added_wallets: list[Wallet] = []
            upgraded_wallet_deltas: list[tuple[Wallet, Decimal, Decimal]] = []
            for i in range(1, 51):
                dealer = dealers_by_code[f"BAYI-{i:03d}"]
                _, _, balance, reserved = REALISTIC_DEALERS[i - 1]
                if dealer.id in wallets_by_dealer:
                    wallet = wallets_by_dealer[dealer.id]
                    if dealer.status == DealerStatus.FROZEN:
                        wallet.status = WalletStatus.FROZEN
                    # Upgrade old uniform 10,000.00 seed wallets to realistic balances while keeping ledger reconciled
                    if wallet.balance == Decimal("10000.00") and wallet.reserved_balance == Decimal("0.00"):
                        old_total = wallet.balance + wallet.reserved_balance
                        new_total = balance + reserved
                        wallet.balance = balance
                        wallet.reserved_balance = reserved
                        if new_total > old_total:
                            upgraded_wallet_deltas.append((wallet, old_total, new_total - old_total))
                    continue
                wallet = Wallet(
                    company_id=existing_company.id,
                    dealer_id=dealer.id,
                    balance=balance,
                    reserved_balance=reserved,
                    currency="TRY",
                    status=WalletStatus.FROZEN if dealer.status == DealerStatus.FROZEN else WalletStatus.ACTIVE,
                )
                db.add(wallet)
                added_wallets.append(wallet)
                wallets_by_dealer[dealer.id] = wallet
            await db.flush()

            for wallet, old_total, delta in upgraded_wallet_deltas:
                db.add(LedgerEntry(
                    company_id=existing_company.id,
                    wallet_id=wallet.id,
                    transfer_id=None,
                    direction=LedgerDirection.CREDIT,
                    amount=delta,
                    balance_before=old_total,
                    balance_after=old_total + delta,
                ))

            risk_rule = await db.execute(
                select(RiskRule).where(RiskRule.company_id == existing_company.id, RiskRule.dealer_id.is_(None))
            )
            if risk_rule.scalar_one_or_none() is None:
                db.add(RiskRule(
                    company_id=existing_company.id,
                    dealer_id=None,
                    max_single_amount=Decimal("100000.00"),
                    max_daily_amount=Decimal("250000.00"),
                    maker_checker_threshold=Decimal("50000.00"),
                    velocity_window_minutes=10,
                    velocity_max_tx_count=5,
                    auto_freeze_violation_limit=3,
                ))

            # Establish an opening ledger entry for newly created demo wallets only.
            for wallet in added_wallets:
                amount = wallet.balance + wallet.reserved_balance
                db.add(LedgerEntry(
                    company_id=existing_company.id,
                    wallet_id=wallet.id,
                    transfer_id=None,
                    direction=LedgerDirection.CREDIT,
                    amount=amount,
                    balance_before=Decimal("0.00"),
                    balance_after=amount,
                ))

            # Keep demo transfer permissions usable while avoiding duplicate pairs.
            whitelist_result = await db.execute(
                select(WhitelistedAccount.dealer_id, WhitelistedAccount.target_wallet_id).where(
                    WhitelistedAccount.company_id == existing_company.id
                )
            )
            existing_pairs = set(whitelist_result.all())
            for i in range(1, 13):
                source = dealers_by_code[f"BAYI-{i:03d}"]
                for j in range(1, 13):
                    if i == j:
                        continue
                    target_dealer = dealers_by_code[f"BAYI-{j:03d}"]
                    target_wallet = wallets_by_dealer.get(target_dealer.id)
                    if target_wallet is None:
                        target_wallet_result = await db.execute(select(Wallet).where(Wallet.dealer_id == target_dealer.id))
                        target_wallet = target_wallet_result.scalar_one_or_none()
                    if target_wallet is None or (source.id, target_wallet.id) in existing_pairs:
                        continue
                    db.add(WhitelistedAccount(
                        company_id=existing_company.id,
                        dealer_id=source.id,
                        target_wallet_id=target_wallet.id,
                        alias_name=f"{target_dealer.name} Hesabı",
                        is_active=not ((i + j) % 5 == 0),
                    ))
                    existing_pairs.add((source.id, target_wallet.id))

            # Add named demo accounts to installations seeded by older versions.
            demo_users = [
                ("fatih.korkmaz@megagross.com", "Admin123!", UserRole.SUPER_ADMIN, None),
                ("emre.ileri@megagross.com", "Risk123!", UserRole.RISK_ADMIN, None),
                ("omer.karageris@megagross.com", "Audit123!", UserRole.AUDITOR, None),
                ("yusuf.dunya@megagross.com", "Bayi123!", UserRole.DEALER_MANAGER, "BAYI-001"),
                ("yusuf.aykut@megagross.com", "Bayi123!", UserRole.DEALER_OPERATOR, "BAYI-002"),
                ("mehmet.unal@megagross.com", "Bayi123!", UserRole.DEALER_OPERATOR, "BAYI-003"),
            ]
            users_result = await db.execute(select(User).where(User.company_id == existing_company.id))
            existing_emails = {user.email.lower() for user in users_result.scalars().all()}
            added = 0
            for email, password, role, dealer_code in demo_users:
                if email.lower() in existing_emails:
                    continue
                dealer = dealers_by_code.get(dealer_code) if dealer_code else None
                if dealer_code and dealer is None:
                    continue
                db.add(User(
                    company_id=existing_company.id,
                    dealer_id=dealer.id if dealer else None,
                    email=email,
                    password_hash=hash_password(password),
                    role=role,
                ))
                added += 1
            await db.flush()

            # Ensure realistic pending approval transfers exist matching reserved balances
            pending_existing = await db.execute(
                select(Transfer).where(
                    Transfer.company_id == existing_company.id,
                    Transfer.status == TransferStatus.PENDING_APPROVAL,
                )
            )
            added_pending = 0
            if len(pending_existing.scalars().all()) == 0:
                users_by_email_res = await db.execute(select(User).where(User.company_id == existing_company.id))
                users_by_email = {u.email.lower(): u for u in users_by_email_res.scalars().all()}
                maker_1 = users_by_email.get("yusuf.dunya@megagross.com") or users_by_email.get("bayi1@megagross.com")
                maker_2 = users_by_email.get("yusuf.aykut@megagross.com") or maker_1
                pending_specs = [
                    ("BAYI-001", "BAYI-002", Decimal("75000.00"), maker_1),
                    ("BAYI-002", "BAYI-003", Decimal("120000.00"), maker_2),
                    ("BAYI-006", "BAYI-007", Decimal("64500.00"), maker_1),
                    ("BAYI-009", "BAYI-010", Decimal("88000.00"), maker_2),
                ]
                for src_code, dst_code, amt, maker in pending_specs:
                    src_d = dealers_by_code.get(src_code)
                    dst_d = dealers_by_code.get(dst_code)
                    if not src_d or not dst_d or not maker:
                        continue
                    src_w = wallets_by_dealer.get(src_d.id)
                    dst_w = wallets_by_dealer.get(dst_d.id)
                    if not src_w or not dst_w or src_w.reserved_balance < amt:
                        continue
                    db.add(Transfer(
                        company_id=existing_company.id,
                        idempotency_key=uuid.uuid4(),
                        type=TransferType.B2B_TRANSFER,
                        sender_wallet_id=src_w.id,
                        receiver_wallet_id=dst_w.id,
                        amount=amt,
                        status=TransferStatus.PENDING_APPROVAL,
                        initiated_by=maker.id,
                    ))
                    added_pending += 1

            await db.commit()
            print(f"Seed completed (MEGA). Added {added_dealers} dealers, {len(added_wallets)} wallets, {added} demo users, {added_pending} pending approvals; refreshed {updated_demo_labels} generic demo labels.")
            return

        company = Company(
            company_code="MEGA",
            name="MegaGross Perakende A.Ş.",
            tax_number="1234567890",
            access_key_hash=hash_password(MEGA_COMPANY_PASSCODE),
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
            name, region, _, _ = REALISTIC_DEALERS[i - 1]
            city, lat, lng, is_hq = resolve_dealer_geo(region, i)
            status = DealerStatus.FROZEN if i in FROZEN_DEALER_INDICES else DealerStatus.ACTIVE

            dealer = Dealer(
                company_id=company.id,
                dealer_code=f"BAYI-{i:03d}",
                name=name,
                region=region,
                city=city,
                latitude=lat,
                longitude=lng,
                is_headquarters=is_hq,
                status=status,
            )
            db.add(dealer)
            dealer_rows.append(dealer)

        await db.flush()

        # Create Wallets for each dealer
        for idx, dealer in enumerate(dealer_rows):
            bal = REALISTIC_DEALERS[idx][2]
            res = REALISTIC_DEALERS[idx][3]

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

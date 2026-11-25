# PayGuard — Uçtan Uca Master Yapılacaklar Listesi ve Uygulama Geliştirme Yol Haritası (Master TODO)

> **Proje Adı:** **PayGuard — Çok Kiracılı (Multi-Tenant) B2B Bayi Cüzdanı ve Merkezi Ödeme Yönetim Sistemi**  
> **Ders:** YAZ401 Yazılım Kalite Standartları (2026–2027 Güz)  
> **Ekip Koordinatörü:** Fatih Korkmaz  
> **Doküman Niteliği:** Bu dosya; projenin veritabanı, backend, frontend, güvenlik, test, kalite kapıları, demo ve akademik teslim süreçleri dahil **A'dan Z'ye yapılması gereken tüm teknik ve idari işleri** eksiksiz ve kontrol edilebilir maddeler halinde bir araya getiren **nihai yapılacaklar kılavuzudur**.

---

## 📋 İÇİNDEKİLER TABLOSU
1. [Mevcut Durum Özeti (Neredeyiz?)](#1-mevcut-durum-özeti-neredeyiz)
2. [AŞAMA 1: Veritabanı ve Veri Katmanı Yapılacakları](#aşama-1-veritabanı-ve-veri-katmanı-yapılacakları)
3. [AŞAMA 2: Backend API ve İş Mantığı Katmanı Yapılacakları](#aşama-2-backend-api-ve-iş-mantığı-katmanı-yapılacakları)
4. [AŞAMA 3: Kural Motoru, Güvenlik ve Mutabakat Katmanı](#aşama-3-kural-motoru-güvenlik-ve-mutabakat-katmanı)
5. [AŞAMA 4: Frontend (React + TypeScript) Arayüz Katmanı Yapılacakları](#aşama-4-frontend-react--typescript-arayüz-katmanı-yapılacakları)
6. [AŞAMA 5: Test, Kalite Güvencesi ve Doğrulama Yapılacakları](#aşama-5-test-kalite-güvencesi-ve-doğrulama-yapılacakları)
7. [AŞAMA 6: DevOps, Konteynerizasyon ve CI/CD Kalite Kapıları](#aşama-6-devops-konteynerizasyon-ve-cicd-kalite-kapıları)
8. [AŞAMA 7: Canlı Demo ve Sunum Hazırlıkları (Faz 3 & Faz 5)](#aşama-7-canlı-demo-ve-sunum-hazırlıkları-faz-3--faz-5)
9. [AŞAMA 8: Akademik Teslimat, Raporlama ve DIR Beyanları](#aşama-8-akademik-teslimat-raporlama-ve-dir-beyanları)
10. [Ekip Görev Takip ve Sahiplik Çizelgesi](#ekip-görev-takip-ve-sahiplik-çizelgesi)

---

## 1. Mevcut Durum Özeti (Neredeyiz?)

| Alan | Mevcut Durum | Yapılması Gereken Öncelikli Adım |
| :--- | :--- | :--- |
| **Dokümantasyon** | %100 Hazır (Faz 1-3, SRS, Use Case'ler, Kalite Kapıları, UI Matrisi tanımlı). | Kodlandıkça gerçek metriklerle güncel tutulması. |
| **Veritabanı** | Docker PostgreSQL servisi ayakta; tablolar ve migrasyonlar henüz yazılmadı. | Alembic migrasyonları ve 9 tablonun DDL/SQLAlchemy modellerinin yazılması. |
| **Backend API** | FastAPI iskeleti kurulu; `/api/v1/auth/login` mock veride çalışıyor. | PostgreSQL bağlantısı, DB modelleri, Tenant Middleware ve transfer servislerinin yazılması. |
| **Frontend** | Sıfır noktasında; dizin henüz oluşturulmadı. | Vite + React 18 + TS + Tailwind kurulumu ve P01-P12 ekranlarının kodlanması. |
| **Testler** | Test dosyaları henüz yazılmadı. | Concurrency, Idempotency, Velocity ve Multi-tenant PyTest suite'lerinin yazılması. |

---

## AŞAMA 1: Veritabanı ve Veri Katmanı Yapılacakları

- [ ] **1.1. Alembic Migrasyon Altyapısının Kurulması**
  - [ ] `api/alembic.ini` ve `api/alembic/` dizininin oluşturulması.
  - [ ] `env.py` içine SQLAlchemy asenkron/senkron `target_metadata` yapılandırmasının eklenmesi.
  - [ ] İlk veritabanı migrasyonunun (`001_initial_schema.py`) oluşturulması.

- [ ] **1.2. 9 Çekirdek Tablonun SQLAlchemy Modellerinin Yazılması (`api/app/models/`)**
  - [ ] **`companies` Modeli:** `id`, `name`, `tax_number`, `status (ACTIVE/SUSPENDED)`, `created_at`.
  - [ ] **`dealers` Modeli:** `id`, `company_id (FK)`, `dealer_code`, `name`, `region`, `status (ACTIVE/FROZEN)`, `created_at`.  
    *Kısıt:* `UNIQUE(company_id, dealer_code)`.
  - [ ] **`users` Modeli:** `id`, `company_id (FK)`, `dealer_id (FK, nullable)`, `email`, `password_hash`, `role (SUPER_ADMIN, HQ_ADMIN, RISK_ADMIN, AUDITOR, DEALER_MANAGER, DEALER_OPERATOR)`, `failed_login_count`, `locked_until`, `created_at`.
  - [ ] **`wallets` Modeli:** `id`, `company_id (FK)`, `dealer_id (FK)`, `balance (NUMERIC(18,2))`, `reserved_balance (NUMERIC(18,2))`, `currency (TRY)`, `status (ACTIVE/FROZEN)`, `updated_at`.  
    *Savunmacı Kısıt:* `CHECK (balance >= 0 AND reserved_balance >= 0)`.
  - [ ] **`whitelisted_accounts` Modeli:** `id`, `company_id (FK)`, `dealer_id (FK)`, `target_wallet_id (FK)`, `alias_name`, `approved_by_user_id (FK)`, `is_active (BOOLEAN)`, `created_at`.
  - [ ] **`transfers` Modeli:** `id`, `company_id (FK)`, `idempotency_key (UUID)`, `type (TOPUP, B2B_TRANSFER, BATCH_TOPUP, REVERSAL)`, `sender_wallet_id (FK)`, `receiver_wallet_id (FK)`, `amount (NUMERIC(18,2))`, `status (SUCCESS, PENDING_APPROVAL, RISK_REJECTED, REJECTED, FAILED)`, `rejection_reason`, `initiated_by (FK)`, `approved_by (FK, nullable)`, `created_at`.  
    *Kısıt:* `UNIQUE(company_id, idempotency_key)`, `CHECK (amount > 0)`.
  - [ ] **`ledger_entries` Modeli:** `id`, `company_id (FK)`, `wallet_id (FK)`, `transfer_id (FK)`, `direction (CREDIT / DEBIT)`, `amount (NUMERIC(18,2))`, `balance_before`, `balance_after`, `reference_reversal_id (FK, nullable)`, `created_at`.  
    *Kural:* Append-only; PostgreSQL trigger ile `UPDATE` ve `DELETE` engeli konulacak.
  - [ ] **`risk_rules` Modeli:** `id`, `company_id (FK)`, `dealer_id (FK, nullable)`, `max_single_amount`, `max_daily_amount`, `maker_checker_threshold`, `velocity_window_minutes (default 10)`, `velocity_max_tx_count (default 5)`, `auto_freeze_violation_limit (default 3)`, `updated_at`.
  - [ ] **`audit_logs` Modeli:** `id`, `company_id (FK)`, `actor_user_id (FK, nullable)`, `action_type`, `entity_type`, `entity_id`, `ip_address`, `payload_json`, `prev_hash`, `record_hash`, `created_at`.

- [ ] **1.3. Performans ve Güvenlik İndekslerinin Eklenmesi**
  - [ ] `transfers` tablosunda: `CREATE INDEX idx_transfers_velocity ON transfers (company_id, sender_wallet_id, status, created_at);`
  - [ ] `ledger_entries` tablosunda: `CREATE INDEX idx_ledger_wallet ON ledger_entries (company_id, wallet_id, created_at);`
  - [ ] `audit_logs` tablosunda: `CREATE INDEX idx_audit_company_date ON audit_logs (company_id, created_at);`

- [ ] **1.4. Veritabanı Seviyesi Tetikleyiciler (Triggers) ve Güvenlik Kısıtları**
  - [ ] `ledger_entries` ve `audit_logs` üzerinde `UPDATE` ve `DELETE` işlemlerini engelleyen PostgreSQL trigger fonksiyonunun yazılması.
  - [ ] Şema seviyesinde negatif bakiye engelleyen `CHECK (balance >= 0)` doğrulama testi.

- [ ] **1.5. Tohum Veri (Seed Data / Fixtures) Scripti**
  - [ ] Demo ve testler için 1 ana şirket (Örn: *MegaGross Perakende A.Ş.*).
  - [ ] Şirkete bağlı 50 bayi/mağaza kaydı (`Bayi 01` – `Bayi 50`).
  - [ ] Her role uygun test kullanıcıları (`admin@megagross.com`, `risk@megagross.com`, `auditor@megagross.com`, `bayi1@megagross.com`).
  - [ ] Her bayiye tanımlı başlangıç cüzdanları ve örnek *Whitelist* tanımları.

---

## AŞAMA 2: Backend API ve İş Mantığı Katmanı Yapılacakları

- [ ] **2.1. Çekirdek Altyapı ve Veritabanı Oturumu Yönetimi**
  - [ ] `api/app/database.py`: SQLAlchemy async engine (`asyncpg`) ve session factory (`async_sessionmaker`).
  - [ ] FastAPI `get_db` Dependency Injection yapısının kurulması.
  - [ ] Pydantic v2 BaseSettings ile ortam değişkenleri yönetimi (`config.py`).

- [ ] **2.2. Kimlik Doğrulama, RBAC ve Çok Kiracılı İzolasyon (Modül 1 - Fatih Korkmaz)**
  - [ ] Parola şifreleme ve doğrulama modülü (`passlib[bcrypt]` veya `argon2`).
  - [ ] Gerçek DB bağlantılı `POST /api/v1/auth/login` uç noktası.
  - [ ] JWT Payload standardizasyonu: `{user_id, company_id, dealer_id, role, exp}`.
  - [ ] `TenantIsolationMiddleware` veya DB Dependency: Gelen her istekte `company_id` bağlamının zorunlu kılınması; URL/gövdedeki ID ile token'daki `company_id` uyuşmazlığında anında `403 Forbidden` üretilmesi.
  - [ ] Rol bazlı yetkilendirme decorator / dependency (`@require_role(["HQ_ADMIN", "RISK_ADMIN"])`).
  - [ ] 5 hatalı girişte 15 dakika hesap kilitleme (`locked_until`) mekanizması.

- [ ] **2.3. Bayi ve Cüzdan Yönetimi Uç Noktaları (`/api/v1/dealers`, `/api/v1/wallets`)**
  - [ ] `GET /api/v1/dealers`: Şirkete bağlı bayilerin listesi ve cüzdan bakiyeleri.
  - [ ] `POST /api/v1/dealers`: Yeni bayi ve ilişkili cüzdanın tek transaction'da açılması (`UC-02`).
  - [ ] `PATCH /api/v1/dealers/{dealer_id}/status`: Bayiyi `ACTIVE` veya `FROZEN` durumuna alma.
  - [ ] `POST /api/v1/dealers/{dealer_id}/whitelist`: Bayiye izinli hedef cüzdan ekleme (`UC-03`).
  - [ ] `GET /api/v1/dealers/{dealer_id}/whitelist`: Bayinin transfer yapabileceği izinli hesap listesi.

- [ ] **2.4. Bakiye Yükleme ve Toplu Dağıtım Servisi (Modül 2)**
  - [ ] `IdempotencyMiddleware` veya Servis Seviyesi Kontrolü: `X-Idempotency-Key` başlığını okuma; daha önce tamamlanmışsa DB'ye ikinci kez yazmadan kayıtlı cevabı dönme (`UC-04`).
  - [ ] `POST /api/v1/wallets/{wallet_id}/topup`: Tekil bayi cüzdanına bakiye yükleme + `ledger_entries` tablosuna `CREDIT` yazma.
  - [ ] `POST /api/v1/wallets/batch-topup`: 50 bayiye tek seferde bütçe dağıtma; 1 hata dahi olsa tam atomik `ROLLBACK` sağlama (`UC-05`).
  - [ ] `POST /api/v1/transfers/{transfer_id}/reverse`: Hatalı bakiye yüklemesini silmeden, ters kayıt (`REVERSAL`) hareketiyle nötrleme (`UC-06`).

- [ ] **2.5. Eşzamanlılık Korumalı B2B Transfer Motoru (Modül 3)**
  - [ ] `POST /api/v1/transfers`: İzinli hesaplar arası transfer başlatma (`UC-07`).
  - [ ] **Deadlock Önleme:** Gönderici ve alıcı cüzdan ID'lerini `ORDER BY wallet_id ASC` (veya `min_id, max_id`) sırasıyla `SELECT ... FOR UPDATE` ile kilitleme.
  - [ ] Bakiye yetersizliğinde işlemi güvenle reddetme (`400 Insufficient Balance`), bakiyenin asla eksiye düşmemesini sağlama.
  - [ ] **Maker-Checker Akışı (`UC-08`):**
    - [ ] Tutar şirket eşiğini (örn: `50.000 ₺`) aşıyorsa tutarı `reserved_balance` alanına çekip transfer durumunu `PENDING_APPROVAL` yapma.
    - [ ] `POST /api/v1/transfers/{transfer_id}/approve`: Checker tarafından onaylandığında bloke bakiyeyi alıcıya aktarma (`SUCCESS`).
    - [ ] `POST /api/v1/transfers/{transfer_id}/reject`: Checker tarafından reddedildiğinde tutarı göndericinin normal bakiyesine iade etme.
    - [ ] Maker ile Checker'ın aynı kişi olmasını kod seviyesinde engelleme (`initiated_by != approved_by`).
  - [ ] `GET /api/v1/transfers/by-key/{idempotency_key}`: Ağ kopması sonrası güvenli durum sorgulama (`Safe Retry`, `UC-09`).

---

## AŞAMA 3: Kural Motoru, Güvenlik ve Mutabakat Katmanı

- [ ] **3.1. Kural Tabanlı Risk Motoru (Modül 4 - Strategy Design Pattern)**
  - [ ] `api/app/services/risk_engine/`:
    - [ ] `BaseRiskRule` soyut sınıfı.
    - [ ] `VelocityRule`: Gönderici bayinin son 10 dakika içindeki başarılı transfer sayısını sayar. $\ge 5$ ise 6. işlemi tutar gözetmeksizin anında engeller (`429 Too Many Transfers`, `UC-10`).
    - [ ] `SingleLimitRule`: Tekil işlem tavanını aşan işlemleri engeller (`403 Single Limit Exceeded`, `UC-11`).
    - [ ] `DailyCumulativeLimitRule`: Günlük toplam harcama limitini denetler (`UC-11`).
    - [ ] `BlacklistRule`: Alıcı IBAN/hesap veya şüpheli IP kontrolü.
  - [ ] `PUT /api/v1/risk-rules`: Parametrelerin (10 dk pencere, 5 işlem adedi, eşik tutarlar) veritabanından dinamik olarak güncellenmesi (`UC-12`).
  - [ ] **Auto-Freeze Servisi:** 30 dakika içinde 3 kez risk veya whitelist ihlali yapan cüzdanın otomatik olarak `FROZEN` statüsüne alınması (`UC-12`).

- [ ] **3.2. Değiştirilemez Denetim İzi (Audit Log Engine) ve Mutabakat (Modül 5)**
  - [ ] `AuditService`: Sistemdeki her kritik olayda (giriş, transfer talebi, onay, ret, dondurma) `audit_logs` tablosuna asenkron/senkron yazma.
  - [ ] **Hash Zinciri:** Her log satırının kendisinden önceki kaydın hash'ini (`prev_hash`) alarak `SHA-256` ile mühürlenmesi (`record_hash`).
  - [ ] `GET /api/v1/reports/transactions`: Tarih, durum, bayi ve tür filtreli, sayfalı (`page, size`) transfer raporlama API'si (`UC-13`).
  - [ ] `POST /api/v1/reports/reconcile`: Gün sonu mutabakat algoritması (`UC-14`):
    $$\text{Güncel Bakiye} + \text{Bloke Bakiye} \stackrel{?}{=} \sum \text{CREDIT} - \sum \text{DEBIT}$$
  - [ ] $0.01 ₺$ dahi sapma olursa cüzdanı dondurup `CRITICAL_LEDGER_MISMATCH` alarmı oluşturma.

---

## AŞAMA 4: Frontend (React + TypeScript) Arayüz Katmanı Yapılacakları

- [ ] **4.1. Frontend Proje Kurulumu ve Çatısı**
  - [ ] `frontend/` dizininde Vite + React 18 + TypeScript projesinin oluşturulması.
  - [ ] Tailwind CSS, Lucide React (ikonlar), Axios / TanStack Query (React Query) kurulumu.
  - [ ] JWT oturum ve yetki yönetimi (`AuthContext`, `ProtectedRoute`, Axios Interceptor).
  - [ ] Ortak UI Bileşenleri: Modal, Table, Pagination, Badge, Alert, StatCard, Dropdown, Button (loading state).

- [ ] **4.2. Sayfa Sayfa Ekranların Kodlanması (P01 – P12)**
  - [ ] **Sayfa P01 & P02 (`/login`, `/verify-2fa`, `/reset-password`):** Şirket kodu, e-posta, şifre alanları, 5 hatalı deneme sayacı uyarısı, 2FA kod modalı.
  - [ ] **Sayfa P03 (`/dashboard/executive`):** 4 KPI kartı (Toplam Bakiye, Günlük Hacim, Bekleyen Onaylar, Engellenen Riskli İşlemler), nakit akış grafiği, son risk alarmları tablosu.
  - [ ] **Sayfa P04 (`/portal/dealer-dashboard`):** Bayi bakiye kartı, son 10 cüzdan hareketi, hızlı bakiye yükleme bileşeni.
  - [ ] **Sayfa P05 & P06 (`/wallets/management`, `/wallets/:id`):** 50 bayinin listesi, tek tıkla cüzdan dondurma/aktifleştirme switch'i, bakiye hareket defteri (ledger) dökümü.
  - [ ] **Sayfa P07 (`/transfers/new`):**
    - [ ] Otomatik UUID v4 `X-Idempotency-Key` üretimi.
    - [ ] Serbest metin alıcı yerine sadece *Whitelist* açılır listesi (`UC-03`).
    - [ ] Kalan günlük limit ve son 10 dk işlem sayacı göstergesi.
    - [ ] 50.000 TL üzeri tutarlarda sarı "Maker-Checker onayı gerekecek" uyarısı.
    - [ ] Çift tıklamayı engelleyen korumalı buton.
  - [ ] **Sayfa P08 (`/transfers/approvals`):** Maker-Checker onay masası; bekleyen transferler listesi, Maker notu, `[Onayla]` ve `[Reddet]` aksiyonları.
  - [ ] **Sayfa P09 (`/payments/top-up`):** Sanal POS ile kredi kartı bakiye yükleme formu, 3D Secure modal simülasyonu, dekont üretimi.
  - [ ] **Sayfa P10 (`/transactions/history`):** Detaylı filtre çubuğu (Tarih, Bayi, Durum, Tür), sayfalı hareket tablosu, tek tıkla dekont görüntüleme/yazdırma.
  - [ ] **Sayfa P11 (`/security/fraud-rules`):** Canlı risk kuralları paneli (Velocity kuralı aç/kapa, limit güncelleme, kara liste yönetimi).
  - [ ] **Sayfa P12 (`/compliance/audit-logs`):** Salt okunur değiştirilemez denetim izi tablosu, JSON payload görüntüleme modalı, mutabakat çalıştırma butonu ve sonuç kartı.

---

## AŞAMA 5: Test, Kalite Güvencesi ve Doğrulama Yapılacakları

- [ ] **5.1. PyTest Ortamının Kurulması**
  - [ ] `api/tests/conftest.py`: Test veritabanı fixture'ı, test istemcisi (`httpx.AsyncClient`), otomatik token üreticiler.
  - [ ] Test veri izolasyonu (her testten sonra rollback veya temiz tablo).

- [ ] **5.2. Kritik Güvenlik ve Eşzamanlılık Test Paketleri (Sınır & Tetikleyici Testleri)**
  - [ ] **`TST-01` (Multi-Tenant İzolasyon Testi):** Şirket A token'ı ile Şirket B verisine erişim denenir; `403 Forbidden` ve audit log düşüşü doğrulanır.
  - [ ] **`TST-02` (Idempotency Testi):** Aynı `Idempotency-Key` ile aynı anda 20 paralel istek atılır; bakiyenin sadece 1 kez arttığı doğrulanır.
  - [ ] **`TST-03` (Race Condition & Eksi Bakiye Testi):** 1.000 TL bakiyeli cüzdandan aynı anda 2 adet 800 TL çekim denenir; birinin geçip diğerinin `400 Insufficient Balance` alması ve bakiyenin asla negatif olmaması kanıtlanır.
  - [ ] **`TST-04` (Deadlock Önleme Testi):** Bayi 1 $\rightarrow$ Bayi 2 ve Bayi 2 $\rightarrow$ Bayi 1 transferleri aynı milisaniyede tetiklenir; 0 deadlock ile ikisinin de tamamlanması doğrulanır.
  - [ ] **`TST-05` (Velocity Kuralı Testi):** 10 dakika içinde aynı bayiden 6 transfer gönderilir; 1-5'in geçtiği, 6. işlemin anında `429 Too Many Transfers` ile reddedildiği doğrulanır.
  - [ ] **`TST-06` (Maker-Checker ve Limit Testi):** 50.000,01 TL'lik transferin `PENDING_APPROVAL` durumuna düşmesi ve onaylanmadan bakiyeye geçmemesi test edilir.
  - [ ] **`TST-07` (Mutabakat ve Append-Only Testi):** `ledger_entries` üzerinde UPDATE/DELETE sorgusu atılır (DB hata vermelidir); ardından mutabakat API'si çalıştırılarak `%0` sapma doğrulanır.

- [ ] **5.3. Statik Kod Analizi ve Karmaşıklık Ölçümü**
  - [ ] `Ruff check .` ve `Ruff format .` çalıştırma (0 linter hatası).
  - [ ] `Bandit -r app/` çalıştırma (0 yüksek/orta güvenlik zafiyeti).
  - [ ] Radon veya Radon CC ile McCabe Cyclomatic Complexity ölçümü (fonksiyon başına karmaşıklık $< 10$ hedefi).
  - [ ] `pytest --cov=app --cov-report=html` ile çekirdek modüllerde $\ge %85$ test kapsamı raporu alma.

---

## AŞAMA 6: DevOps, Konteynerizasyon ve CI/CD Kalite Kapıları

- [ ] **6.1. Docker ve Ortam Yapılandırması**
  - [ ] `docker-compose.yml` dosyasının güncellenmesi (PostgreSQL 16 + FastAPI Backend + React Frontend + Adminer/PgAdmin).
  - [ ] `.env.example` dosyasının oluşturulması (örnek parametreler; gerçek sır ve şifre içermez).
  - [ ] Tek komutla sistemin ayağa kaldırılması: `docker compose up --build`.

- [ ] **6.2. GitHub Actions CI Pipeline Yapılandırması (`.github/workflows/ci.yml`)**
  - [ ] **Kapı 1:** Linter & Type Check (`ruff`, `tsc --noEmit`).
  - [ ] **Kapı 2:** Güvenlik Taraması (`bandit`, hardcoded secret denetimi).
  - [ ] **Kapı 3:** Otomatik Birim & Entegrasyon Testleri (`pytest`, PostgreSQL service container ile).
  - [ ] **Kapı 4:** Coverage Barajı Denetimi (%80 altındaysa PR birleştirme engeli).

---

## AŞAMA 7: Canlı Demo ve Sunum Hazırlıkları (Faz 3 & Faz 5)

- [ ] **7.1. Canlı Taslak Demo Akışının Hazırlanması (3-5 Dakikalık Sunum)**
  - [ ] **Adım 1:** FastAPI Swagger / UI açılışı ve çok kiracılı giriş gösterimi.
  - [ ] **Adım 2 (Yarış Koşulu Kanıtı):** Paralel terminal veya Postman ile aynı anda iki transfer tetiklenip `SELECT FOR UPDATE` sayesinde bakiyenin eksiye düşmediğinin gösterilmesi.
  - [ ] **Adım 3 (Idempotency Kanıtı):** Aynı `X-Idempotency-Key` ile iki kez basıldığında çift bakiye çekilmediğinin gösterilmesi.
  - [ ] **Adım 4 (Velocity Kuralı):** 5 işlem sonrası 6. işlemin `429` ile engellenmesi ve ekranda kırmızı uyarı belirmesi.
  - [ ] **Adım 5 (Maker-Checker):** 60.000 TL transferin beklemeye alınması, Checker rolüyle onaylanıp paranın aktarılması.
  - [ ] **Adım 6 (Gün Sonu Mutabakatı):** Mutabakat butonuna basılarak `%0` sapma ile tüm hesapların doğrulandığının gösterilmesi.

- [ ] **7.2. Sunum Slaytları ve Savunma Notları**
  - [ ] Ekip üyelerinin her birinin kendi modülünü ve zorlandığı teknik konuyu anlatacağı konuşma notları.
  - [ ] Hoca tarafından gelebilecek olası sorulara (ör. *"Neden Redis yerine DB satır kilidi seçtiniz?", "Deadlock'ı nasıl garanti engelliyorsunuz?"*) hazır teknik yanıt kartları.

---

## AŞAMA 8: Akademik Teslimat, Raporlama ve DIR Beyanları

- [ ] **8.1. Resmi Proje Raporunun Hazırlanması (Maksimum 20 Sayfa)**
  - [ ] Bölüm 1: Ekip Üyeleri ve Modül Katkı Dağılımı.
  - [ ] Bölüm 2: Faz 1 Çıktıları (Kapsam, WBS, McCall Kalite Faktörleri, Use Case'ler).
  - [ ] Bölüm 3: Faz 2 Çıktıları (Ertelenen Faktörler Matrisi, 4 Seviyeli Kalite Kapıları, Sınır Test Planı, Security-by-Design RYE Analizi).
  - [ ] Bölüm 4: Faz 3 Çıktıları (Mimari Seçenekler, Peer Review Bulguları, Deadlock Düzeltmesi Öncesi/Sonrası Kodları).
  - [ ] Bölüm 5: Faz 4 Çıktıları (Beyaz/Kara Kutu Test Sonuçları, McCabe Karmaşıklık Hesap Tablosu, Yük Testi Grafikleri).
  - [ ] Bölüm 6: Faz 5 Çıktıları (Öğrenilen Dersler, Yaşanan Zorluklar, GitHub Repo & Docker Çalıştırma Rehberi).
  - [ ] Bölüm 7: DIR Beyan Formu (Hafta 4 şablonunda D-I-R puanları, A-B-C kod dayanakları ve imzalı taahhütname).
  - [ ] Bölüm 8: Akademik Kaynakça ve Standart Referansları (IEEE, ISO/IEC 25010, McCall, OWASP).

- [ ] **8.2. DIR Beyan Formunun Resmi Kurallara Göre Tamamlanması**
  - [ ] Görev-kritik modüllerde $R \ge 4$ şartının sağlandığının belgelenmesi.
  - [ ] KVKK / gizlilik kuralı ($D=1$ ihlali olmaksızın sentetik veri kullanımı) teyidi.
  - [ ] DIR puan formülünün işletilmesi: $\text{DIR Skoru} = \text{Floor}(0.8 \times D \times I \times R)$.

---

## Ekip Görev Takip ve Sahiplik Çizelgesi

| No | Modül / Sorumluluk Alanı | Ekip Üyesi | İlgili Use Case'ler | Tamamlanma Durumu |
| :---: | :--- | :--- | :--- | :---: |
| **1** | **Mimari Koordinasyon, Multi-Tenancy & Auth** | **Fatih Korkmaz** | `UC-01`, `UC-02`, `UC-03` | 🟡 Devam Ediyor |
| **2** | **Bakiye Yükleme, Batch Dağıtım & Reversal** | **Kişi 2** | `UC-04`, `UC-05`, `UC-06` | ⚪ Başlanacak |
| **3** | **B2B Transfer Motoru & Eşzamanlılık Koruması** | **Kişi 3** | `UC-07`, `UC-08`, `UC-09` | ⚪ Başlanacak |
| **4** | **Kural Tabanlı Risk Motoru & Auto-Freeze** | **Kişi 4** | `UC-10`, `UC-11`, `UC-12` | ⚪ Başlanacak |
| **5** | **Audit Trail, Raporlama & Gün Sonu Mutabakatı**| **Kişi 5** | `UC-13`, `UC-14` | ⚪ Başlanacak |

# PayGuard

**PayGuard — Çok Kiracılı (Multi-Tenant) B2B Bayi Cüzdanı ve Merkezi Ödeme Yönetim Sistemi**

YAZ401 Yazılım Kalite Standartları dersi kapsamında geliştirilen; çok kiracılı veri izolasyonu, idempotent bakiye işlemleri, atomik B2B transfer, maker-checker onayı, kural tabanlı risk motoru, append-only audit log ve gün sonu mutabakatı içeren finansal cüzdan platformu.

## Mevcut Uygulama Durumu

Bu repoda dokümanlara göre çalışan bir başlangıç MVP iskeleti uygulanmıştır:

- **Backend (FastAPI + SQLAlchemy Async + PostgreSQL/Alembic):** Auth/JWT, RBAC, tenant izolasyonu, bayi/cüzdan yönetimi, whitelist, idempotent topup, batch topup, B2B transfer, maker-checker onay/red, reversal, risk kuralları, velocity/limit kontrolü, audit hash zinciri, raporlama ve mutabakat.
- **Frontend (React 18 + TypeScript + Vite + Tailwind):** Login, Dashboard, Bayiler/Cüzdanlar, Transfer, Risk Kuralları, Raporlar/Onay/Mutabakat/Audit ekranları.
- **Testler (PyTest + HTTPX):** Login, idempotent topup, transfer, velocity, maker-checker, mutabakat akış testleri.
- **Altyapı:** Docker Compose (PostgreSQL + API + Frontend), `.env.example`, Alembic başlangıç migrasyonu.

## Hızlı Başlangıç (Varsayılan: Docker'sız & Sıfır Kurulum)

> **Docker & Veritabanı Notu:** Her bilgisayarda ekstra veritabanı veya Docker kurulumu olmadan anında çalışabilmesi için **varsayılan yerel mod dosya tabanlı SQLite (`backend/payguard_local.db`)** olarak yapılandırılmıştır. `docker-compose.yml`, `backend/Dockerfile` ve `frontend/Dockerfile` dosyaları projede korunmakta olup, **PostgreSQL 16 ile canlıya alım (production/deployment)** için her geliştirmede güncellenmeye devam edecektir.

### 1) Yerel Çalıştırma (Önerilen — Detaylar için: `KURULUM_REHBERI.md`)

```powershell
.\scripts\start-backend.ps1   # FastAPI (http://localhost:8000) — ilk açılışta payguard_local.db oluşur
.\scripts\start-frontend.ps1  # React + Vite (http://localhost:5173)
```

Servisler:
- Frontend: http://localhost:5173
- API: http://localhost:8000
- Swagger: http://localhost:8000/docs

### Seed Verisi

Backend ayağa kalktıktan sonra:

```powershell
cd backend
.\.venv\Scripts\python.exe -m app.seed
```

### İsteğe Bağlı: Docker ile Çalıştırma (Canlıya Alım / Taşınabilirlik)

Docker yapılandırması şimdilik yerel varsayılan akışta kapalıdır; ihtiyaç halinde veya canlıya alımda doğrudan kullanılabilir:

```bash
docker compose up --build
docker compose exec backend python -m app.seed
```

### Demo Kullanıcıları (MEGA)

| Rol | E-posta | Parola |
|---|---|---|
| HQ_ADMIN | admin@megagross.com | Admin123! |
| RISK_ADMIN | risk@megagross.com | Risk123! |
| AUDITOR | auditor@megagross.com | Audit123! |
| DEALER_MANAGER | bayi1@megagross.com | Bayi123! |
| DEALER_OPERATOR | bayi2@megagross.com | Bayi123! |

## Backend'i Lokal Çalıştırma

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate  # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Varsayılan olarak `DATABASE_URL` `.env` veya ortam değişkeninden okunur. Geliştirmede PostgreSQL önerilir.

## Testler

```bash
cd backend
pytest -q
```

## Önemli API Uçları

- `POST /api/v1/auth/login`, `GET /api/v1/auth/me`
- `POST /api/v1/auth/forgot-password`, `POST /api/v1/auth/reset-password`
- `POST /api/v1/auth/2fa/request`, `POST /api/v1/auth/2fa/verify`
- `GET/POST /api/v1/dealers`
- `PATCH /api/v1/dealers/{dealer_id}/status`
- `GET/POST /api/v1/dealers/{dealer_id}/whitelist`
- `PATCH /api/v1/dealers/{dealer_id}/whitelist/{whitelist_id}`
- `POST /api/v1/wallets/{wallet_id}/topup` (`X-Idempotency-Key` zorunlu)
- `POST /api/v1/wallets/batch-topup` (`X-Idempotency-Key` zorunlu)
- `GET/POST /api/v1/transfers` (`status,page,size` filtreleri, POST için `X-Idempotency-Key`)
- `POST /api/v1/transfers/{id}/approve`
- `POST /api/v1/transfers/{id}/reject`
- `POST /api/v1/transfers/{id}/reverse` (`X-Idempotency-Key` zorunlu)
- `GET /api/v1/transfers/by-key/{idempotency_key}`
- `GET/PUT /api/v1/risk-rules`
- `GET /api/v1/reports/transactions`
- `GET /api/v1/reports/audit-logs`
- `POST /api/v1/reports/reconcile`

## Dokümanlar

Detaylı analiz ve gereksinimler `Docs/` klasöründedir. Ana yol haritası: `Docs/08_PayGuard_Master_Yol_Haritasi_ve_Eksiksiz_Yapilacaklar_Listesi.md`.

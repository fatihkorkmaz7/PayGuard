# PayGuard — Sıfırdan Kurulum ve Ortam Rehberi (İnsan & AI Agent Uyumlu)

> **Amaç:** Bu doküman, PayGuard projesini sıfır bir bilgisayarda **hem bir geliştiricinin hem de bir Yapay Zeka (AI) ajanının** doğrudan okuyup, harici veritabanı veya Docker kurulumu gerektirmeden dakikalar içinde kurabilmesi için hazırlanmıştır.  
> **Varsayılan Yerel Mod:** Hazır örnek verili dosya tabanlı SQLite (`backend/db/payguard_local.db` + tablo şemaları `backend/db/schema.sql`) + Python `.venv` + Node.js. İlk kurulumda seed çalıştırmak gerekmez.  
> **Canlıya Alım / Docker Modu:** `docker-compose.yml`, `backend/Dockerfile` ve `frontend/Dockerfile` dosyaları **PostgreSQL 16** ile canlıya alım ve taşınabilirlik için projede korunmaya ve her geliştirmede güncel tutulmaya devam eder.

---

## 0. AI Agent İçin Hızlı Yürütme Planı (Deterministic Runbook)

Bir AI ajanı bu projeyi sıfırdan kurarken aşağıdaki sırayı **birebir** izlemelidir:

1. **Önkoşul Kontrolü:** `python --version` (>= 3.11) ve `node --version` (>= 20) kontrol et.
2. **Veritabanı (`backend/db/`):** Hazır seed'li `backend/db/payguard_local.db` ve tablo şemaları (`backend/db/schema.sql`) repoda hazırdır; ek DB veya seed kurulumu gerekmez.
3. **Backend Kurulumu:** `backend/.venv` oluştur ve `requirements.txt` kur.
4. **Frontend Kurulumu:** `frontend/` içinde `npm install` ve `npm run build` ile tip/derleme doğrulaması yap.
5. **Test Doğrulaması:** `cd backend; .\.venv\Scripts\pytest.exe -q` (**8/8 passed** olmalı).
6. **Başlatma:** Ayrı terminallerde `.\scripts\start-backend.ps1` ve `.\scripts\start-frontend.ps1` çalıştır.

---

## 1. Sistem Önkoşulları

| Araç | Minimum Sürüm | Kontrol Komutu (PowerShell) |
| :--- | :--- | :--- |
| **Python** | 3.11+ | `python --version` |
| **Node.js & npm** | Node 20+ / npm 10+ | `node --version; npm --version` |
| **Git** | 2.40+ | `git --version` |
| **Docker Desktop** *(Yalnızca Canlıya Alım)* | — | Yerel geliştirmede gerekmez |

---

## 2. Ortam Değişkenleri (`backend/.env`)

`backend/.env` dosyasının içeriği aşağıdaki gibi olmalıdır:

```env
# Local development (Her PC'de sifir kurulumla calisan dosya tabanli SQLite)
DATABASE_URL=sqlite+aiosqlite:///./db/payguard_local.db
DATABASE_URL_SYNC=sqlite:///./db/payguard_local.db

# Production / Docker PostgreSQL (Canliya alimda docker-compose.yml tarafindan otomatik override edilir)
# DATABASE_URL=postgresql+asyncpg://payguard:payguardpw@localhost:5432/payguard
# DATABASE_URL_SYNC=postgresql+psycopg://payguard:payguardpw@localhost:5432/payguard

# JWT
JWT_SECRET_KEY=dev-secret-change-me
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60

# App
DEBUG=true
```

---

## 3. Backend Kurulumu ve Örnek Veri (Seed)

Proje kök dizininden çalıştır:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m app.seed
```

Bu komut `backend/payguard_local.db` dosyasını otomatik oluşturur; `MEGA` şirketini, 50 bayiyi, ekip kullanıcılarını ve örnek finansal hareketleri yükler.

---

## 4. Frontend Kurulumu

Proje kök dizininden çalıştır:

```powershell
cd frontend
npm install
npm run build
```

> `npm run build` komutu hem TypeScript tip kontrolünü hem de Vite üretim derlemesini doğrular.

---

## 5. Uygulamayı Başlatma

### 5.1. Varsayılan: Docker'sız & Kurulumsuz Yerel Çalıştırma

- **1. PowerShell penceresi (Backend):**
  ```powershell
  .\scripts\start-backend.ps1
  ```
  - API: `http://localhost:8000`
  - Swagger UI: `http://localhost:8000/docs`
- **2. PowerShell penceresi (Frontend):**
  ```powershell
  .\scripts\start-frontend.ps1
  ```
  - Arayüz: `http://localhost:5173`

### 5.2. Canlıya Alım / Konteyner Modu (Docker + PostgreSQL 16)

```powershell
docker compose up --build
docker compose exec backend python -m app.seed
```

---

## 6. Doğrulama ve Demo Hesapları

### 6.1. Otomatik Test Paketi (8/8 Test)

```powershell
cd backend
.\.venv\Scripts\pytest.exe -q
```

Beklenen çıktı: **`8 passed`** (login, idempotent topup, B2B transfer, velocity kuralı, maker-checker, mutabakat, cross-tenant izolasyon, paralel idempotency).

### 6.2. Demo Giriş Bilgileri (Şirket Kodu: `MEGA`)

| Rol | E-posta | Parola |
| :--- | :--- | :--- |
| `HQ_ADMIN` / `SUPER_ADMIN` | `admin@megagross.com` | `Admin123!` |
| `RISK_ADMIN` | `risk@megagross.com` | `Risk123!` |
| `AUDITOR` | `auditor@megagross.com` | `Audit123!` |
| `DEALER_MANAGER` | `bayi1@megagross.com` | `Bayi123!` |
| `DEALER_OPERATOR` | `bayi2@megagross.com` | `Bayi123!` |

---

## 7. Sık Karşılaşılan Hatalar ve Çözümleri

| Hata / Durum | Neden | Çözüm |
| :--- | :--- | :--- |
| Veritabanını sıfırlamak istiyorum | Eski test verileri birikti | `backend/payguard_local.db` dosyasını silip `python -m app.seed` çalıştır. |
| PowerShell script çalıştırma izni hatası | Windows ExecutionPolicy kısıtı | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` çalıştır. |
| Port 8000 veya 5173 meşgul | Eski bir sunucu açık kalmış | Açık terminali kapat veya ilgili portu kullanan işlemi sonlandır. |

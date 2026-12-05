# PayGuard Başlatma Rehberi

> **Önemli Not (Sıfır Kurulum & Docker Durumu):** Her bilgisayarda ekstra veritabanı, Docker veya seed kurulumu olmadan anında çalışabilmesi için **hazır örnek verili SQLite veritabanı (`backend/db/payguard_local.db`)** ve tüm tablo şemaları (`backend/db/schema.sql`) repoda hazır olarak gelir.  
> `docker-compose.yml` ve `Dockerfile` dosyaları projeden **silinmemiştir**; **canlıya alım (production/deployment) ve PostgreSQL 16 uyumluluğu** için her geliştirmede güncel tutulmaya devam eder, yalnızca yerel geliştirmede sistem kaynaklarını yormamak için varsayılan akışta kapalıdır.

---

## Varsayılan Başlatma (Docker'sız & Kurulumsuz — Her PC'de Anında Çalışır)

### 1) Backend'i Başlat

1. PowerShell penceresinde:

```powershell
.\scripts\start-backend.ps1
```

- API: http://localhost:8000  
- Swagger: http://localhost:8000/docs

### 2) Frontend'i Başlat

2. PowerShell penceresinde:

```powershell
.\scripts\start-frontend.ps1
```

- Arayüz: http://localhost:5173

### 3) Örnek Veri (Seed) — Gerekmez, Hazır Yüklü!

`backend/db/payguard_local.db` içinde `MEGA` şirketi, 50 bayi ve tüm demo kullanıcıları **hazır yüklü** olarak gelir. Yalnızca veritabanını sıfırlamak istersen `backend/db/payguard_local.db` dosyasını silip `cd backend; .\.venv\Scripts\python.exe -m app.seed` çalıştırabilirsin.

---

## Demo Giriş Bilgileri (MEGA)

- **Şirket Kodu:** `MEGA`
- **Admin:** `admin@megagross.com` / `Admin123!`
- **Risk:** `risk@megagross.com` / `Risk123!`
- **Auditor:** `auditor@megagross.com` / `Audit123!`
- **Bayi:** `bayi1@megagross.com` / `Bayi123!`

---

## İsteğe Bağlı / Canlıya Alım Modu: Docker + PostgreSQL 16

```powershell
docker compose up --build
docker compose exec backend python -m app.seed
```

Durdurmak için:

```powershell
docker compose down
```

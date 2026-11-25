# PayGuard Başlatma

> Aşağıdaki komutları PayGuard proje klasörünün içinde çalıştırın.

## 1) Veritabanını Aç (Docker)

```powershell
docker compose up -d db
```

## 2) Backend'i Başlat

Yeni bir PowerShell penceresi aç:

```powershell
.\start-backend.ps1
```

Backend: http://localhost:8000  
Swagger: http://localhost:8000/docs

## 3) Frontend'i Başlat

Ayrı bir PowerShell penceresi aç:

```powershell
.\start-frontend.ps1
```

Frontend: http://localhost:5173

## 4) İlk Kurulumda Seed Verisi Yükle

Backend çalışırken başka bir PowerShell penceresinde:

```powershell
cd backend
.\.venv\Scripts\python.exe -m app.seed
```

## Giriş Bilgileri

- Şirket Kodu: `MEGA`
- Admin: `admin@megagross.com` / `Admin123!`
- Risk: `risk@megagross.com` / `Risk123!`
- Auditor: `auditor@megagross.com` / `Audit123!`
- Bayi: `bayi1@megagross.com` / `Bayi123!`

## Alternatif: Hepsini Docker ile Başlat

```powershell
docker compose up --build
```

Seed:

```powershell
docker compose exec backend python -m app.seed
```

## Durdurma

```powershell
docker compose down
```

Veritabanını da silmek istersen:

```powershell
docker compose down -v
```

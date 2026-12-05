param(
  [switch]$Install
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location "$ProjectRoot\backend"

$needsInstall = $Install -or (-not (Test-Path ".venv\Scripts\python.exe"))

if (-not (Test-Path ".venv\Scripts\python.exe")) {
  Write-Host "Python sanal ortami (.venv) olusturuluyor..." -ForegroundColor Cyan
  python -m venv .venv
}

if ($needsInstall) {
  Write-Host "Backend bagimliliklari yukleniyor..." -ForegroundColor Cyan
  .\.venv\Scripts\python.exe -m pip install -q --upgrade pip
  .\.venv\Scripts\python.exe -m pip install -q -r requirements.txt
}

Write-Host "PayGuard Backend baslatiliyor -> http://localhost:8000 (Swagger: /docs)" -ForegroundColor Green
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --reload-dir app --host 0.0.0.0 --port 8000

param(
  [switch]$UseDocker
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

if ($UseDocker) {
  Write-Host "Docker modu secildi. PostgreSQL 16 konteyneri baslatiliyor..." -ForegroundColor Cyan
  docker compose up -d db
  Write-Host "Docker PostgreSQL hazir." -ForegroundColor Green
  exit 0
}

Write-Host "Varsayilan yerel mod aktif: Hazir seed'li SQLite (backend\db\payguard_local.db) kullaniliyor." -ForegroundColor Green
Write-Host "Ayri bir veritabani sunucusu veya Docker acmaniza gerek yok!" -ForegroundColor Green
Write-Host "Dogrudan .\scripts\start-backend.ps1 ve .\scripts\start-frontend.ps1 calistirabilirsiniz." -ForegroundColor Cyan
Write-Host "(Canliya alim / PostgreSQL konteyneri icin: .\scripts\start-db.ps1 -UseDocker)" -ForegroundColor DarkGray

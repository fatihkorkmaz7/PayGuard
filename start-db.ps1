$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
docker compose up -d db
Write-Host "PostgreSQL başlatılıyor... hazır olunca backend'i başlatabilirsiniz."

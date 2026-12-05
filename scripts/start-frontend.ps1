$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location "$ProjectRoot\frontend"
if (-not (Test-Path "node_modules")) {
  npm install
}
npm run dev -- --host 0.0.0.0 --port 5173

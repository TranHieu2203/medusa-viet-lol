# Chay Backend (my-store) + Storefront (my-store-storefront) khi 2 project nam TRONG thu muc medusa
# Vi du cau truc: medusa/my-store, medusa/my-store-storefront
# Chay tu thu muc medusa: .\run-store-and-storefront.ps1
# Can chay "yarn install" o thu muc medusa truoc (mot lan).

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
$backendPath  = Join-Path $root "my-store"
$storefrontPath = Join-Path $root "my-store-storefront"

if (-not (Test-Path $backendPath)) {
    Write-Host "Khong thay thu muc backend: $backendPath" -ForegroundColor Red
    Write-Host "Dam bao my-store nam trong thu muc medusa." -ForegroundColor Yellow
    exit 1
}

if (-not (Test-Path $storefrontPath)) {
    Write-Host "Khong thay thu muc storefront: $storefrontPath" -ForegroundColor Red
    Write-Host "Dam bao my-store-storefront nam trong thu muc medusa." -ForegroundColor Yellow
    exit 1
}

# Chay tu root bang yarn workspace de dung dung node_modules state cua monorepo
Write-Host "=== 1. Khoi dong Backend (API + Admin) ===" -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root'; yarn workspace my-store run dev"
Start-Sleep -Seconds 5

Write-Host "`n=== 2. Khoi dong Storefront (Next.js) ===" -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root'; yarn workspace medusa-next run dev"
Start-Sleep -Seconds 2

Write-Host "`n=== Da khoi dong ===" -ForegroundColor Green
Write-Host "  Backend API:  http://localhost:9000" -ForegroundColor White
Write-Host "  Admin:        http://localhost:9000/app" -ForegroundColor White
Write-Host "  Storefront:   http://localhost:8000 (xem port trong cua so storefront)" -ForegroundColor White
Write-Host "`nDong cac cua so PowerShell de dung server." -ForegroundColor Gray

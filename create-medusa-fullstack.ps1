# Tao project Medusa day du: Backend (API) + Admin + Storefront
# Khi duoc hoi PostgreSQL: Username=postgres, Password=postgres
# Chay: .\create-medusa-fullstack.ps1

$ErrorActionPreference = "Stop"
$ProjectName = "my-store"
$ParentDir = Split-Path (Get-Location)
$ProjectPath = Join-Path $ParentDir $ProjectName
$StorefrontPath = Join-Path $ParentDir "${ProjectName}-storefront"

Write-Host "=== Tao project Medusa (backend + admin + storefront) ===" -ForegroundColor Cyan
Write-Host "Khi hoi PostgreSQL, nhap: Username = postgres, Password = postgres" -ForegroundColor Yellow
Write-Host ""

if (Test-Path $ProjectPath) {
    Write-Host "Thu muc $ProjectPath da ton tai. Xoa hoac doi ten truoc khi tao lai." -ForegroundColor Red
    exit 1
}

Set-Location $ParentDir
npx create-medusa-app@latest $ProjectName --with-nextjs-starter --use-yarn

if ($LASTEXITCODE -ne 0) {
    Write-Host "Loi khi tao project." -ForegroundColor Red
    exit 1
}

Write-Host "`n=== Khoi dong Backend + Admin ===" -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$ProjectPath'; yarn dev"
Start-Sleep -Seconds 6

Write-Host "`n=== Khoi dong Storefront (Next.js) ===" -ForegroundColor Cyan
if (Test-Path $StorefrontPath) {
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$StorefrontPath'; yarn dev"
} else {
    Write-Host "Khong thay thu muc storefront: $StorefrontPath" -ForegroundColor Yellow
}

Write-Host "`n=== Xong ===" -ForegroundColor Green
Write-Host "  Backend API:  http://localhost:9000" -ForegroundColor White
Write-Host "  Admin:       http://localhost:9000/app" -ForegroundColor White
Write-Host "  Storefront:  http://localhost:8000" -ForegroundColor White
Write-Host "`nDong cac cua so PowerShell de dung server." -ForegroundColor Gray

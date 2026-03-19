# Chay tat ca: build + Admin Dashboard + Docs (www)
# Chay trong PowerShell: .\run-all.ps1
# Luu y: yarn install phai chay xong truoc (trong terminal khac hoac da chay roi)

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot

Write-Host "=== 1. Build monorepo ===" -ForegroundColor Cyan
Set-Location $root
yarn build
if ($LASTEXITCODE -ne 0) {
    Write-Host "Build that bai. Chac chan da chay 'yarn install' xong chua?" -ForegroundColor Red
    exit 1
}

Write-Host "`n=== 2. Khoi dong Admin Dashboard (Vite) ===" -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root'; yarn workspace @medusajs/dashboard dev"
Start-Sleep -Seconds 3

Write-Host "`n=== 3. Khoi dong Docs - www (Next.js) ===" -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\www'; yarn dev"
Start-Sleep -Seconds 2

Write-Host "`n=== Da khoi dong ===" -ForegroundColor Green
Write-Host "  - Admin Dashboard: cua so PowerShell moi (thuong http://localhost:5173)" -ForegroundColor White
Write-Host "  - Docs (www): cua so PowerShell moi (xem port trong log)" -ForegroundColor White
Write-Host "`nDong cac cua so PowerShell de dung server." -ForegroundColor Gray

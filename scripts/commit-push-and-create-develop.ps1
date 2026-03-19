# commit-push-and-create-develop.ps1
# Commit, push main, tao nhanh develop va push develop.
# Chay tu thu muc goc: .\scripts\commit-push-and-create-develop.ps1

$ErrorActionPreference = "Stop"
$Root = if ($PSScriptRoot) { Split-Path $PSScriptRoot -Parent } else { Get-Location }
Set-Location $Root

# 1. Xoa lock neu con (tranh loi "Another git process...")
$lock = Join-Path $Root ".git\index.lock"
if (Test-Path $lock) {
    Remove-Item $lock -Force
    Write-Host "Da xoa .git/index.lock" -ForegroundColor Yellow
}

# 2. Add + commit (neu co thay doi)
git add .
$status = git status --porcelain
if ($status) {
    git commit -m "chore: normalize line endings (.gitattributes)"
    Write-Host "Da commit." -ForegroundColor Green
} else {
    Write-Host "Khong co thay doi de commit." -ForegroundColor Gray
}

# 3. Push main
Write-Host "Push origin main..." -ForegroundColor Cyan
git push -u origin main

# 4. Tao nhanh develop tu main va push
git checkout -b develop
Write-Host "Push origin develop..." -ForegroundColor Cyan
git push -u origin develop

Write-Host "`nXong. Dang o nhanh: develop" -ForegroundColor Green
git branch -v

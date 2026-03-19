# migrate-to-new-git-repo.ps1
# Quick-Spec: Chuyen project sang Git repository moi (Phuong an A - repo moi hoan toan)
# Chay tu thu muc goc project (medusa): .\scripts\migrate-to-new-git-repo.ps1
# Repo dich: https://github.com/TranHieu2203/medusa-viet-lol.git | Branch: main

$ErrorActionPreference = "Stop"
$RepoUrl = "https://github.com/TranHieu2203/medusa-viet-lol.git"
# Thu muc goc project = thu muc cha cua scripts (medusa)
$Root = if ($PSScriptRoot) { Split-Path $PSScriptRoot -Parent } else { Get-Location }

Set-Location $Root

Write-Host "`n=== Kiem tra truoc khi chuyen repo ===" -ForegroundColor Cyan
Write-Host "Thu muc project: $Root`n" -ForegroundColor Gray

# 1. Kiem tra co .git (repo cu)
if (-not (Test-Path (Join-Path $Root ".git"))) {
    Write-Host "Khong tim thay thu muc .git. Thu muc nay chua phai la repo Git." -ForegroundColor Yellow
    Write-Host "Ban co muon khoi tao repo moi va ket noi toi $RepoUrl ? (y/N)" -ForegroundColor Yellow
    $r = Read-Host
    if ($r -ne "y" -and $r -ne "Y") { exit 0 }
    # Nhay toi buoc init
    $SkipRemoveGit = $true
} else {
    $SkipRemoveGit = $false
    git status --short
    Write-Host "`nCanh bao: Buoc tiep theo se XOA toan bo thu muc .git (mat lich su commit)." -ForegroundColor Yellow
    Write-Host "Hay dam bao da backup project neu can giu lich su. Tiep tuc? (y/N)" -ForegroundColor Yellow
    $confirm = Read-Host
    if ($confirm -ne "y" -and $confirm -ne "Y") {
        Write-Host "Da huy." -ForegroundColor Gray
        exit 0
    }
}

# 2. Kiem tra .gitignore (file nhay cam)
$gitignorePath = Join-Path $Root ".gitignore"
if (Test-Path $gitignorePath) {
    $content = Get-Content $gitignorePath -Raw
    if ($content -notmatch "\.env") {
        Write-Host "Canh bao: .gitignore chua thay rule loai tru .env. Kiem tra lai truoc khi push." -ForegroundColor Yellow
    }
} else {
    Write-Host "Canh bao: Khong co file .gitignore." -ForegroundColor Yellow
}

# 3. Xoa .git cu (neu co)
if (-not $SkipRemoveGit) {
    Write-Host "`n=== Xoa thong tin Git cu ===" -ForegroundColor Cyan
    Remove-Item -Path (Join-Path $Root ".git") -Recurse -Force
    Write-Host "Da xoa thu muc .git" -ForegroundColor Green
}

# 4. Khoi tao repo moi
Write-Host "`n=== Khoi tao repo moi ===" -ForegroundColor Cyan
git init
git branch -M main
git remote add origin $RepoUrl
Write-Host "Remote: $RepoUrl" -ForegroundColor Gray
git remote -v

# 5. Add va commit
Write-Host "`n=== Add toan bo file va commit dau tien ===" -ForegroundColor Cyan
git add .
$status = git status --short
if (-not $status) {
    Write-Host "Khong co thay doi de commit (working tree trong). Bo qua commit." -ForegroundColor Yellow
} else {
    git commit -m "Initial commit: Medusa monorepo + my-store + my-store-storefront"
    Write-Host "Da tao commit dau tien." -ForegroundColor Green
}

# 6. Huong dan push
Write-Host "`n=== Buoc tiep theo (thuc hien thu cong) ===" -ForegroundColor Cyan
Write-Host "1. Push len GitHub:" -ForegroundColor White
Write-Host "   git push -u origin main" -ForegroundColor Gray
Write-Host "`n2. Neu repo tren GitHub da co san file (vd README), chay truoc:" -ForegroundColor White
Write-Host "   git pull origin main --allow-unrelated-histories" -ForegroundColor Gray
Write-Host "   (giai quyet conflict neu co, roi) git push -u origin main" -ForegroundColor Gray
Write-Host "`nHoan thanh khi da push thanh cong." -ForegroundColor Green

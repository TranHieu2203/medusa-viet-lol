# Quick-Spec: Chuyển project sang Git repository mới

**Ngày:** 2026-03-19  
**Mục tiêu repo mới:** https://github.com/TranHieu2203/medusa-viet-lol.git  
**Branch chính:** `main`  
**Ngôn ngữ:** Tiếng Việt  

---

## 1. Phân tích cấu trúc và các bước cần làm

### 1.1 Cấu trúc Git hiện tại

- **Một repo duy nhất** tại thư mục gốc: `e:\git\Medusa\medusa\.git`
- **Hai thư mục ứng dụng** (không phải repo Git riêng):
  - `my-store` — Backend Medusa + Admin (không có `.git`)
  - `my-store-storefront` — Storefront Next.js (không có `.git`)
- Toàn bộ source (monorepo medusa, packages, my-store, my-store-storefront, scripts, docs, v.v.) đều nằm trong **một** cây Git.

**Kết luận:** Chỉ cần thao tác với **một** repo ở root. Không có submodule hay repo lồng nhau.

### 1.2 Các bước chuyển sang repo mới (phương án repo mới hoàn toàn)

| # | Bước | Mô tả ngắn |
|---|------|------------|
| 1 | Sao lưu | Copy/zip toàn bộ thư mục project (hoặc đảm bảo đã push repo cũ lên remote khác nếu cần giữ history) |
| 2 | Kiểm tra trạng thái | Đảm bảo working tree sạch (không có thay đổi chưa commit quan trọng) |
| 3 | Xóa thông tin Git cũ | Xóa thư mục `.git` ở root project |
| 4 | Khởi tạo repo mới | `git init` tại root |
| 5 | Branch chính | Tạo/đổi branch mặc định sang `main` |
| 6 | Thêm remote | `git remote add origin <url-repo-moi>` |
| 7 | Add & commit | Add toàn bộ file hiện tại, commit đầu tiên (optional: .gitignore đã có sẵn) |
| 8 | Push | Push branch `main` lên `origin` (repo GitHub mới đã tạo sẵn, trống hoặc có README) |

---

## 2. Rủi ro và điểm cần kiểm tra trước khi thực hiện

### 2.1 Rủi ro

| Rủi ro | Mức | Cách giảm thiểu |
|--------|-----|------------------|
| Mất toàn bộ lịch sử commit cũ | Cao (chủ đích) | Sao lưu cả thư mục hoặc clone repo cũ sang nơi khác trước khi xóa `.git` |
| Push nhầm lên repo cũ | Trung bình | Sau khi xóa `.git` và `git init`, chỉ còn một remote (repo mới); kiểm tra `git remote -v` trước khi push |
| Repo GitHub mới chưa tồn tại / URL sai | Trung bình | Tạo repo trống trên GitHub trước; kiểm tra URL và quyền push (SSH hoặc HTTPS + token) |
| File nhạy cảm (.env, key) bị đẩy lên | Cao | Kiểm tra `.gitignore` đã có `.env`, `*.local`; không add file chứa secret |
| Conflict với branch `main` trên GitHub (vd: có README/license) | Thấp | Dùng `git pull origin main --allow-unrelated-histories` rồi merge, hoặc tạo repo trống không khởi tạo README |

### 2.2 Điểm cần kiểm tra trước khi thực hiện

- [ ] Đã backup project (copy folder hoặc clone repo hiện tại ra chỗ khác nếu cần giữ history).
- [ ] Repo GitHub đã tạo: https://github.com/TranHieu2203/medusa-viet-lol (trống hoặc chỉ có README).
- [ ] Đã đăng nhập GitHub (HTTPS: token; SSH: key đã add).
- [ ] Trong project: `git status` — quyết định commit hoặc stash mọi thay đổi quan trọng trước khi xóa `.git`.
- [ ] `.gitignore` đã loại trừ `node_modules`, `.env`, `.env.local`, file build/output (tránh push dữ liệu nhạy cảm hoặc rác).

---

## 3. Lệnh thực hiện (Windows PowerShell)

**Giả định:** Đang mở PowerShell, thư mục làm việc là root project: `e:\git\Medusa\medusa`.

### Phương án A: Xóa toàn bộ Git cũ, khởi tạo repo mới (đề xuất cho “repo mới hoàn toàn”)

```powershell
# 1. (Khuyến nghị) Backup: copy cả thư mục project ra nơi khác
# Copy-Item -Path "e:\git\Medusa\medusa" -Destination "e:\git\Medusa\medusa-backup-YYYYMMDD" -Recurse

# 2. Chuyển tới root project
Set-Location "e:\git\Medusa\medusa"

# 3. Kiểm tra trạng thái (nếu còn đang dùng git cũ)
git status

# 4. Xóa thư mục .git (xóa toàn bộ lịch sử và cấu hình Git cũ)
Remove-Item -Path ".git" -Recurse -Force

# 5. Khởi tạo repo Git mới
git init

# 6. Đặt branch mặc định là main
git branch -M main

# 7. Thêm remote trỏ tới repo GitHub mới
git remote add origin https://github.com/TranHieu2203/medusa-viet-lol.git

# 8. Kiểm tra remote
git remote -v

# 9. Thêm toàn bộ file (theo .gitignore)
git add .

# 10. Commit đầu tiên
git commit -m "Initial commit: Medusa monorepo + my-store + my-store-storefront"

# 11. Push lên GitHub (lần đầu có thể cần: git push -u origin main)
git push -u origin main
```

**Lưu ý:** Nếu repo trên GitHub đã có sẵn file (vd README), có thể cần:

```powershell
git pull origin main --allow-unrelated-histories
# Giải quyết conflict nếu có, rồi:
git push -u origin main
```

---

### Phương án B: Chỉ đổi remote sang repo mới (giữ nguyên lịch sử commit)

```powershell
Set-Location "e:\git\Medusa\medusa"

# Xem remote hiện tại
git remote -v

# Đổi URL remote (giả sử tên remote là origin)
git remote set-url origin https://github.com/TranHieu2203/medusa-viet-lol.git

# Hoặc xóa origin cũ rồi thêm mới
# git remote remove origin
# git remote add origin https://github.com/TranHieu2203/medusa-viet-lol.git

git remote -v

# Đổi tên branch sang main nếu hiện đang là master
git branch -M main

# Push toàn bộ branch (bao gồm lịch sử) lên repo mới
git push -u origin main
```

---

## 4. So sánh hai phương án

| Tiêu chí | Phương án A: Xóa Git cũ + init mới | Phương án B: Chỉ đổi remote |
|----------|------------------------------------|-----------------------------|
| Lịch sử commit | **Mất hết** — chỉ còn 1 commit đầu (Initial commit) | **Giữ nguyên** — toàn bộ history đẩy sang repo mới |
| Thao tác | Xóa `.git` → `git init` → add → commit → add remote → push | Chỉ `remote set-url` (hoặc remove + add) → push |
| Rủi ro mất dữ liệu | Chỉ mất history (code giữ nguyên nếu đã backup) | Thấp nếu push thành công |
| Phù hợp khi | Muốn repo mới **hoàn toàn sạch**, không dính dáng repo cũ | Muốn **giữ history** và chỉ đổi nơi lưu trữ |
| Branch | Tạo mới `main`, 1 commit | Giữ branch hiện tại (đổi tên sang `main` nếu cần) |

---

## 5. Đề xuất phương án phù hợp nhất (repo mới hoàn toàn)

**Nếu mục tiêu là “repo mới hoàn toàn, bỏ lịch sử commit cũ”:**

- **Chọn Phương án A:** Xóa toàn bộ Git cũ và khởi tạo repo mới.
- **Lý do:** Đúng với yêu cầu “xóa toàn bộ thông tin Git cũ” và “bỏ lịch sử commit cũ”; branch `main` và một commit đầu tiên gọn, dễ quản lý.
- **Bắt buộc:** Backup toàn bộ thư mục (hoặc giữ bản clone repo cũ ở nơi khác) trước khi xóa `.git`.

**Hai thư mục `my-store` và `my-store-storefront`:** Không cần thao tác Git riêng — chúng chỉ là thư mục trong một repo; sau khi thực hiện A tại root, toàn bộ source (bao gồm cả hai thư mục) sẽ nằm trong repo mới với một commit đầu.

---

## 6. Hướng dẫn ngắn gọn (tiếng Việt)

1. **Backup:** Copy cả thư mục project (vd ra `medusa-backup-YYYYMMDD`) để an toàn.
2. **Mở PowerShell** tại thư mục project: `e:\git\Medusa\medusa`.
3. **Xóa Git cũ:** Chạy `Remove-Item -Path ".git" -Recurse -Force`.
4. **Tạo repo mới:** `git init` → `git branch -M main` → `git remote add origin https://github.com/TranHieu2203/medusa-viet-lol.git`.
5. **Commit và push:** `git add .` → `git commit -m "Initial commit: Medusa monorepo + my-store + my-store-storefront"` → `git push -u origin main`.
6. **Nếu GitHub báo lỗi** (vd repo đã có README): Chạy `git pull origin main --allow-unrelated-histories`, xử lý conflict (nếu có), rồi `git push -u origin main`.

Sau bước 6, project (gồm cả `my-store` và `my-store-storefront`) sẽ nằm trên repo mới với branch `main`, không còn lịch sử cũ.

---

## 7. Chạy bằng script (Quick-Dev)

Đã có sẵn script PowerShell thực hiện Phương án A (kiểm tra → xác nhận → xóa `.git` → init → branch → remote → add → commit). Script **không** tự push (bạn cần chạy `git push -u origin main` sau khi kiểm tra).

**Cách chạy (từ thư mục gốc project):**

```powershell
cd "e:\git\Medusa\medusa"
.\scripts\migrate-to-new-git-repo.ps1
```

Script sẽ:
- Hiển thị `git status` và nhắc backup.
- Yêu cầu gõ `y` để xóa `.git` (hủy nếu gõ khác).
- Kiểm tra `.gitignore` có `.env`.
- Thực hiện: xóa `.git` → `git init` → `git branch -M main` → `git remote add origin <url>` → `git add .` → `git commit -m "Initial commit: ..."`.
- In hướng dẫn push (và `git pull --allow-unrelated-histories` nếu repo GitHub đã có sẵn file).

**File script:** `scripts/migrate-to-new-git-repo.ps1`

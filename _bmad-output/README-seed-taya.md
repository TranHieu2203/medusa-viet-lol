# Seed dữ liệu Taya vào Medusa (Admin API)

Script **`seed-taya-admin-api.mjs`** tự động insert categories, collection và sản phẩm Taya vào Medusa qua Admin API (không dùng raw SQL).

## Chuẩn bị

1. **Backend (my-store) đang chạy**  
   Ví dụ: `cd E:\git\Medusa\my-store` (hoặc `cd E:\git\Medusa\medusa\my-store` nếu đã move vào medusa) rồi `npx medusa develop` (hoặc `yarn dev`), cổng mặc định `9000`.

2. **Đã tạo admin user**  
   Khi chạy `create-medusa-app` bạn đã nhập email/password cho admin. Dùng đúng tài khoản đó.

3. **Node 18+** (có sẵn `fetch`).

## Cách chạy

### Chạy từ thư mục medusa (backend đang chạy ở my-store hoặc medusa/my-store)

```powershell
cd E:\git\Medusa\medusa
$env:ADMIN_EMAIL = "admin@medusa-test.com"   # thay bằng email admin của bạn
$env:ADMIN_PASSWORD = "supersecret"          # thay bằng mật khẩu admin
node _bmad-output\seed-taya-admin-api.mjs
```

Hoặc khi backend nằm ngoài (E:\git\Medusa\my-store):

```powershell
cd E:\git\Medusa\my-store
node E:\git\Medusa\medusa\_bmad-output\seed-taya-admin-api.mjs
```

### Biến môi trường (tùy chọn)

| Biến | Mặc định | Ý nghĩa |
|------|----------|--------|
| `BASE_URL` | `http://localhost:9000` | URL backend Medusa |
| `ADMIN_EMAIL` | (xem trong script) | Email đăng nhập admin |
| `ADMIN_PASSWORD` | (xem trong script) | Mật khẩu admin |
| `CURRENCY` | `vnd` | Mã tiền tệ (ví dụ `usd` nếu store dùng USD) |

**Lưu ý:** Nếu store dùng USD, đặt `CURRENCY=usd` và trong script giá đang là VND — có thể chỉnh `productsData` sang amount theo cent (ví dụ 100000 VND ≈ 400 cents).

**Bảo mật:** Script mặc định dùng email/password admin đã cấu hình. Không commit file chứa mật khẩu thật lên repo public; có thể dùng biến môi trường `ADMIN_EMAIL` / `ADMIN_PASSWORD` thay vì sửa trong file.

## Script tạo những gì

1. **Đăng nhập**  
   `POST /auth/user/emailpass` với email/password để lấy JWT.

2. **Product categories**  
   Cấp 1: Saffron, Mỹ Phẩm, Quà doanh nghiệp, Nông sản Việt.  
   Cấp 2: Kem chống nắng, Serum B5, … (dưới Mỹ Phẩm); Quà Trung Thu, Quà Tết, … (dưới Quà doanh nghiệp); Mật ong rừng, Hạt điều, … (dưới Nông sản Việt).

3. **Collection**  
   "Taya Nổi bật" (handle: `taya-noi-bat`) dùng cho Featured trên homepage.

4. **Sản phẩm**  
   Mỗi sản phẩm có 1 variant, giá VND (hoặc theo `CURRENCY`), `status: published`, gán vào đúng category và vào collection "Taya Nổi bật".

Sau khi chạy xong, mở **Admin** (`http://localhost:9000/app`) và **Storefront** để xem homepage (Featured) và trang Categories.

## Lỗi thường gặp

- **Login failed: no token**  
  Sai email hoặc mật khẩu admin. Kiểm tra `ADMIN_EMAIL` / `ADMIN_PASSWORD` (ví dụ admin tạo lúc `medusa user -e ... -p ...` hoặc lúc setup app).

- **Connection refused / ECONNREFUSED**  
  Backend chưa chạy hoặc sai cổng. Kiểm tra `BASE_URL` và `npx medusa develop`.

- **401 Unauthorized**  
  Token hết hạn hoặc sai. Chạy lại script để đăng nhập lại.

- **Lỗi khi tạo product (validation / workflow)**  
  Có thể do region chưa có currency tương ứng. Trong Admin → Settings → Regions, đảm bảo có region với đơn vị tiền trùng `CURRENCY` (ví dụ VND hoặc USD).

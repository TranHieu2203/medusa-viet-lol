# Hướng dẫn: Có đầy đủ Backend + Admin + Web để customize

Để có **backend**, **admin** và **storefront (web)** chạy được và tùy biến/thêm giao diện, bạn cần tạo **một project Medusa ứng dụng** (app), không dùng trực tiếp repo source Medusa core này.

---

## 1. Chuẩn bị

- **Node.js** v20+ (LTS, không dùng v25+ nếu cần Next.js storefront)
- **PostgreSQL** đã cài và đang chạy
- **Git**

---

## 2. Tạo project đầy đủ (Backend + Admin + Storefront)

Chạy **một lệnh** sau (chọn package manager bạn dùng):

```bash
# Có cả Backend + Admin + Next.js Storefront
npx create-medusa-app@latest my-store --with-nextjs-starter
```

Hoặc với yarn/pnpm:

```bash
yarn dlx create-medusa-app@latest my-store --with-nextjs-starter
# hoặc
pnpm dlx create-medusa-app@latest my-store --with-nextjs-starter
```

Khi chạy, CLI sẽ hỏi:

- Tên project (hoặc dùng `my-store` như trên)
- Email admin (để đăng nhập dashboard)
- Có cài Next.js starter không — **chọn Yes** nếu dùng `--with-nextjs-starter` thì đã bao gồm
- Thông tin PostgreSQL (host, port, user, password, tên database) nếu không dùng mặc định

Sau khi xong, bạn sẽ có:

| Thành phần | Thư mục | URL khi chạy |
|------------|---------|--------------|
| **Backend** (API + server) | `my-store/` | http://localhost:9000 |
| **Admin Dashboard** | Cùng app, nhúng trong backend | http://localhost:9000/app |
| **Storefront (Next.js)** | `my-store-storefront/` | http://localhost:8000 |

---

## 3. Cấu trúc project sau khi tạo

```
my-store/                    # Backend + Admin
├── src/
│   ├── api/                 # API routes tùy biến
│   ├── workflows/           # Workflow tùy biến
│   ├── modules/             # Module tùy biến
│   ├── admin/               # Custom admin: widgets, UI routes
│   ├── subscribers/         # Event subscribers
│   └── ...
├── medusa-config.ts         # Cấu hình DB, module, admin
└── package.json

my-store-storefront/         # Next.js storefront (web khách)
├── app/                     # App Router (pages, layout)
├── components/              # Component UI
├── lib/                     # API client, utils
├── .env.local               # NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY, MEDUSA_BACKEND_URL
└── package.json
```

---

## 4. Chạy khi develop

**Terminal 1 – Backend + Admin:**

```bash
cd my-store
npm run dev
```

- Backend API: http://localhost:9000  
- Admin: http://localhost:9000/app  

**Terminal 2 – Storefront (Next.js):**

```bash
cd my-store-storefront
npm run dev
```

- Web bán hàng: http://localhost:8000 (mặc định)

Storefront cần **Publishable API Key** từ Admin (Settings → Publishable API Keys), ghi vào `.env.local`:

```env
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_...
MEDUSA_BACKEND_URL=http://localhost:9000
```

---

## 5. Customize & thêm giao diện

### Backend (API, nghiệp vụ)

- **Thêm API:** tạo file trong `src/api/` (vd: `src/api/store/custom/route.ts`).
- **Workflow tùy biến:** `src/workflows/`.
- **Module tùy biến:** `src/modules/`, sau đó link trong `medusa-config.ts`.
- Tài liệu: [Medusa – API Routes](https://docs.medusajs.com/learn/fundamentals/api-routes), [Workflows](https://docs.medusajs.com/learn/fundamentals/workflows), [Modules](https://docs.medusajs.com/learn/fundamentals/modules).

### Admin (Dashboard)

- **Widget:** `src/admin/widgets/` — thêm block trên các trang admin.
- **UI routes:** `src/admin/` — thêm trang/menu admin mới.
- Tài liệu: [Admin customization](https://docs.medusajs.com/learn/fundamentals/admin/widgets), [UI routes](https://docs.medusajs.com/learn/fundamentals/admin/ui-routes).

### Web (Storefront Next.js)

- **Trang/route:** chỉnh trong `app/` (App Router).
- **Component:** `components/`, `lib/` — đổi giao diện, thêm section, tích hợp API custom.
- **Gọi API Medusa:** dùng publishable key và `MEDUSA_BACKEND_URL`; có thể dùng SDK/fetch tới `http://localhost:9000/store/...` hoặc API tự viết trong `src/api/`.

---

## 6. Tóm tắt nhanh

| Mục đích | Cách làm |
|----------|----------|
| Có đủ backend + admin + web | `npx create-medusa-app@latest my-store --with-nextjs-starter` |
| Chạy backend + admin | `cd my-store` → `npm run dev` |
| Chạy storefront | `cd my-store-storefront` → `npm run dev`, cấu hình `.env.local` |
| Sửa API / nghiệp vụ | Chỉnh `my-store/src/api/`, `workflows/`, `modules/` |
| Sửa giao diện admin | Chỉnh `my-store/src/admin/` (widgets, UI routes) |
| Sửa giao diện web | Chỉnh `my-store-storefront/app/`, `components/`, `lib/` |

---

## 7. Lưu ý về repo Medusa hiện tại (medusa)

Repo **medusa** bạn đang mở là **source code nền tảng Medusa** (core, modules, admin package), **không phải** một app chạy được với database. Để có app đầy đủ backend + admin + web để customize, hãy tạo project mới bằng `create-medusa-app` như trên (có thể tạo trong thư mục khác, ví dụ `E:\git\Medusa\my-store`). Sau khi tạo xong, mọi chỉnh sửa giao diện và API làm trong project `my-store` và `my-store-storefront`.

Nếu bạn muốn **đóng góp vào core Medusa** hoặc chạy bản build từ source, có thể dùng [medusa-dev](https://github.com/medusajs/medusa/tree/master/packages/cli/medusa-dev-cli) để link repo này vào project app và chạy từ code local.

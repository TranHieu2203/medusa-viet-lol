# Tài liệu dự án Medusa (Tiếng Việt)

Tài liệu mô tả kiến trúc, backend, storefront, cách chạy, biến môi trường, các thư mục quan trọng và lưu ý khi tùy biến cho **repository nguồn Medusa** (monorepo).

---

## 1. Kiến trúc tổng thể

Repository này là **mã nguồn framework Medusa** (monorepo), không phải một dự án store hoàn chỉnh. Cấu trúc chính:

```
medusa/
├── packages/           # Mã nguồn framework & modules
│   ├── medusa/         # Backend chính (API, loaders, admin)
│   ├── modules/        # Commerce modules (product, order, cart, ...)
│   ├── modules/providers/  # Providers (payment-stripe, file-s3, ...)
│   ├── core/           # Framework core (framework, utils, types, workflows-sdk, ...)
│   ├── admin/          # Admin dashboard (dashboard, admin-sdk, admin-bundler, ...)
│   ├── cli/            # CLI (medusa-cli, create-medusa-app, ...)
│   ├── design-system/  # UI components (ui, icons, toolbox, ui-preset)
│   ├── plugins/        # Plugins (draft-order, ...)
│   └── framework/      # (trong core/) - Loader config, DB, HTTP, jobs, workflows
├── www/                # Trang web & tài liệu (Next.js apps)
├── integration-tests/  # Test tích hợp
└── package.json        # Root workspace (Yarn workspaces)
```

- **Backend Medusa**: nằm trong `packages/medusa`, dựa trên `@medusajs/framework` và các `@medusajs/*` modules.
- **Storefront**: Repository này **không chứa** storefront thương mại. Storefront (Next.js) thường được tạo riêng bằng `npx create-medusa-app@latest` (starter) hoặc template từ [medusa-starter-default](https://github.com/medusajs/medusa-starter-default).
- **www**: Các ứng dụng Next.js dùng cho **tài liệu/website** (docs, api-reference, bloom, cloud, ...), không phải storefront bán hàng.

---

## 2. Backend Medusa

### 2.1 Vị trí và vai trò

- **Package**: `packages/medusa` (`@medusajs/medusa`).
- **Chức năng**: Khởi tạo ứng dụng, load config, kết nối DB, đăng ký API Admin/Store, tích hợp Admin UI, load plugins.

### 2.2 Luồng khởi động

1. **Config**: Đọc `medusa-config.(js|ts)` từ thư mục gốc dự án (qua `configLoader` từ `@medusajs/framework/config`).
2. **Database**: Kết nối PostgreSQL qua `pgConnectionLoader` (dùng `databaseUrl` từ config, mặc định lấy từ `process.env.DATABASE_URL`).
3. **Loaders** (`packages/medusa/src/loaders/`):
   - `index.ts`: Khởi tạo container, load links, policies, workflows, subscribers, jobs; gọi `expressLoader`, `adminLoader`, `apiLoader`.
   - `api.ts`: Load routes từ `api/` (admin + store) và từ từng plugin.
   - `admin.ts`: Gắn Admin Dashboard (Vite/React) vào Express.

### 2.3 API routes

- **Admin API**: Tiền tố `/admin/*` — quản lý sản phẩm, đơn hàng, khách hàng, cấu hình, v.v.  
  - Nguồn: `packages/medusa/src/api/admin/`.
- **Store API**: Tiền tố `/store/*` — dành cho storefront (sản phẩm, giỏ hàng, thanh toán, đăng ký/đăng nhập, v.v.).  
  - Nguồn: `packages/medusa/src/api/store/`.

Plugin có thể thêm route; plugin được load **trước** core nên route plugin có thể ghi đè route core cùng path.

### 2.4 Modules mặc định (phụ thuộc trong `packages/medusa`)

Một số module đi kèm: product, order, cart, customer, region, payment, fulfillment, promotion, auth (emailpass, github, google), file (local, s3), notification (local, sendgrid), workflow-engine (inmemory, redis), cache, event-bus, locking, v.v. Cấu hình và override nằm trong `medusa-config` của **dự án ứng dụng** (project tạo bởi `create-medusa-app` hoặc tương đương).

---

## 3. Storefront Next.js

- **Trong repo này**: Không có storefront bán hàng. Các app trong `www/` là trang tài liệu/website (Next.js).
- **Dự án thực tế**: Storefront thường là một repo/package riêng, tạo bằng:
  - `npx create-medusa-app@latest` (sẽ tạo backend + admin + có thể chọn storefront), hoặc
  - Starter [medusa-starter-default](https://github.com/medusajs/medusa-starter-default) (backend + Next.js storefront).
- Storefront gọi **Store API** (`/store/*`) của backend Medusa (CORS cấu hình qua `STORE_CORS`).

---

## 4. Cách chạy

### 4.1 Chạy monorepo (phát triển framework)

- **Yêu cầu**: Node >= 20, Yarn 3.x, PostgreSQL.
- **Build toàn bộ**:
  ```bash
  yarn install
  yarn build
  ```
- **Chạy backend** (trong ngữ cảnh một **dự án Medusa** tạo sẵn, không phải từ root monorepo):
  - Trong project test (ví dụ `test-project` bên cạnh repo `medusa`), cấu hình `package.json` trỏ dependencies về các package local (xem CONTRIBUTING.md).
  - Trong project đó: `yarn dev` hoặc `npx medusa develop` để chạy server (và admin).
- **Chạy từ package medusa** (sau khi build):
  - `packages/medusa`: script `serve` chạy `node dist/app.js` — cần có thư mục dự án với `medusa-config` và `.env` (DATABASE_URL, ...) đúng.

### 4.2 Tạo dự án mới (backend + admin + storefront)

**Lệnh khởi tạo đầy đủ** (database, project, chạy API + Admin + Storefront) được lưu trong ** [docs/LENH-KHOI-TAO-MEDUSA-FULLSTACK.md](LENH-KHOI-TAO-MEDUSA-FULLSTACK.md)** — có thể copy file đó sang máy/repo khác.

Tóm tắt nhanh:

```bash
# 1. Tạo database (DBeaver/pgAdmin): CREATE DATABASE medusa_my_store;

# 2. Tạo project (thư mục cha)
npx create-medusa-app@latest my-store --with-nextjs-starter --db-url "postgresql://postgres:postgres@localhost:5432/medusa_my_store" --use-yarn

# 3. Chạy Backend + Admin
cd my-store && yarn dev

# 4. Chạy Storefront (terminal khác)
cd my-store-storefront && yarn dev
```

Sau khi tạo, chạy backend trong thư mục dự án đó; storefront chạy riêng trong `my-store-storefront`.

### 4.3 Integration tests

- Có sẵn `.env.test` trong `integration-tests/` (DB_HOST, DB_USERNAME, DB_PASSWORD, LOG_LEVEL).
- Script: `yarn test:integration:packages`, `yarn test:integration:api`, v.v. (xem `package.json` root).

---

## 5. Biến môi trường

Các biến thường dùng cho **backend Medusa** (dự án app hoặc khi chạy integration test):

| Biến | Mô tả | Mặc định / Ghi chú |
|------|--------|---------------------|
| `DATABASE_URL` | Chuỗi kết nối PostgreSQL | `postgres://localhost/medusa-starter-default` nếu không set |
| `JWT_SECRET` | Secret ký JWT | Mặc định dev: `supersecret`; production **bắt buộc** set |
| `JWT_PUBLIC_KEY` | Public key verify JWT (tùy chọn) | — |
| `COOKIE_SECRET` | Secret cho cookie session | Mặc định dev: `supersecret` |
| `STORE_CORS` | CORS cho Store API (storefront) | `http://localhost:8000` |
| `ADMIN_CORS` | CORS cho Admin | `http://localhost:7000,http://localhost:7001,http://localhost:5173` |
| `AUTH_CORS` | CORS cho auth | Giống ADMIN_CORS nếu không set |
| `REDIS_URL` | Redis (workflow engine, event bus, cache, locking) | Không set thì dùng fake in-memory |
| `CACHE_REDIS_URL` | Redis riêng cho cache (tùy chọn) | — |
| `NODE_ENV` | Môi trường | `development` / `production` |
| `MEDUSA_WORKER_MODE` | Chế độ process | `server` \| `worker` \| `shared` |

**Database (tách rời `DATABASE_URL`):**

- `DB_HOST`, `DB_USERNAME`, `DB_PASSWORD`, `DB_PORT` — dùng trong một số lệnh CLI (ví dụ generate migration).
- `__MEDUSA_DB_CONNECTION_MAX_RETRIES`, `__MEDUSA_DB_CONNECTION_RETRY_DELAY` — retry kết nối DB.

**Medusa Cloud (khi deploy lên Medusa Cloud):**

- `EXECUTION_CONTEXT`, `REDIS_URL`, `MEDUSA_CLOUD_*` (environment handle, sandbox, API key, webhook secret, OAuth endpoints, v.v.).

**Admin / dev:**

- `MEDUSA_HMR_ENABLED` — bật HMR cho backend.
- `PLUGIN_ADMIN_UI_SKIP_CACHE` — bỏ cache admin UI (dev).

Config được load từ file `medusa-config.(js|ts)`; các giá trị mặc định dùng env như trên (trong `defineConfig` / `normalizeProjectConfig` của `@medusajs/utils`).

---

## 6. Các thư mục quan trọng

| Đường dẫn | Ý nghĩa |
|-----------|---------|
| `packages/medusa/` | Backend chính: API admin/store, loaders, subscribers, jobs, feature-flags. |
| `packages/medusa/src/loaders/` | Khởi tạo container, API, admin, DB. |
| `packages/medusa/src/api/admin/` | Route REST Admin. |
| `packages/medusa/src/api/store/` | Route REST Store (cho storefront). |
| `packages/medusa/src/modules/` | Cấu hình/alias module (file, auth, workflow-engine, cache, locking, ...). |
| `packages/core/framework/` | Config loader, DB connection, HTTP, jobs, workflows, feature-flags. |
| `packages/core/utils/src/common/define-config.ts` | Default config và merge với env (DATABASE_URL, REDIS_URL, CORS, JWT, ...). |
| `packages/modules/` | Các commerce module (product, order, cart, customer, payment, ...). |
| `packages/modules/providers/` | Provider (payment-stripe, file-s3, notification-sendgrid, ...). |
| `packages/admin/` | Admin dashboard (React/Vite), admin-sdk, admin-bundler. |
| `packages/cli/medusa-cli/` | Lệnh CLI (develop, start, db migrate, user, ...). |
| `packages/cli/create-medusa-app/` | Scaffold dự án mới. |
| `www/` | Ứng dụng Next.js cho docs/website (không phải storefront). |
| `integration-tests/` | Test tích hợp; có `.env.test` cho DB. |

---

## 7. Điểm cần lưu ý khi customize

### 7.1 Khi sửa trong monorepo (đóng góp/fork framework)

- **Plugins**: Thêm route trong `api/`, subscribers trong `subscribers/`, workflows trong `workflows/`, jobs trong `jobs/`. Plugin đăng ký trong `medusa-config` của **dự án app**.
- **Modules**: Có thể override module trong config (đổi provider, tắt bật, options). Module mới cần tuân thủ interface và đăng ký trong config.
- **API**: Route plugin load trước core — trùng path thì plugin thắng. Middleware và policies áp dụng theo matcher (xem các file trong `api/admin/`, `api/store/`).
- **Config**: Không hardcode secret; dùng env (JWT_SECRET, COOKIE_SECRET, DATABASE_URL) và `medusa-config` (defineConfig).

### 7.2 Khi customize dự án app (project tạo bởi create-medusa-app)

- **medusa-config**: Định nghĩa `projectConfig` (databaseUrl, redisUrl, http, workerMode), `modules`, `plugins`, `admin`, `featureFlags`.
- **Mở rộng API**: Thêm file trong `src/api/` (admin hoặc store) theo cấu trúc route của Medusa.
- **Custom module/provider**: Cài package hoặc code local, khai báo trong `modules`/`plugins` trong config.
- **Storefront**: Chỉ cần trỏ đúng base URL backend và CORS (`STORE_CORS`) để gọi Store API.

### 7.3 Cập nhật phiên bản

- Dự án app: theo [Upgrade Guides](https://docs.medusajs.com/upgrade-guides/) và release notes.
- Monorepo: các package dùng chung version (ví dụ 2.13.4); khi đổi core/framework/modules cần build lại và test (unit + integration).

---

## Tóm tắt

- Repo này là **mã nguồn Medusa** (monorepo): backend trong `packages/medusa`, modules trong `packages/modules`, core trong `packages/core`, admin trong `packages/admin`, CLI trong `packages/cli`; `www/` là docs (Next.js), **không phải** storefront.
- **Storefront** thường là project riêng (Next.js) tạo bằng `create-medusa-app` hoặc starter, gọi Store API.
- Chạy backend qua **dự án app** (có `medusa-config` và `.env`); monorepo dùng để build và (tùy chọn) link vào project test.
- Biến môi trường quan trọng: `DATABASE_URL`, `JWT_SECRET`, `COOKIE_SECRET`, `STORE_CORS`, `ADMIN_CORS`, `REDIS_URL` (nếu dùng Redis).
- Customize: qua plugins, override modules trong config, thêm API/store; tránh hardcode secret, tuân thủ cấu trúc loaders và route.

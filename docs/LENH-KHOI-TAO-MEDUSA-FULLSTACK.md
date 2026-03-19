# Lệnh khởi tạo Medusa Fullstack (Backend + Admin + Storefront)

Tài liệu này lưu toàn bộ lệnh cần thiết để tạo và chạy project Medusa đầy đủ. Có thể copy sang máy khác hoặc repo khác.

---

## 1. Yêu cầu

- **Node.js** v20+ (LTS, không dùng v25+ nếu cài Next.js storefront)
- **PostgreSQL** đã cài và đang chạy
- **Yarn** (hoặc npm/pnpm)
- **Git**

---

## 2. Tạo database PostgreSQL

Dùng **DBeaver**, **pgAdmin** hoặc **psql**. Kết nối với user `postgres` (password tùy máy, ví dụ `postgres`).

### SQL tạo database

```sql
CREATE DATABASE medusa_my_store;
```

- **DBeaver:** Mở SQL Editor → dán lệnh trên → Execute.
- **pgAdmin:** Chuột phải Databases → Create → Database → Name: `medusa_my_store`.
- **psql (Linux/macOS):**
  ```bash
  psql -U postgres -h localhost -c "CREATE DATABASE medusa_my_store;"
  ```

---

## 3. Tạo project Medusa (Backend + Admin + Storefront)

### Cách 1: Có sẵn database — không bị hỏi user/pass

Thay `postgres`, `postgres`, `localhost`, `5432`, `medusa_my_store` nếu máy bạn khác.

```bash
cd /path/to/parent/dir
npx create-medusa-app@latest my-store --with-nextjs-starter --db-url "postgresql://postgres:postgres@localhost:5432/medusa_my_store" --use-yarn
```

**Windows (PowerShell):**
```powershell
cd E:\git\Medusa
npx create-medusa-app@latest my-store --with-nextjs-starter --db-url "postgresql://postgres:postgres@localhost:5432/medusa_my_store" --use-yarn
```

### Cách 2: Để CLI hỏi thông tin PostgreSQL

```bash
cd /path/to/parent/dir
npx create-medusa-app@latest my-store --with-nextjs-starter --use-yarn
```

Khi được hỏi:

- **Postgres username:** `postgres`
- **Postgres password:** (ví dụ `postgres`)
- Các bước còn lại: Enter để mặc định hoặc điền theo hướng dẫn

### Dùng npm thay yarn

Bỏ `--use-yarn` hoặc thay bằng `--use-npm` / `--use-pnpm`:

```bash
npx create-medusa-app@latest my-store --with-nextjs-starter --db-url "postgresql://postgres:postgres@localhost:5432/medusa_my_store"
```

---

## 4. Cấu trúc sau khi tạo

```
parent-dir/
├── my-store/                 # Backend + Admin
│   ├── src/
│   │   ├── api/              # API tùy biến
│   │   ├── admin/            # Custom admin (widgets, UI routes)
│   │   ├── workflows/
│   │   └── ...
│   ├── medusa-config.ts
│   └── package.json
└── my-store-storefront/      # Next.js storefront
    ├── app/
    ├── components/
    ├── .env.local            # Publishable key, MEDUSA_BACKEND_URL
    └── package.json
```

---

## 5. Chạy Backend + Admin

```bash
cd my-store
yarn dev
```

Hoặc npm: `npm run dev`

- **Backend API:** http://localhost:9000  
- **Admin:** http://localhost:9000/app  

---

## 6. Chạy Storefront (Next.js)

```bash
cd my-store-storefront
yarn dev
```

Hoặc npm: `npm run dev`

- **Storefront:** http://localhost:8000 (mặc định)

**Lần đầu:** Cần cấu hình `.env.local` trong thư mục storefront:

- Vào Admin → **Settings** → **Publishable API Keys** → tạo/copy key.
- Trong `my-store-storefront/.env.local`:

```env
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_xxxxxxxxxx
MEDUSA_BACKEND_URL=http://localhost:9000
```

---

## 7. Tóm tắt lệnh (copy nhanh)

```bash
# 1. Tạo database (trong DBeaver/pgAdmin/psql)
#    CREATE DATABASE medusa_my_store;

# 2. Tạo project (đứng ở thư mục cha, ví dụ E:\git\Medusa hoặc ~/projects)
npx create-medusa-app@latest my-store --with-nextjs-starter --db-url "postgresql://postgres:postgres@localhost:5432/medusa_my_store" --use-yarn

# 3. Chạy Backend + Admin (terminal 1)
cd my-store && yarn dev

# 4. Chạy Storefront (terminal 2)
cd my-store-storefront && yarn dev
```

---

## 8. URL và biến môi trường quan trọng

| Thành phần   | URL mặc định           |
|-------------|-------------------------|
| Backend API | http://localhost:9000   |
| Admin       | http://localhost:9000/app |
| Storefront  | http://localhost:8000   |

**Backend (my-store):** `DATABASE_URL` thường đã set trong quá trình tạo project (trong `.env` hoặc `medusa-config`).

**Storefront (my-store-storefront):**  
`NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`, `MEDUSA_BACKEND_URL` (và tùy chọn `NEXT_PUBLIC_STRIPE_KEY` nếu dùng Stripe).

---

*File này có thể copy nguyên sang repo/máy khác để dùng lại các lệnh khởi tạo.*

# Sau khi di chuyển my-store và my-store-storefront vào trong thư mục medusa

## Cấu trúc mới

```
E:\git\Medusa\medusa\
├── my-store\              # Backend (API + Admin) — chuyển vào đây
├── my-store-storefront\   # Storefront Next.js — chuyển vào đây
├── run-store-and-storefront.ps1   # Script chạy cả 2 (chạy từ thư mục medusa)
├── run-all.ps1            # Script build + Dashboard + Docs (không đụng store/storefront)
├── _bmad-output\
│   ├── seed-taya-admin-api.mjs
│   └── ...
└── ...
```

## Cách di chuyển

1. Đóng hết terminal đang chạy backend/storefront.
2. Di chuyển thư mục:
   - `E:\git\Medusa\my-store` → `E:\git\Medusa\medusa\my-store`
   - `E:\git\Medusa\my-store-storefront` → `E:\git\Medusa\medusa\my-store-storefront`
3. (Tùy chọn) Nếu `my-store` và `my-store-storefront` là **repo Git riêng**, sau khi move vào medusa chúng sẽ thành thư mục thường trong repo medusa. Nếu muốn giữ history riêng, có thể dùng git submodule hoặc chỉ copy code.

## Script chạy

| Script | Mục đích | Ảnh hưởng khi move |
|--------|----------|---------------------|
| **run-all.ps1** | Build monorepo + chạy Admin Dashboard + Docs (www) | **Không ảnh hưởng** — không dùng đường dẫn store/storefront |
| **run-store-and-storefront.ps1** | Chạy backend (my-store) + storefront (my-store-storefront) | Dùng đường dẫn tương đối `medusa/my-store`, `medusa/my-store-storefront` — **chạy từ thư mục medusa** |
| **create-medusa-fullstack.ps1** | Tạo project mới (backend + storefront) bằng create-medusa-app | Vẫn tạo ở **thư mục cha** của medusa (E:\git\Medusa\). Không dùng để chạy project đã move. |

## Chạy backend + storefront sau khi move

Từ thư mục **medusa**:

```powershell
cd E:\git\Medusa\medusa
.\run-store-and-storefront.ps1
```

Hoặc chạy tay:

```powershell
# Cửa sổ 1 - Backend
cd E:\git\Medusa\medusa\my-store
yarn dev

# Cửa sổ 2 - Storefront
cd E:\git\Medusa\medusa\my-store-storefront
yarn dev
```

## Seed Taya

Backend vẫn chạy ở `http://localhost:9000`. Chạy seed từ đâu cũng được, ví dụ từ thư mục medusa:

```powershell
cd E:\git\Medusa\medusa
node _bmad-output\seed-taya-admin-api.mjs
```

## Logo / file public storefront

Đường dẫn đặt logo sau khi move:

```
E:\git\Medusa\medusa\my-store-storefront\public\logo-taya.png
```

## Lưu ý

- **Git:** Nếu repo `medusa` đang track và bạn move 2 folder vào trong, Git sẽ coi là thêm mới (hoặc xóa + thêm tùy cách move). Nếu `my-store` / `my-store-storefront` từng là repo riêng, có thể thêm chúng vào `.gitignore` của medusa nếu không muốn commit code app vào repo core.
- **Env / config:** Trong `my-store` và `my-store-storefront` không cần đổi env (MEDUSA_BACKEND_URL, etc.) vì vẫn chạy localhost.

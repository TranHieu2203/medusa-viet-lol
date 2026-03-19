---
title: 'Chuyển banner từ file sang database'
slug: 'banner-migrate-file-to-database'
created: '2026-03-19'
status: 'ready-for-dev'
tech_stack: ['Medusa 2 (my-store)', 'Postgres', 'Knex từ container']
files_to_modify:
  - 'my-store: src/utils/banner.ts'
  - 'my-store: src/api/store/banner/route.ts'
  - 'my-store: src/api/admin/banner/route.ts'
code_patterns:
  - 'Knex lấy từ req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)'
  - 'Bảng banner_slide: snake_case; map sang BannerSlide camelCase'
  - 'ensureBannerTable(knex) chạy CREATE TABLE IF NOT EXISTS khi cần'
test_patterns: []
---

# Quick-Spec: Chuyển banner từ file sang database

**Created:** 2026-03-19  
**Phụ thuộc:** Đã triển khai xong spec "Thiết lập Banner trang chủ" (banner đang lưu file JSON).

---

## 1. Overview

### Problem Statement

Banner hiện lưu trong file `src/data/banner.json`. Khi deploy Docker, container ephemeral nên dữ liệu ghi vào ổ đĩa trong container sẽ mất khi redeploy. Cần chuyển lưu trữ banner sang database để dữ liệu persist và phù hợp môi trường production (Docker, scale).

### Solution

- Tạo bảng **`banner_slide`** trong Postgres (qua migration hoặc CREATE TABLE IF NOT EXISTS khi khởi tạo).
- **Utils banner** đổi từ đọc/ghi file sang đọc/ghi qua **Knex**; Knex lấy từ container (`ContainerRegistrationKeys.PG_CONNECTION`).
- **API routes** (store + admin) resolve Knex từ `req.scope`, truyền vào utils; contract API và schema 7 trường giữ nguyên.

### Scope

**In Scope:**

- Backend my-store: bảng `banner_slide`, utils dùng Knex, API routes inject Knex và gọi utils.
- Tương thích: không đổi contract GET/POST (request/response), không đổi Admin UI hay Storefront.

**Out of Scope:**

- Migration script chạy bởi `medusa db:migrate` (có thể thêm sau); spec dùng CREATE TABLE IF NOT EXISTS trong code để đơn giản.
- Di chuyển dữ liệu từ banner.json cũ sang DB (optional, có thể làm script one-off riêng).
- Đổi Admin, Storefront, hoặc schema 7 trường.

---

## 2. Context for Development

### 2.1 Hiện trạng

- `src/utils/banner.ts`: đọc/ghi `src/data/banner.json`; export `readBanner()` (filter enabled + sort), `readBannerRaw()`, `writeBanner(slides)`; type `BannerSlide` (title, description, imageDesktop, imageMobile, link, order, enabled).
- `src/api/store/banner/route.ts`: GET gọi `readBanner()`, res.json({ slides }).
- `src/api/admin/banner/route.ts`: GET gọi `readBannerRaw()`, POST normalize body.slides rồi gọi `writeBanner(slides)`.

### 2.2 Bảng banner_slide (Postgres)

| Cột (snake_case) | Kiểu     | Ghi chú        |
|------------------|----------|----------------|
| id               | serial   | PRIMARY KEY    |
| title            | text     | default ''     |
| description      | text     | default ''     |
| image_desktop     | text     | default ''     |
| image_mobile      | text     | default ''     |
| link             | text     | default ''     |
| order            | integer  | default 0      |
| enabled          | boolean  | default true   |

- Tạo bảng bằng: `CREATE TABLE IF NOT EXISTS banner_slide (...)` khi gọi read/write lần đầu (trong utils hoặc route), hoặc gọi một lần khi app start (nếu có hook).

### 2.3 Knex từ container

- Trong API route: `const knex = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)` (từ `@medusajs/framework/utils`).
- Type: Knex (hoặc tương thích). Dùng `knex('banner_slide')` để select/insert/delete.

### 2.4 Quyết định kỹ thuật

- **Tạo bảng:** Dùng raw SQL `CREATE TABLE IF NOT EXISTS banner_slide` trong utils (hàm `ensureBannerTable(knex)`), gọi ở đầu `readBanner`, `readBannerRaw`, `writeBanner` để không cần chạy migration tay.
- **Utils:** Signature đổi thành `readBanner(knex)`, `readBannerRaw(knex)`, `writeBanner(knex, slides)`; bỏ toàn bộ logic đọc/ghi file.
- **Map:** Row DB (snake_case) ↔ BannerSlide (camelCase) trong utils.
- **writeBanner:** Xóa hết row trong `banner_slide` rồi insert từng slide (đơn giản, đủ dùng).

---

## 3. File cần sửa

| File | Thay đổi |
|------|----------|
| `my-store/src/utils/banner.ts` | (1) Bỏ import fs/path và BANNER_PATH. (2) Thêm `ensureBannerTable(knex)` chạy CREATE TABLE IF NOT EXISTS. (3) `readBanner(knex)`: ensure table, select * where enabled = true order by order, map row → BannerSlide. (4) `readBannerRaw(knex)`: ensure table, select * order by order, map row → BannerSlide. (5) `writeBanner(knex, slides)`: ensure table, knex('banner_slide').del(), rồi insert từng slide (map BannerSlide → row). |
| `my-store/src/api/store/banner/route.ts` | Resolve knex từ req.scope (ContainerRegistrationKeys.PG_CONNECTION), gọi `readBanner(knex)`, res.json({ slides }). |
| `my-store/src/api/admin/banner/route.ts` | GET: resolve knex, gọi `readBannerRaw(knex)`, res.json({ slides }). POST: resolve knex, normalize body.slides, gọi `writeBanner(knex, slides)`, res.json({ slides }). |

---

## 4. Implementation Plan

- [ ] **Task D1: Utils banner dùng Knex**
  - File: `my-store/src/utils/banner.ts`
  - Action: (1) Thêm type cho tham số knex (Knex hoặc any). (2) Hàm `ensureBannerTable(knex)`: chạy raw SQL CREATE TABLE IF NOT EXISTS banner_slide (id serial primary key, title text default '', description text default '', image_desktop text default '', image_mobile text default '', link text default '', "order" integer default 0, enabled boolean default true). (3) readBanner(knex): ensureBannerTable(knex), select * from banner_slide where enabled = true order by "order", map rows → BannerSlide (snake → camel). (4) readBannerRaw(knex): ensureBannerTable(knex), select * order by "order", map → BannerSlide. (5) writeBanner(knex, slides): ensureBannerTable(knex), del().from('banner_slide'), insert từng slide (camel → snake). (6) Xóa toàn bộ code đọc/ghi file.
  - Notes: Cột "order" trùng từ khóa SQL, dùng quote trong raw và trong query.

- [ ] **Task D2: API store banner inject Knex**
  - File: `my-store/src/api/store/banner/route.ts`
  - Action: Import ContainerRegistrationKeys từ @medusajs/framework/utils. Resolve knex = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION). Gọi slides = await readBanner(knex), res.json({ slides }).
  - Notes: Không đổi response shape.

- [ ] **Task D3: API admin banner inject Knex**
  - File: `my-store/src/api/admin/banner/route.ts`
  - Action: Import ContainerRegistrationKeys. GET: knex = req.scope.resolve(...), slides = await readBannerRaw(knex), res.json({ slides }). POST: knex = req.scope.resolve(...), normalize slides, await writeBanner(knex, slides), res.json({ slides }).
  - Notes: Không đổi request/response shape.

---

## 5. Acceptance criteria (tiếng Việt)

- [ ] **AC1:** Cho trước server đã start (DB có sẵn). Khi gọi GET /store/banner lần đầu. Thì bảng banner_slide được tạo (nếu chưa có), response 200 với slides = [] (hoặc dữ liệu đã có).
- [ ] **AC2:** Cho trước đã POST /admin/banner với vài slide. Khi gọi GET /store/banner. Thì response chỉ chứa slide enabled, đúng thứ tự order; GET /admin/banner trả về đủ tất cả slide.
- [ ] **AC3:** Cho trước deploy Docker (container mới, DB persist). Khi admin lưu banner rồi redeploy container. Thì dữ liệu banner vẫn còn (lấy từ DB), storefront hiển thị đúng.
- [ ] **AC4:** Cho trước API admin POST với body.slides đúng schema 7 trường. Khi gửi request. Thì writeBanner ghi đúng vào bảng banner_slide; đọc lại trả về đúng dữ liệu.

---

## 6. Ghi chú

- **Migration chính thức:** Nếu sau này muốn dùng `medusa db:migrate` để tạo bảng, có thể thêm migration trong module và bỏ CREATE TABLE IF NOT EXISTS trong code; spec hiện tại ưu tiên đơn giản (không phụ thuộc custom module).
- **Di chuyển dữ liệu cũ:** Nếu đã có banner.json có dữ liệu, có thể viết script one-off đọc file → insert vào banner_slide trước khi chuyển sang code mới; không bắt buộc trong spec này.

---

*Spec sẵn sàng cho quick-dev; triển khai theo thứ tự D1 → D2 → D3.*

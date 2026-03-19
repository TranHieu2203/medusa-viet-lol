---
title: 'Thiết lập Banner trang chủ (Backend, Admin, Storefront)'
slug: 'storefront-banner-setup-backend-admin-storefront'
created: '2026-03-19'
status: 'ready-for-dev'
stepsCompleted: [1, 2, 3, 4]
tech_stack: ['Medusa (my-store)', 'Admin (Vite + React, TanStack Query)', 'Next.js 15 Storefront (App Router, sdk.client)']
files_to_modify:
  - 'my-store: src/utils/banner.ts'
  - 'my-store: src/api/store/banner/route.ts'
  - 'my-store: src/api/admin/banner/route.ts'
  - 'my-store: src/admin/lib/sdk.ts'
  - 'my-store: src/admin/routes/settings/banner/page.tsx'
  - 'my-store-storefront: src/lib/data/banner.ts'
  - 'my-store-storefront: src/app/[countryCode]/(main)/page.tsx'
  - 'my-store-storefront: src/modules/home/components/hero/index.tsx'
code_patterns:
  - 'Banner lưu JSON trên disk (banner.json); API đọc/ghi qua utils; BANNER_PATH = src/data/banner.json'
  - 'Admin: baseUrl từ import.meta.env.VITE_BACKEND_URL; TanStack Query (queryKey admin-banner); updateSlide(i, field, value) cần mở rộng cho order/enabled'
  - 'Storefront data: "use server"; sdk.client.fetch với getCacheOptions (lib/data/cookies); pattern giống collections.ts/regions.ts'
  - 'Storefront: Server Component fetch banner, truyền props xuống Hero (client); Hero giữ BANNER_AUTOPLAY_MS từ config'
  - 'Hero: carousel client-side; ảnh responsive qua imageDesktop/imageMobile (hidden small:block / block small:hidden)'
test_patterns: ['data-testid hero-banner, hero-slide, hero-slide-link']
---

# Tech-Spec: Thiết lập Banner trang chủ

**Created:** 2026-03-19  
**Bối cảnh:** Web bán hàng; banner hiển thị ở trang chủ; Admin cấu hình được banner.

---

## 1. Overview

### Problem Statement

Cần tính năng thiết lập banner trang chủ: Admin cấu hình từng banner (tiêu đề, mô tả, ảnh desktop/mobile, link, thứ tự, bật/tắt), Storefront hiển thị đúng theo cấu hình. Giải pháp phải phù hợp codebase hiện tại (backend + admin + storefront), đơn giản, dễ bảo trì và mở rộng.

### Solution

- **Backend:** Mở rộng model banner (thêm mô tả, ảnh desktop/mobile, link, thứ tự, trạng thái). API store trả về chỉ slide đang bật, đã sắp xếp theo thứ tự.
- **Admin:** Form cấu hình đủ trường mới; hỗ trợ sắp thứ tự và bật/tắt từng slide.
- **Storefront:** Trang chủ gọi API lấy banner, truyền vào Hero; Hero hiển thị ảnh responsive (desktop/mobile) và link điều hướng.

Lưu trữ tiếp tục dùng file JSON (đơn giản, không cần migration DB). Nếu sau này cần đa ngôn ngữ hoặc versioning có thể tách module/DB riêng.

### Scope

**In Scope:**

- Backend: Mở rộng schema banner, API GET /store/banner (chỉ enabled + sort), POST /admin/banner (validate + lưu).
- Admin: UI chỉnh tiêu đề, mô tả, ảnh desktop, ảnh mobile, link, thứ tự, bật/tắt; thêm/xóa slide.
- Storefront: Lấy banner từ API, hero trang chủ hiển thị carousel với ảnh desktop/mobile và link.

**Out of Scope:**

- Upload ảnh lên server (Medusa File / S3): giữ nhập URL ảnh (desktop/mobile).
- Banner ở vị trí khác (sidebar, popup).
- Đa ngôn ngữ cho banner.

---

## 2. Context for Development

### 2.1 Mô hình dữ liệu banner (mới)

| Trường           | Kiểu     | Mô tả                          |
|------------------|----------|---------------------------------|
| `title`          | string   | Tiêu đề                         |
| `description`   | string   | Mô tả (thay cho subtitle cũ)    |
| `imageDesktop`  | string   | URL ảnh desktop                 |
| `imageMobile`   | string   | URL ảnh mobile                  |
| `link`           | string   | Link điều hướng (một URL)       |
| `order`          | number   | Thứ tự hiển thị (số nhỏ = trước)|
| `enabled`        | boolean  | Trạng thái bật/tắt              |

Tương thích ngược (optional): Nếu đọc được slide cũ (subtitle, imageUrl, buttonLabel, buttonUrl), map sang description, imageDesktop = imageMobile = imageUrl, link = buttonUrl; order = index; enabled = true.

### 2.2 Codebase hiện tại

- **Backend (my-store):** `src/utils/banner.ts` đọc/ghi `src/data/banner.json`; type `BannerSlide` (title, subtitle, imageUrl, buttonLabel, buttonUrl). `GET /store/banner` và `GET/POST /admin/banner` đã có.
- **Admin:** Trang Settings → Banner; form title, subtitle, imageUrl, buttonLabel, buttonUrl; gọi `getBanner`/`saveBanner` từ `src/admin/lib/sdk.ts` (fetch tới `/admin/banner`).
- **Storefront:** Hero import `bannerSlides` từ `@lib/config/banner` (config tĩnh); chưa gọi backend. Trang chủ `page.tsx` là server component, đã fetch region/collections.

### 2.3 Files to Reference (đã rà soát Step 2)

| File | Mục đích |
|------|----------|
| `my-store/src/utils/banner.ts` | Type hiện tại BannerSlide (5 trường); readBanner trả về raw array; writeBanner ghi JSON; BANNER_PATH = src/data/banner.json. |
| `my-store/src/api/store/banner/route.ts` | GET gọi readBanner(), res.json({ slides }). Không filter/sort — logic sẽ chuyển vào readBanner. |
| `my-store/src/api/admin/banner/route.ts` | GET/POST; POST validate body.slides là array, cast sang BannerSlide, writeBanner. |
| `my-store/src/admin/lib/sdk.ts` | baseUrl = import.meta.env.VITE_BACKEND_URL; getBanner GET /admin/banner; saveBanner POST body { slides }. |
| `my-store/src/admin/routes/settings/banner/page.tsx` | Slide type 5 trường; updateSlide(i, field, value) value là string — cần mở rộng cho order (number), enabled (boolean). |
| `my-store-storefront/src/lib/data/regions.ts` | Pattern: "use server", sdk từ @lib/config, sdk.client.fetch(path, { next: getCacheOptions(...), cache: "force-cache" }). |
| `my-store-storefront/src/lib/data/collections.ts` | Cùng pattern; listCollections dùng query params. |
| `my-store-storefront/src/app/[countryCode]/(main)/page.tsx` | Async server component; getRegion, listCollections; if !region \|\| !collections return null; render Hero (hiện không props). |
| `my-store-storefront/src/modules/home/components/hero/index.tsx` | "use client"; import bannerSlides, BANNER_AUTOPLAY_MS, BannerSlide từ @lib/config/banner; SlideContent dùng title, subtitle, imageUrl, buttonLabel, buttonUrl. Root div chưa data-testid. |
| `my-store-storefront/src/lib/config/banner.ts` | Export BannerSlide, BANNER_AUTOPLAY_MS, bannerSlides; Hero chỉ cần giữ BANNER_AUTOPLAY_MS hoặc move constant vào Hero. |

### 2.4 Quyết định kỹ thuật (sau investigation)

- **Lưu trữ:** Lưu trữ: Bảng DB (banner_slide), migration + Knex.
- **Storefront fetch:** Tạo `src/lib/data/banner.ts` với `getStoreBanner()` dùng `sdk.client.fetch('/store/banner', { next: getCacheOptions('banner'), cache: 'force-cache' })` giống collections/regions — nhất quán và có cache. Export type BannerSlide cho storefront.
- **Admin form:** `updateSlide` cần nhận `value: string | number | boolean` (hoặc overload) để xử lý order và enabled; hoặc thêm updateSlideOrder(i, order) và updateSlideEnabled(i, enabled).
- **Ảnh responsive:** Hero nhận slide có `imageDesktop` và `imageMobile`; dùng hai lớp div với `hidden small:block` / `block small:hidden` và backgroundImage tương ứng; fallback ảnh còn lại nếu một trường rỗng.
- **data-testid:** Thêm vào root hero container (hero-banner), từng slide (hero-slide), link CTA (hero-slide-link) để E2E sau này.

---

## 3. File / module cần sửa

### Backend (my-store)

| File | Thay đổi |
|------|----------|
| `src/utils/banner.ts` | Định nghĩa lại type `BannerSlide` (title, description, imageDesktop, imageMobile, link, order, enabled). `readBanner()`: trả về chỉ slide có `enabled === true`, sort theo `order`. `writeBanner(slides)`: validate từng slide, gán order mặc định nếu thiếu, ghi JSON. Hỗ trợ đọc slide cũ (map subtitle → description, imageUrl → imageDesktop/imageMobile, buttonUrl → link). |
| `src/api/store/banner/route.ts` | Không đổi logic; `readBanner()` đã trả về danh sách đã lọc + sort. |
| `src/api/admin/banner/route.ts` | POST: validate body.slides có đủ trường mới (hoặc normalize từ shape cũ), gọi `writeBanner`. |

### Admin (my-store)

| File | Thay đổi |
|------|----------|
| `src/admin/lib/sdk.ts` | Cập nhật type trong `getBanner`/`saveBanner` theo schema mới (title, description, imageDesktop, imageMobile, link, order, enabled). |
| `src/admin/routes/settings/banner/page.tsx` | Đổi type Slide sang schema mới. Form: Tiêu đề, Mô tả, URL ảnh desktop, URL ảnh mobile, Link, Thứ tự (number), Bật/Tắt (checkbox). Có thể thêm nút kéo thay đổi thứ tự hoặc input số order. Thêm/xóa slide như hiện tại. Khi gửi lưu gửi đủ trường mới. |

### Storefront (my-store-storefront)

| File | Thay đổi |
|------|----------|
| `src/lib/data/banner.ts` | **Tạo mới.** "use server"; `getStoreBanner()` dùng `sdk.client.fetch('/store/banner', { next: getCacheOptions('banner'), cache: 'force-cache' })` (pattern như collections/regions). Return `{ slides }`; export type BannerSlide cho storefront. |
| `src/app/[countryCode]/(main)/page.tsx` | Gọi `getStoreBanner()`, truyền `slides` vào `<Hero slides={slides} />`. |
| `src/modules/home/components/hero/index.tsx` | Nhận prop `slides` (từ API) thay vì import từ config. Render: dùng `imageDesktop` / `imageMobile` (responsive); link dùng `link` (một URL, có thể hiển thị nút "Xem thêm" hoặc dùng title). Xóa import từ `@lib/config/banner`. Fallback: nếu `slides` rỗng hoặc undefined có thể không render hero hoặc render placeholder. |

Có thể xóa hoặc giữ `src/lib/config/banner.ts` (BANNER_AUTOPLAY_MS vẫn có thể dùng trong Hero; phần defaultSlides không còn dùng).

---

## 4. Implementation Plan (thứ tự thực hiện)

### Backend (my-store)

- [ ] **Task B1:** Mở rộng type và utils banner
  - File: `my-store/src/utils/banner.ts`
  - Action: (1) Định nghĩa lại `BannerSlide`: title, description, imageDesktop, imageMobile, link, order, enabled. (2) Trong `readBanner`: đọc JSON; với mỗi phần tử thiếu trường mới thì map từ cũ (subtitle→description, imageUrl→imageDesktop/imageMobile, buttonUrl→link, order=index, enabled=true); filter chỉ phần tử enabled; sort theo order; return. (3) Trong `writeBanner`: nhận slides; với mỗi slide thiếu order thì gán order = index; ghi JSON vào BANNER_PATH.
  - Notes: Giữ BANNER_PATH; catch lỗi đọc file vẫn return [].

- [ ] **Task B2:** Chuẩn hóa API admin banner
  - File: `my-store/src/api/admin/banner/route.ts`
  - Action: POST: validate body.slides là array; normalize từng phần tử (đảm bảo order number, enabled boolean có giá trị); gọi writeBanner(slides); res.json({ slides }).
  - Notes: GET không đổi. Store route không đổi — chỉ dùng readBanner() đã filter/sort.

### Admin (my-store)

- [ ] **Task A1:** Cập nhật SDK và type banner
  - File: `my-store/src/admin/lib/sdk.ts`
  - Action: Đổi type trong getBanner/saveBanner sang schema mới (title, description, imageDesktop, imageMobile, link, order, enabled). Giữ nguyên URL và credentials.
  - Notes: Return type getBanner: Promise<{ slides: BannerSlide[] }>.

- [ ] **Task A2:** Form cấu hình banner (schema mới)
  - File: `my-store/src/admin/routes/settings/banner/page.tsx`
  - Action: (1) Đổi type Slide và emptySlide sang 7 trường mới. (2) Mở rộng updateSlide: value có thể string | number | boolean; với field 'order' dùng Number(value), 'enabled' dùng Boolean(value). (3) Thêm ô input: Mô tả, URL ảnh desktop, URL ảnh mobile, Link (một ô), Thứ tự (number), Bật/Tắt (checkbox). (4) onSave: gửi slides với đủ trường mới (order, enabled).
  - Notes: Có thể thêm updateSlideOrder(i, v) và updateSlideEnabled(i, v) thay vì overload updateSlide. Xóa buttonLabel/buttonUrl; dùng một ô Link.

### Storefront (my-store-storefront)

- [ ] **Task S1:** Data layer lấy banner
  - File: `my-store-storefront/src/lib/data/banner.ts` (tạo mới)
  - Action: "use server"; import sdk từ @lib/config, getCacheOptions từ ./cookies; export type BannerSlide (7 trường); hàm getStoreBanner() gọi sdk.client.fetch<{ slides: BannerSlide[] }>('/store/banner', { next: await getCacheOptions('banner'), cache: 'force-cache' }); return { slides } hoặc { slides: [] } khi lỗi.
  - Notes: Pattern giống regions.ts/collections.ts. Không cần publishable key cho store route.

- [ ] **Task S2:** Trang chủ gọi getStoreBanner và truyền slides vào Hero
  - File: `my-store-storefront/src/app/[countryCode]/(main)/page.tsx`
  - Action: Gọi const { slides } = await getStoreBanner(); truyền <Hero slides={slides ?? []} />. Không return null khi slides rỗng — vẫn render FeaturedProducts; Hero tự xử lý slides.length === 0.
  - Notes: getStoreBanner() có thể throw; bọc try/catch và truyền [] nếu cần.

- [ ] **Task S3:** Hero nhận props, ảnh responsive, data-testid
  - File: `my-store-storefront/src/modules/home/components/hero/index.tsx`
  - Action: (1) Props: slides: BannerSlide[] (bắt buộc). (2) Xóa import bannerSlides từ config; giữ BANNER_AUTOPLAY_MS từ @lib/config/banner (hoặc hardcode 5000). (3) SlideContent: nhận slide với description, imageDesktop, imageMobile, link; hiển thị hai lớp ảnh: một div hidden small:block (imageDesktop), một div block small:hidden (imageMobile); fallback nếu một URL rỗng thì dùng URL kia. (4) CTA: dùng LocalizedClientLink href={slide.link}, text "Xem thêm" hoặc title; thêm data-testid="hero-slide-link". (5) Root container thêm data-testid="hero-banner"; slide wrapper thêm data-testid="hero-slide". (6) Nếu slides.length === 0 return null.
  - Notes: Type BannerSlide import từ @lib/data/banner (storefront) hoặc định nghĩa local khớp schema.

---

## 5. Acceptance criteria (tiếng Việt, Given/When/Then)

- [ ] **AC1:** Cho trước banner.json có slide enabled và disabled, order khác nhau. Khi gọi GET /store/banner. Thì response chỉ chứa slide enabled, sắp xếp theo order tăng dần; mỗi slide có đủ title, description, imageDesktop, imageMobile, link, order, enabled.
- [ ] **AC2:** Cho trước request POST /admin/banner với body.slides đúng schema mới. Khi gửi request hợp lệ. Thì banner.json được ghi đúng; GET /store/banner trả về đúng slide bật và đúng thứ tự.
- [ ] **AC3:** Cho trước mở trang Settings → Banner. Khi nhập/sửa đủ trường (tiêu đề, mô tả, ảnh desktop/mobile, link, thứ tự, bật/tắt) và bấm Lưu. Thì API thành công; tải lại trang dữ liệu hiển thị đúng; thêm/xóa slide hoạt động.
- [ ] **AC4:** Cho trước backend có ít nhất một slide bật và storefront cấu hình đúng. Khi người dùng mở trang chủ. Thì Hero hiển thị carousel từ API; tiêu đề, mô tả, link đúng; không dùng config tĩnh.
- [ ] **AC5:** Cho trước slide có imageDesktop và/hoặc imageMobile. Khi xem trang chủ desktop và mobile. Thì desktop dùng ảnh desktop (fallback imageMobile nếu trống), mobile dùng ảnh mobile (fallback imageDesktop); click CTA điều hướng đúng link.
- [ ] **AC6:** Cho trước có slide enabled và disabled. Khi mở trang chủ storefront. Thì carousel chỉ hiển thị slide enabled.
- [ ] **AC7 (edge):** Cho trước GET /store/banner khi file lỗi hoặc không tồn tại. Khi gọi API. Thì response 200 với slides = [] hoặc readBanner return [] và store vẫn trả về { slides: [] }.
- [ ] **AC8 (edge):** Cho trước trang chủ khi getStoreBanner lỗi hoặc slides rỗng. Khi load trang. Thì Hero không render (hoặc placeholder); phần còn lại (FeaturedProducts) vẫn hiển thị, không crash.

---

## 6. Ghi chú triển khai

- **Thứ tự triển khai:** B1 → B2 → A1 → A2 → S1 → S2 → S3. Kiểm tra API store sau B1/B2; admin sau A2; storefront sau S3.
- **Tương thích ngược:** readBanner map slide cũ (subtitle→description, imageUrl→imageDesktop/imageMobile, buttonUrl→link, order=index, enabled=true).
- **Cache storefront:** sdk.client.fetch với cache: 'force-cache' và getCacheOptions('banner'); có thể thêm revalidate sau.
- **E2E:** data-testid hero-banner, hero-slide, hero-slide-link cho test sau.

---

## 7. Additional Context

### Dependencies

- **Backend/Admin:** Không thêm dependency mới; dùng fs/promises, @medusajs/framework/http, TanStack Query và UI có sẵn.
- **Storefront:** Không thêm dependency; dùng sdk từ @lib/config, getCacheOptions từ lib/data/cookies.
- **API:** GET /store/banner public; POST /admin/banner cần auth admin (session/cookie). Storefront chỉ gọi store API.

### Testing Strategy

- **Unit (tùy chọn):** Backend: test readBanner/writeBanner với file tạm; normalize slide cũ, filter enabled, sort order. Admin/Storefront: không bắt buộc unit trong scope này.
- **Integration:** Gọi GET /store/banner sau khi ghi banner.json; kiểm tra response chỉ slide enabled và đúng thứ tự.
- **Manual:** Theo AC1–AC8: lưu banner từ admin, mở storefront trang chủ, kiểm tra carousel và link; tắt slide, reload storefront xác nhận không hiện.
- **E2E (sau):** Trang chủ có [data-testid="hero-banner"]; click [data-testid="hero-slide-link"] điều hướng đúng.

### Notes

- **Rủi ro:** Admin và storefront dùng hai codebase (my-store vs my-store-storefront); đảm bảo type BannerSlide khớp hai bên. Backend đổi schema thì admin + store phải deploy tương thích (readBanner đã hỗ trợ slide cũ).
- **Giới hạn:** Ảnh chỉ URL, không upload; một link/CTA mỗi slide. Nếu cần nhiều nút/CTA thì mở rộng schema sau.
- **Tương lai (ngoài scope):** Upload ảnh (Medusa File), đa ngôn ngữ banner, banner nhiều vị trí, chuyển banner sang DB/module Medusa.

---

*Spec ready-for-dev; triển khai theo thứ tự B1→S3.*

---
title: 'Custom giao diện Storefront Medusa (Homepage, Header, Footer, Trang sản phẩm)'
slug: 'custom-storefront-medusa-homepage-header-footer-product'
created: '2026-03-19'
status: 'archived'
stepsCompleted: [1, 2]
tech_stack: ['Next.js 15 (App Router)', 'TypeScript', 'Tailwind CSS', 'Medusa JS Client']
files_to_modify: ['src/app/[countryCode]/(main)/layout.tsx', 'src/modules/layout/templates/nav/index.tsx', 'src/modules/layout/components/side-menu/index.tsx', 'src/modules/layout/components/cart-button/index.tsx', 'src/modules/layout/templates/footer/index.tsx', 'src/app/[countryCode]/(main)/page.tsx', 'src/modules/home/components/hero/index.tsx', 'src/modules/home/components/featured-products/index.tsx', 'src/modules/home/components/featured-products/product-rail/index.tsx', 'src/modules/products/components/product-preview/index.tsx', 'src/modules/products/components/product-preview/price.tsx', 'src/app/[countryCode]/(main)/products/[handle]/page.tsx', 'src/modules/products/templates/index.tsx', 'src/modules/products/templates/product-info/index.tsx', 'src/modules/products/templates/product-actions-wrapper/index.tsx', 'src/modules/products/components/product-tabs/index.tsx', 'src/modules/products/components/product-tabs/accordion.tsx', 'src/modules/products/components/image-gallery/index.tsx', 'src/modules/products/components/product-onboarding-cta/index.tsx', 'src/modules/products/components/product-actions/index.tsx', 'src/modules/products/components/product-actions/option-select.tsx', 'src/modules/products/components/product-actions/mobile-actions.tsx', 'src/modules/products/components/related-products/index.tsx']
code_patterns: ['Next.js App Router route groups: (countryCode)/(main)', 'Nav/Footer layout uses server async templates', 'Product page variant selection uses query param v_id', 'ProductActions is a client component syncing state via useSearchParams/useRouter.replace', 'Add-to-cart calls addToCart({ variantId, quantity: 1, countryCode })']
test_patterns: ['data-testid nav-store-link, nav-account-link, nav-cart-link', 'data-testid nav-menu-button, nav-menu-popup', 'data-testid product-title, product-description', 'data-testid product-options, add-product-button', 'data-testid option-button']
---

# Tech-Spec: Custom giao diện Storefront Medusa

**Created:** 2026-03-19  
**Áp dụng cho:** Project storefront tạo bởi `create-medusa-app` (thư mục `{project-name}-storefront`).

---

## 1. Phân tích yêu cầu

### Problem Statement

Cần tùy biến giao diện storefront Medusa (Next.js) ở bốn khu vực chính: **homepage**, **header**, **footer** và **trang chi tiết sản phẩm**, để phù hợp thương hiệu và trải nghiệm người dùng mà không làm mất chức năng commerce (cart, checkout, API Medusa).

### Solution

Chỉnh sửa trực tiếp các component và page trong storefront (Next.js App Router): layout chung (header/footer), trang chủ, và trang product detail; giữ nguyên cách gọi API Medusa và luồng nghiệp vụ (thêm giỏ, checkout).

### Scope

**In Scope:**

- Custom layout: Header (logo, menu, cart icon, search…).
- Custom layout: Footer (link, thông tin liên hệ, social, copyright).
- Custom Homepage: hero, featured products, cấu trúc section, copy/CTA.
- Custom trang chi tiết sản phẩm: bố cục, ảnh, mô tả, nút thêm vào giỏ, variant selector.

**Out of Scope:**

- Thay đổi backend Medusa (API, workflows).
- Thêm/bớt tính năng commerce (ví dụ: wishlist, so sánh) trừ khi chỉ là gắn UI vào API có sẵn.
- Custom toàn bộ checkout flow (có thể làm spec riêng).

---

## 2. Context kỹ thuật

- **Stack:** Next.js 15, App Router, TypeScript, Tailwind CSS, Medusa JS client.
- **Storefront** nằm trong thư mục riêng (vd: `my-store-storefront/`), không nằm trong repo monorepo `medusa`.
- **Pattern:** Server Components mặc định; Server Actions cho form/actions; fetch tới `MEDUSA_BACKEND_URL` với publishable key.
- **Styling:** Tailwind; có thể dùng component UI có sẵn trong starter.

## 2.1 Context cho development (anchor points đã xác nhận)

### Anchor points thực tế trong storefront của bạn (đúng theo code hiện tại)

- **Main layout (bọc toàn site):**
  - `src/app/[countryCode]/(main)/layout.tsx` (render `<Nav />` + `<Footer />` + cart/shipping banners)
- **Header/Nav:**
  - `src/modules/layout/templates/nav/index.tsx`
  - `src/modules/layout/components/side-menu/index.tsx` (mobile menu)
  - `src/modules/layout/components/cart-button/index.tsx` (cart icon + dropdown)
- **Footer:**
  - `src/modules/layout/templates/footer/index.tsx`
- **Homepage:**
  - `src/app/[countryCode]/(main)/page.tsx` (gắn `<Hero />` + `<FeaturedProducts />`)
  - `src/modules/home/components/hero/index.tsx`
  - `src/modules/home/components/featured-products/index.tsx`
  - `src/modules/home/components/featured-products/product-rail/index.tsx`
  - `src/modules/products/components/product-preview/index.tsx` (+ `price.tsx`)
- **PDP:**
  - `src/app/[countryCode]/(main)/products/[handle]/page.tsx` (fetch region + gọi `ProductTemplate`)
  - `src/modules/products/templates/index.tsx` (ProductTemplate - bố cục PDP)
  - `src/modules/products/templates/product-info/index.tsx`
  - `src/modules/products/components/product-tabs/index.tsx` (+ `accordion.tsx`)
  - `src/modules/products/components/image-gallery/index.tsx`
  - `src/modules/products/components/product-actions/index.tsx` (variant selector + Add to cart)
  - `src/modules/products/components/product-actions/option-select.tsx`
  - `src/modules/products/components/product-actions/mobile-actions.tsx`

### Constraints kỹ thuật (đã xác nhận từ code)

- `Nav` và `Footer` là server async components, nên phần logic fetch/menu/footer phải đặt ở component server (không move sang client rồi gọi fetch tùy tiện).
- `ProductActions` là client component và đồng bộ variant qua query param `v_id`:
  - Khi chọn options, nó `router.replace(...)` và cập nhật/loại `v_id`.
  - Nút **Add to cart** chỉ enable khi variant hợp lệ + còn hàng (`manage_inventory` / `allow_backorder` / `inventory_quantity`).
- `Add to cart` gọi `addToCart({ variantId, quantity: 1, countryCode })`.
- Homepage/PDP đều dùng các component template đã tách sẵn; tùy biến giao diện nên ưu tiên sửa component/template tương ứng để tránh phá luồng.

---

## 3. File có thể cần sửa

*Đường dẫn tương đối so với **root storefront** (vd: `my-store-storefront/`). Cấu trúc có thể hơi khác tùy phiên bản nextjs-starter-medusa.*

| Khu vực | File / thư mục | Mục đích |
|--------|-----------------|----------|
| **Layout chung (Header/Footer)** | `app/(main)/layout.tsx` | Layout bọc toàn site; thường import Header + Footer. |
| | `components/layout/header.tsx` hoặc `components/header/index.tsx` | Thanh trên: logo, nav, cart, search. |
| | `components/layout/footer.tsx` hoặc `components/footer/index.tsx` | Chân trang: link, thông tin, copyright. |
| **Homepage** | `app/(main)/page.tsx` | Trang chủ: hero, featured products, sections. |
| | `components/home/` (hoặc tương đương) | Các block: hero, featured products, banners. |
| **Trang chi tiết sản phẩm** | `app/(main)/products/[handle]/page.tsx` | Page PDP: thông tin sản phẩm, ảnh, variant, add to cart. |
| | `components/product/` (vd: product-info, product-gallery, add-to-cart) | Component con của PDP. |
| **Chung** | `app/globals.css` hoặc `app/(main)/layout.tsx` | Biến CSS, font, màu nền toàn site. |
| | `tailwind.config.ts` / `tailwind.config.js` | Theme Tailwind (màu, font, spacing) nếu custom design system. |

*Lưu ý:* Trong repo thật, có thể dùng `components/nav`, `components/header`, `modules/layout`, v.v. Cần mở project storefront và đối chiếu đường dẫn (search `header`, `footer`, `layout`, `products/[handle]`).

---

## 4. Chia task (thứ tự gợi ý)

| # | Task | File chính | Mô tả ngắn |
|---|------|------------|------------|
| 1 | **Chuẩn bị design & tokens** | `tailwind.config.*`, `app/globals.css` | Định nghĩa màu, font, spacing (CSS vars hoặc Tailwind theme) theo bản thiết kế. |
| 2 | **Custom Header** | `components/layout/header.*` (hoặc tương đương), `app/(main)/layout.tsx` | Sửa logo, menu items, cart icon, search; đảm bảo responsive, link đúng. |
| 3 | **Custom Footer** | `components/layout/footer.*`, `app/(main)/layout.tsx` | Sửa cột link, text liên hệ, social, copyright. |
| 4 | **Custom Homepage** | `app/(main)/page.tsx`, `components/home/*` | Hero, sections, featured products; giữ fetch products từ Medusa nếu đang dùng. |
| 5 | **Custom Trang chi tiết sản phẩm** | `app/(main)/products/[handle]/page.tsx`, `components/product/*` | Bố cục, gallery, mô tả, variant selector, nút Add to cart; không đổi API/Store. |

---

## 5. Acceptance criteria (Given/When/Then)

### AC1: Header

- **Given** người dùng mở bất kỳ trang storefront nào,  
- **When** trang load xong,  
- **Then** header hiển thị logo (hoặc text thương hiệu) theo design, menu điều hướng rõ ràng, icon/link giỏ hàng hoạt động, và trên mobile header thu gọn/hamburger hoạt động đúng.

### AC2: Footer

- **Given** người dùng scroll xuống chân trang,  
- **When** xem footer,  
- **Then** footer hiển thị đúng các nhóm link (vd: Shop, Support, Legal), thông tin liên hệ/copyright theo yêu cầu, và link không dẫn tới 404.

### AC3: Homepage

- **Given** người dùng vào trang chủ,  
- **When** trang chủ load,  
- **Then** hero/section đầu hiển thị đúng nội dung và CTA, khu vực featured products (nếu có) lấy từ Medusa và hiển thị đúng, không lỗi console liên quan fetch.

### AC4: Trang chi tiết sản phẩm

- **Given** người dùng vào một sản phẩm (URL `/products/[handle]`),  
- **When** trang load,  
- **Then** ảnh sản phẩm, tên, giá, mô tả hiển thị đúng; chọn variant (nếu có) cập nhật giá/option đúng; bấm "Add to cart" thêm đúng variant vào giỏ và (tùy design) có phản hồi rõ ràng (toast/redirect giỏ).

### AC5: Nhất quán và responsive

- **Given** mọi trang đã custom,  
- **When** xem trên desktop và mobile (viewport nhỏ),  
- **Then** layout không vỡ, chữ đọc được, nút bấm đủ lớn, header/footer nhất quán giữa các trang.

---

## 6. Ghi chú triển khai

- Mở project storefront (vd `my-store-storefront`) trong IDE, dùng search theo từ khóa `header`, `footer`, `layout`, `products` để xác định chính xác tên file và cấu trúc.
- Backup hoặc commit trước khi sửa hàng loạt; test sau mỗi khu vực (header → footer → homepage → product).
- Nếu starter dùng `@medusajs/js-sdk` hoặc helper `getProducts`, `getProductByHandle`, giữ nguyên cách gọi, chỉ đổi phần render JSX và Tailwind.

---

*Spec này đủ để một agent hoặc dev triển khai custom homepage, header, footer và trang chi tiết sản phẩm trên storefront Medusa (Next.js); có thể đưa sang repo/máy khác và đối chiếu lại đường dẫn file trong project storefront thực tế.*

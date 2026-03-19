---
project_name: medusa
user_name: HieuTV-Team
date: '2026-03-19'
sections_completed: ['technology_stack', 'critical_rules', 'patterns']
---

# Project Context for AI Agents

_File này chứa các quy tắc và pattern quan trọng mà AI agent cần tuân theo khi implement code trong project. Tập trung vào các chi tiết không hiển nhiên mà agent dễ bỏ sót._

---

## Technology Stack & Versions

- **Runtime:** Node.js >= 20
- **Package manager:** Yarn 3.2.1 (node-modules linker)
- **Monorepo:** Yarn workspaces + Turbo
- **Ngôn ngữ:** TypeScript 5.6.x — target ES2021, module Node16, strict null checks, decorators (experimental)
- **Backend core:** `@medusajs/medusa` 2.13.4, `@medusajs/framework` (framework, types, utils, workflows-sdk, core-flows, modules-sdk)
- **Admin UI:** `@medusajs/dashboard` — React 18, Vite, TanStack Query, Radix UI, @medusajs/ui
- **Docs/Next.js:** `www/` — Next.js 15.3.x, nhiều app (book, user-guide, api-reference, bloom, cloud, resources, ui)
- **Test:** Jest 29.7 (backend/core), Vitest 3.x (admin/frontend)
- **Format/Lint:** Prettier (no semicolons, double quotes, 2 spaces), ESLint

---

## Critical Implementation Rules

### Quy tắc TypeScript / Code style

- **Đặt tên file:** kebab-case (vd: `define-config.ts`).
- **Types/Classes:** PascalCase. **Functions/Variables:** camelCase. **Constants:** SCREAMING_SNAKE_CASE. **DB fields:** snake_case.
- **Export:** Barrel `export * from`, named re-exports khi cần.
- **Arrow functions:** Luôn dùng dấu ngoặc cho tham số: `(x) => ...`.

### Pattern Module (services)

- Service kế thừa `MedusaService<T>` với model types; inject dependencies qua constructor.
- **Decorators bắt buộc:**
  - `@InjectManager()` — dùng trên public methods (inject entity manager).
  - `@InjectTransactionManager()` — dùng trên protected methods (transaction).
  - `@MedusaContext()` — tham số context: `@MedusaContext() sharedContext: Context = {}`.
  - `@EmitEvents()` — emit domain events sau thao tác.
- Public method gọi protected method `*_` (vd: `deleteOrders` → `deleteOrders_`); logic DB/transaction nằm trong method `_`.

### Pattern API route

- Export named: `GET`, `POST`, `PUT`, `DELETE`, `PATCH`.
- Request: `AuthenticatedMedusaRequest<T>` hoặc `MedusaRequest<T>`; Response: `MedusaResponse<T>`.
- Dependencies: `req.scope`; workflows từ `@medusajs/core-flows`; chạy workflow qua `req.scope` (vd: `deleteOrderWorkflow(req.scope).run({ input })`).
- Filter/pagination/fields: `req.filterableFields`, `req.queryConfig.pagination`, `req.queryConfig.fields`.
- Resolve query: `req.scope.resolve(ContainerRegistrationKeys.QUERY)`.

### Pattern Workflow

- **Step:** `createStep(id, mainAction, compensationAction?)`; trả về `StepResponse(result, compensationData)`; compensation dùng để rollback.
- **Workflow:** `createWorkflow(id, fn)`; `WorkflowData<T>` cho input, `WorkflowResponse<T>` cho output; chain steps, `transform()`, `when()`, `parallelize()`; query: `useQueryGraphStep()`; events: `createHook()`.
- Resolve module trong step: `container.resolve<IModuleService>(Modules.XXX)`.

### Xử lý lỗi

- Luôn dùng `new MedusaError(type, message)` từ `@medusajs/framework/utils`.
- Loại thường dùng: `NOT_FOUND`, `INVALID_DATA`, `NOT_ALLOWED`.
- Validate input sớm trong service và workflow step; dùng `validateEmail()` và utils tương tự khi có.

### Import chuẩn

- Path aliases (tsconfig): `@models`, `@types`, `@services`, `@repositories`, `@utils`.
- Framework: `InjectManager`, `MedusaContext`, `MedusaError`, `MedusaService`, `EmitEvents`, `Modules` từ `@medusajs/framework/utils`; types từ `@medusajs/framework/types`; workflows từ `@medusajs/framework/workflows-sdk`; core-flows từ `@medusajs/core-flows`; HTTP từ `@medusajs/framework/http`.

### Testing

- Unit test: trong `__tests__/` cạnh source; extension `.spec.ts` hoặc `.test.ts`; `describe`/`it`.
- Integration: `packages/*/integration-tests/__tests__/`; dùng test runner và DB setup của project.
- Backend: Jest; Admin: Vitest.

### Quy tắc “không được bỏ qua”

- Không throw Error thông thường — luôn `MedusaError`.
- API handler không gọi trực tiếp repository — dùng workflow hoặc service từ scope.
- Workflow step có side effect cần compensation khi rollback.
- Admin dashboard: dùng @medusajs/ui và design-system; không tự tạo component trùng chức năng có sẵn.

---

## Cấu trúc repo (tham chiếu nhanh)

- `packages/medusa/` — package chính, API routes trong `src/api/`.
- `packages/core/` — framework, types, utils, workflows-sdk, core-flows, modules-sdk.
- `packages/modules/` — product, order, cart, customer, payment, promotion, inventory, …; `providers/` cho file, auth, notification, payment, v.v.
- `packages/admin/dashboard/` — React admin (Vite).
- `packages/cli/` — medusa-cli, create-medusa-app, medusa-dev-cli.
- `www/` — site tài liệu (Next.js), nhiều app con.
- `integration-tests/` — http, api, modules.

---

_Lần cập nhật context: 2026-03-19. Khi thêm tính năng hoặc đổi convention, cập nhật file này để agent luôn bám đúng chuẩn project._

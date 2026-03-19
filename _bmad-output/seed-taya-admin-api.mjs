/**
 * Seed dữ liệu Taya vào Medusa qua Admin API.
 * Chạy khi backend (my-store) đang chạy: node _bmad-output/seed-taya-admin-api.mjs
 * Cần: ADMIN_EMAIL, ADMIN_PASSWORD (admin đã tạo khi setup), BASE_URL (mặc định http://localhost:9000).
 *
 * Luồng: XÓA HẾT (products → collections → categories) rồi TẠO LẠI:
 * - Product Categories (cấp 1–2), Collection "Taya Nổi bật", Products có variant + giá VND.
 */

const BASE_URL = process.env.BASE_URL || "http://localhost:9000";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "hieu.tran@slwtechnology.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "24011991@Hhm";
const CURRENCY = process.env.CURRENCY || "vnd";

let token = null;

async function fetchApi(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };
  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status} ${path}: ${text}`);
  }
  return res.json();
}

async function login() {
  const body = await fetchApi("/auth/user/emailpass", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  });
  token = body.token;
  if (!token) throw new Error("Login failed: no token. Check ADMIN_EMAIL / ADMIN_PASSWORD.");
  console.log("Đăng nhập admin thành công.");
}

function slug(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

// --- Categories (name, handle, parent_category_id)
const categoriesFlat = [
  { name: "Saffron", handle: "saffron" },
  { name: "Mỹ Phẩm", handle: "my-pham" },
  { name: "Kem chống nắng", handle: "kem-chong-nang", parentHandle: "my-pham" },
  { name: "Serum B5", handle: "serum-b5", parentHandle: "my-pham" },
  { name: "Bột rửa mặt", handle: "bot-rua-mat", parentHandle: "my-pham" },
  { name: "Mash", handle: "mash", parentHandle: "my-pham" },
  { name: "Xịt khoáng 3in1", handle: "xit-khoang-3in1", parentHandle: "my-pham" },
  { name: "Quà doanh nghiệp", handle: "qua-doanh-nghiep" },
  { name: "Quà Trung Thu", handle: "qua-trung-thu", parentHandle: "qua-doanh-nghiep" },
  { name: "Quà Tết", handle: "qua-tet", parentHandle: "qua-doanh-nghiep" },
  { name: "Quà theo nhu cầu", handle: "qua-theo-nhu-cau", parentHandle: "qua-doanh-nghiep" },
  { name: "Ngân sách dưới 500k", handle: "ngan-sach-duoi-500k", parentHandle: "qua-theo-nhu-cau" },
  { name: "Ngân sách 500-1000k", handle: "ngan-sach-500-1000k", parentHandle: "qua-theo-nhu-cau" },
  { name: "Ngân sách trên 1000k", handle: "ngan-sach-tren-1000k", parentHandle: "qua-theo-nhu-cau" },
  { name: "Nông sản Việt", handle: "nong-san-viet" },
  { name: "Mật ong rừng", handle: "mat-ong-rung", parentHandle: "nong-san-viet" },
  { name: "Hạt điều", handle: "hat-dieu", parentHandle: "nong-san-viet" },
  { name: "Hạt macca", handle: "hat-macca", parentHandle: "nong-san-viet" },
  { name: "Dừa sấy", handle: "dua-say", parentHandle: "nong-san-viet" },
  { name: "Trái cây sấy dẻo", handle: "trai-cay-say-deo", parentHandle: "nong-san-viet" },
];

// --- Sản phẩm mẫu: { title, handle, categoryHandle, priceVND, description? }
const productsData = [
  { title: "Saffron Taya cao cấp", categoryHandle: "saffron", priceVND: 850000 },
  { title: "Kem chống nắng Taya SPF50", categoryHandle: "kem-chong-nang", priceVND: 320000 },
  { title: "Serum B5 dưỡng ẩm", categoryHandle: "serum-b5", priceVND: 280000 },
  { title: "Bột rửa mặt Taya", categoryHandle: "bot-rua-mat", priceVND: 150000 },
  { title: "Mash đất sét Taya", categoryHandle: "mash", priceVND: 180000 },
  { title: "Xịt khoáng 3in1 Taya", categoryHandle: "xit-khoang-3in1", priceVND: 120000 },
  { title: "Hộp quà Trung Thu 2 bánh", categoryHandle: "qua-trung-thu", priceVND: 250000 },
  { title: "Hộp quà Trung Thu 4 bánh", categoryHandle: "qua-trung-thu", priceVND: 450000 },
  { title: "Hộp quà Trung Thu 6 bánh", categoryHandle: "qua-trung-thu", priceVND: 650000 },
  { title: "Giỏ quà Tết cao cấp", categoryHandle: "qua-tet", priceVND: 1200000 },
  { title: "Quà doanh nghiệp dưới 500k", categoryHandle: "ngan-sach-duoi-500k", priceVND: 450000 },
  { title: "Quà doanh nghiệp 500-1000k", categoryHandle: "ngan-sach-500-1000k", priceVND: 750000 },
  { title: "Mật ong rừng nguyên chất", categoryHandle: "mat-ong-rung", priceVND: 380000 },
  { title: "Hạt điều rang Taya", categoryHandle: "hat-dieu", priceVND: 220000 },
  { title: "Hạt macca Úc", categoryHandle: "hat-macca", priceVND: 420000 },
  { title: "Dừa sấy giòn", categoryHandle: "dua-say", priceVND: 95000 },
  { title: "Xoài sấy dẻo", categoryHandle: "trai-cay-say-deo", priceVND: 85000 },
  { title: "Mít sấy dẻo", categoryHandle: "trai-cay-say-deo", priceVND: 78000 },
];

async function getAllProducts() {
  const list = [];
  let offset = 0;
  const limit = 100;
  while (true) {
    const { products, count } = await fetchApi(`/admin/products?limit=${limit}&offset=${offset}`);
    list.push(...(products || []));
    if (!products?.length || list.length >= count) break;
    offset += limit;
  }
  return list;
}

async function getAllCollections() {
  const list = [];
  let offset = 0;
  const limit = 100;
  while (true) {
    const { collections, count } = await fetchApi(`/admin/collections?limit=${limit}&offset=${offset}`);
    list.push(...(collections || []));
    if (!collections?.length || list.length >= count) break;
    offset += limit;
  }
  return list;
}

async function getAllProductCategories() {
  const list = [];
  let offset = 0;
  const limit = 100;
  while (true) {
    const { product_categories, count } = await fetchApi(`/admin/product-categories?limit=${limit}&offset=${offset}`);
    list.push(...(product_categories || []));
    if (!product_categories?.length || list.length >= count) break;
    offset += limit;
  }
  return list;
}

async function deleteAllProducts() {
  const products = await getAllProducts();
  const ids = products.map((p) => p.id).filter(Boolean);
  if (ids.length === 0) {
    console.log("Không có product nào để xóa.");
    return;
  }
  await fetchApi("/admin/products/batch", {
    method: "POST",
    body: JSON.stringify({ delete: ids }),
  });
  console.log("Đã xóa", ids.length, "product.");
}

async function deleteAllCollections() {
  const collections = await getAllCollections();
  for (const c of collections) {
    await fetchApi(`/admin/collections/${c.id}`, { method: "DELETE" });
  }
  if (collections.length) console.log("Đã xóa", collections.length, "collection.");
}

async function deleteAllProductCategories() {
  let list = await getAllProductCategories();
  let deleted = 0;
  while (list.length > 0) {
    const parentIds = new Set(list.map((c) => c.parent_category_id).filter(Boolean));
    const leaves = list.filter((c) => !parentIds.has(c.id));
    if (leaves.length === 0) break;
    for (const cat of leaves) {
      await fetchApi(`/admin/product-categories/${cat.id}`, { method: "DELETE" });
      deleted++;
    }
    list = list.filter((c) => !leaves.some((l) => l.id === c.id));
  }
  if (deleted) console.log("Đã xóa", deleted, "product category.");
}

async function getSalesChannelId() {
  try {
    const { sales_channels } = await fetchApi("/admin/sales-channels?limit=1");
    return sales_channels?.[0]?.id ?? null;
  } catch (e) {
    console.warn("Không lấy được sales channel:", e.message);
    return null;
  }
}

async function createCategories() {
  const byHandle = {};
  for (const c of categoriesFlat) {
    const parentId = c.parentHandle ? byHandle[c.parentHandle]?.id : null;
    const { product_category } = await fetchApi("/admin/product-categories", {
      method: "POST",
      body: JSON.stringify({
        name: c.name,
        handle: c.handle,
        parent_category_id: parentId ?? null,
        is_active: true,
      }),
    });
    byHandle[c.handle] = product_category;
  }
  console.log("Đã tạo", categoriesFlat.length, "category.");
  return byHandle;
}

async function createCollection(title, handle) {
  const { collection } = await fetchApi("/admin/collections", {
    method: "POST",
    body: JSON.stringify({ title, handle: handle || slug(title) }),
  });
  return collection;
}

async function createProduct(payload) {
  const { product } = await fetchApi("/admin/products", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return product;
}

async function addProductsToCollection(collectionId, productIds) {
  await fetchApi(`/admin/collections/${collectionId}/products`, {
    method: "POST",
    body: JSON.stringify({ add: productIds, remove: [] }),
  });
}

async function run() {
  console.log("BASE_URL:", BASE_URL);
  await login();

  console.log("\n--- Xóa dữ liệu cũ ---");
  await deleteAllProducts();
  await deleteAllCollections();
  await deleteAllProductCategories();

  console.log("\n--- Tạo lại dữ liệu Taya ---");
  const salesChannelId = await getSalesChannelId();
  const salesChannels = salesChannelId ? [{ id: salesChannelId }] : [];

  const categoryByHandle = await createCategories();

  const featuredCollection = await createCollection("Taya Nổi bật", "taya-noi-bat");
  const productIdsForFeatured = [];

  for (const p of productsData) {
    const categoryId = categoryByHandle[p.categoryHandle]?.id ?? null;
    const payload = {
      title: p.title,
      handle: slug(p.title),
      description: p.description || `Sản phẩm ${p.title} - Thương hiệu Taya.`,
      status: "published",
      options: [{ title: "Loại", values: ["Mặc định"] }],
      variants: [
        {
          title: "Default",
          prices: [{ currency_code: CURRENCY, amount: Math.round(p.priceVND) }],
          manage_inventory: false,
          options: { Loại: "Mặc định" },
        },
      ],
      ...(categoryId && { categories: [{ id: categoryId }] }),
      ...(salesChannels.length && { sales_channels: salesChannels }),
    };
    const product = await createProduct(payload);
    productIdsForFeatured.push(product.id);
  }

  await addProductsToCollection(featuredCollection.id, productIdsForFeatured);
  console.log("Đã tạo", productsData.length, "sản phẩm và gán vào collection Featured (Taya Nổi bật).");

  console.log("\nSeed xong. Kiểm tra Admin và Storefront:");
  console.log("  Admin: " + BASE_URL + "/app");
  console.log("  Storefront: trang chủ (Featured) và Categories sẽ có dữ liệu Taya.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

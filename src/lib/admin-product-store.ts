import { promises as fs } from "node:fs";
import path from "node:path";

import { getAdminPassword } from "@/lib/admin-auth";
import type {
  BrandSiteSettings,
  CreateProductPayload,
  LiveActivityEntry,
  ProductAdminResponse,
  ProductAdminStore,
  ProductCategory,
  ProductItem,
  ProductSize,
  ProductStatus,
} from "@/lib/product-types";
import {
  baseProducts,
  brandProfile,
  categoryLabels,
  defaultSiteSettings,
} from "@/lib/site-data";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "product-admin-store.json");

const DEFAULT_STORE: ProductAdminStore = {
  managedProducts: [],
  productOverrides: [],
  hiddenProductSlugs: [],
  productAnalytics: {},
  customCategories: [],
  selectedBrandLogo: brandProfile.defaultLogo,
  siteSettings: defaultSiteSettings,
  adminPassword: getAdminPassword(),
  liveMetrics: {
    siteVisits: 148,
    whatsappClicks: 36,
  },
  liveActivity: [],
};

// Global memory cache fallback for Vercel serverless read-only environments
declare global {
  // eslint-disable-next-line no-var
  var __sgcMemoryStore: ProductAdminStore | undefined;
}

export async function readStore(): Promise<ProductAdminStore> {
  if (globalThis.__sgcMemoryStore) {
    return globalThis.__sgcMemoryStore;
  }

  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<ProductAdminStore>;
    const hydrated: ProductAdminStore = {
      managedProducts: parsed.managedProducts ?? [],
      productOverrides: parsed.productOverrides ?? [],
      hiddenProductSlugs: parsed.hiddenProductSlugs ?? [],
      productAnalytics: parsed.productAnalytics ?? {},
      customCategories: parsed.customCategories ?? [],
      selectedBrandLogo: parsed.selectedBrandLogo || brandProfile.defaultLogo,
      siteSettings: {
        ...defaultSiteSettings,
        ...(parsed.siteSettings ?? {}),
      },
      adminPassword: parsed.adminPassword || getAdminPassword(),
      liveMetrics: parsed.liveMetrics ?? { siteVisits: 148, whatsappClicks: 36 },
      liveActivity: parsed.liveActivity ?? [],
    };
    globalThis.__sgcMemoryStore = hydrated;
    return hydrated;
  } catch {
    const clone = JSON.parse(JSON.stringify(DEFAULT_STORE)) as ProductAdminStore;
    globalThis.__sgcMemoryStore = clone;
    return clone;
  }
}

async function writeStore(store: ProductAdminStore): Promise<void> {
  globalThis.__sgcMemoryStore = store;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(STORE_PATH, JSON.stringify(store, null, 2), "utf-8");
  } catch {
    // In serverless environments where disk is read-only, globalThis.__sgcMemoryStore preserves runtime state
  }
}

function slugify(value: string): string {
  const base = value
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .slice(0, 60);
  return base || `item-${Date.now()}`;
}

export async function getAllMergedProducts(): Promise<{
  all: ProductItem[];
  store: ProductAdminStore;
}> {
  const store = await readStore();
  const overridesMap = new Map(
    store.productOverrides
      .filter((o): o is Partial<ProductItem> & { slug: string } => Boolean(o.slug))
      .map((o) => [o.slug, o]),
  );

  const mergedBase = baseProducts.map((item) => {
    const override = overridesMap.get(item.slug);
    const analytics = store.productAnalytics[item.slug] ?? item.analytics;
    const isHidden = store.hiddenProductSlugs.includes(item.slug);
    const merged: ProductItem = {
      ...item,
      ...override,
      contactWhatsapp:
        override?.contactWhatsapp ||
        store.siteSettings.whatsapp ||
        item.contactWhatsapp,
      analytics,
      status: isHidden ? "archived" : (override?.status ?? item.status),
    };
    return merged;
  });

  const managedWithAnalytics = store.managedProducts.map((item) => {
    const isHidden = store.hiddenProductSlugs.includes(item.slug);
    return {
      ...item,
      contactWhatsapp:
        item.contactWhatsapp || store.siteSettings.whatsapp || brandProfile.whatsapp,
      analytics: store.productAnalytics[item.slug] ?? item.analytics,
      status: isHidden ? ("archived" as const) : item.status,
    };
  });

  return {
    all: [...managedWithAnalytics, ...mergedBase],
    store,
  };
}

export async function getAdminProductResponse(): Promise<ProductAdminResponse> {
  const { all, store } = await getAllMergedProducts();

  const visibleProducts = all.filter((p) => p.status === "published");
  const hiddenProducts = all.filter((p) => p.status !== "published");

  const totalViews = all.reduce((sum, p) => sum + (p.analytics?.views ?? 0), 0);
  const totalOrders = all.reduce((sum, p) => sum + (p.analytics?.orders ?? 0), 0);
  const lowStockCount = all.filter((p) => p.stockCount <= 5).length;

  return {
    visibleProducts,
    hiddenProducts,
    customCategories: store.customCategories,
    selectedBrandLogo: store.selectedBrandLogo || brandProfile.defaultLogo,
    siteSettings: store.siteSettings || defaultSiteSettings,
    currentPasswordHint: store.adminPassword || getAdminPassword(),
    liveActivity: (store.liveActivity || []).slice(0, 25),
    stats: {
      totalProducts: all.length,
      publishedCount: visibleProducts.length,
      hiddenCount: hiddenProducts.length,
      totalViews,
      totalOrders,
      lowStockCount,
      siteVisits: store.liveMetrics?.siteVisits ?? totalViews,
      whatsappClicks: store.liveMetrics?.whatsappClicks ?? totalOrders,
    },
  };
}

export async function createManagedProduct(
  payload: CreateProductPayload,
): Promise<ProductAdminResponse> {
  const store = await readStore();
  const rawSlug = slugify(payload.titleEn || payload.title);
  const uniqueSlug = `${rawSlug}-${Math.random().toString(36).slice(2, 6)}`;
  const primaryImage =
    payload.imageUrls[0] ||
    "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85";

  const discountPct =
    payload.oldPrice && payload.oldPrice > payload.price
      ? Math.round(((payload.oldPrice - payload.price) / payload.oldPrice) * 100)
      : 0;

  const newProduct: ProductItem = {
    slug: uniqueSlug,
    title: payload.title,
    titleEn: payload.titleEn || payload.title,
    category: payload.category,
    categoryLabel:
      categoryLabels[payload.category] ||
      store.customCategories.find((c) => c.value === payload.category)?.label ||
      "أزياء نسائية",
    collectionName: payload.collectionName || "كولكشن سارة الجديد",
    price: Number(payload.price) || 0,
    oldPrice: payload.oldPrice ? Number(payload.oldPrice) : undefined,
    discountBadge:
      payload.discountBadge ||
      (discountPct > 0 ? `خصم ${discountPct}%` : "وصل حديثاً"),
    sizes: payload.sizes?.length
      ? payload.sizes
      : (["S", "M", "L"] as ProductSize[]),
    colors: payload.colors?.length
      ? payload.colors
      : [
          { name: "وردي بلاش", hex: "#f48fb1" },
          { name: "لافندر", hex: "#c59bf0" },
        ],
    fabric: payload.fabric || "قطن ناعم عالي الجودة",
    stockCount: Number(payload.stockCount) || 10,
    inStock: (Number(payload.stockCount) || 10) > 0,
    isNewArrival: payload.isNewArrival ?? true,
    isBestSeller: payload.isBestSeller ?? false,
    isFeatured3D: payload.isFeatured3D ?? true,
    description: payload.description || "",
    image: primaryImage,
    gallery: payload.imageUrls.length ? payload.imageUrls : [primaryImage],
    status: payload.status ?? "published",
    source: "managed",
    contactWhatsapp:
      payload.contactWhatsapp ||
      store.siteSettings.whatsapp ||
      brandProfile.whatsapp,
    analytics: { views: 1, orders: 0 },
    updatedAt: new Date().toISOString(),
  };

  store.managedProducts.unshift(newProduct);
  await writeStore(store);
  return getAdminProductResponse();
}

export async function updateProductBySlug(
  slug: string,
  updates: Partial<ProductItem>,
): Promise<ProductAdminResponse> {
  const store = await readStore();
  const managedIdx = store.managedProducts.findIndex((p) => p.slug === slug);

  if (managedIdx !== -1) {
    store.managedProducts[managedIdx] = {
      ...store.managedProducts[managedIdx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
  } else {
    const existingIdx = store.productOverrides.findIndex((o) => o.slug === slug);
    if (existingIdx !== -1) {
      store.productOverrides[existingIdx] = {
        ...store.productOverrides[existingIdx],
        ...updates,
        slug,
        updatedAt: new Date().toISOString(),
      };
    } else {
      store.productOverrides.push({
        ...updates,
        slug,
        updatedAt: new Date().toISOString(),
      });
    }
  }

  if (updates.status === "published") {
    store.hiddenProductSlugs = store.hiddenProductSlugs.filter((s) => s !== slug);
  } else if (updates.status === "archived") {
    if (!store.hiddenProductSlugs.includes(slug)) {
      store.hiddenProductSlugs.push(slug);
    }
  }

  await writeStore(store);
  return getAdminProductResponse();
}

export async function updateProductStatus(
  slug: string,
  status: ProductStatus,
): Promise<ProductAdminResponse> {
  return updateProductBySlug(slug, { status });
}

export async function deleteProductPermanently(
  slug: string,
): Promise<ProductAdminResponse> {
  const store = await readStore();
  store.managedProducts = store.managedProducts.filter((p) => p.slug !== slug);
  store.productOverrides = store.productOverrides.filter((o) => o.slug !== slug);
  if (!store.hiddenProductSlugs.includes(slug)) {
    store.hiddenProductSlugs.push(slug);
  }
  await writeStore(store);
  return getAdminProductResponse();
}

export async function setSelectedBrandLogo(
  logoPath: string,
): Promise<ProductAdminResponse> {
  const store = await readStore();
  store.selectedBrandLogo = logoPath;
  await writeStore(store);
  return getAdminProductResponse();
}

export async function updateBrandSiteSettings(
  partialSettings: Partial<BrandSiteSettings>,
): Promise<ProductAdminResponse> {
  const store = await readStore();
  store.siteSettings = {
    ...defaultSiteSettings,
    ...store.siteSettings,
    ...partialSettings,
  };
  await writeStore(store);
  return getAdminProductResponse();
}

export async function updateAdminStoredPassword(
  newPassword: string,
): Promise<ProductAdminResponse> {
  const store = await readStore();
  store.adminPassword = newPassword.trim();
  await writeStore(store);
  return getAdminProductResponse();
}

export async function addCustomCategory(
  label: string,
): Promise<ProductAdminResponse> {
  const store = await readStore();
  const value = slugify(label);
  if (!store.customCategories.some((c) => c.value === value)) {
    store.customCategories.push({ value, label });
    await writeStore(store);
  }
  return getAdminProductResponse();
}

export async function recordProductMetric(
  slug: string,
  metric: "views" | "orders",
  deviceInfo?: string,
): Promise<{ views: number; orders: number }> {
  const store = await readStore();
  const product =
    baseProducts.find((p) => p.slug === slug) ??
    store.managedProducts.find((p) => p.slug === slug);
  const base = product?.analytics ?? { views: 0, orders: 0 };

  const current = store.productAnalytics[slug] ?? { ...base };
  current[metric] = (current[metric] || 0) + 1;
  store.productAnalytics[slug] = current;

  if (!store.liveMetrics) {
    store.liveMetrics = { siteVisits: 148, whatsappClicks: 36 };
  }
  if (metric === "views") {
    store.liveMetrics.siteVisits += 1;
  } else {
    store.liveMetrics.whatsappClicks += 1;
  }

  const entry: LiveActivityEntry = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    type: metric === "orders" ? "whatsapp_click" : "view_product",
    label:
      metric === "orders"
        ? `طلب / ضغطة واتساب على: ${product?.title || slug}`
        : `مشاهدة موديل: ${product?.title || slug}`,
    path: `/#${slug}`,
    device: deviceInfo || "متصفح ويب / موبايل",
    createdAt: new Date().toISOString(),
  };

  store.liveActivity = [entry, ...(store.liveActivity || [])].slice(0, 40);
  await writeStore(store);
  return current;
}

export async function resetLiveAnalytics(): Promise<ProductAdminResponse> {
  const store = await readStore();
  store.liveMetrics = { siteVisits: 0, whatsappClicks: 0 };
  store.liveActivity = [];
  store.productAnalytics = {};
  await writeStore(store);
  return getAdminProductResponse();
}

export async function importProductsFromRows(
  rows: Record<string, unknown>[],
): Promise<ProductAdminResponse> {
  for (const row of rows) {
    const title = String(row.title || row.name || row["الاسم"] || "").trim();
    if (!title) continue;

    const categoryRaw = String(
      row.category || row["القسم"] || "dresses",
    ).trim() as ProductCategory;
    const price = Number(row.price || row["السعر"] || 850);
    const oldPrice =
      row.oldPrice || row["السعر_قبل"]
        ? Number(row.oldPrice || row["السعر_قبل"])
        : undefined;
    const sizesStr = String(row.sizes || row["المقاسات"] || "S,M,L");
    const sizes = sizesStr
      .split(",")
      .map((s) => s.trim() as ProductSize)
      .filter(Boolean);
    const imageUrlsStr = String(
      row.imageUrls ||
        row.image ||
        row["الصور"] ||
        "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85",
    );

    await createManagedProduct({
      title,
      titleEn: String(row.titleEn || title),
      category: categoryLabels[categoryRaw] ? categoryRaw : "dresses",
      collectionName: String(
        row.collectionName || row["الكولكشن"] || "كولكشن سارة",
      ),
      price,
      oldPrice,
      sizes,
      colors: [
        { name: "وردي بلاش", hex: "#f48fb1" },
        { name: "لافندر", hex: "#c59bf0" },
      ],
      fabric: String(row.fabric || row["الخامة"] || "قطن ناعم ممتاز"),
      stockCount: Number(row.stockCount || row["المخزون"] || 15),
      description: String(
        row.description ||
          row["الوصف"] ||
          `${title} من براند Sarah Girls Community`,
      ),
      imageUrls: imageUrlsStr.split(",").map((u) => u.trim()),
      status: "published",
    });
  }
  return getAdminProductResponse();
}

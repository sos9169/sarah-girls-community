export type ProductStatus = "published" | "draft" | "archived";

export type ProductCategory =
  | "dresses"
  | "hoodies-streetwear"
  | "sets-coords"
  | "tops-blouses"
  | "skirts-pants"
  | "outerwear"
  | "accessories";

export type ProductSize = "XS" | "S" | "M" | "L" | "XL" | "XXL" | "One Size";

export interface ProductAnalytics {
  views: number;
  orders: number;
}

export interface ProductItem {
  slug: string;
  title: string;
  titleEn: string;
  category: ProductCategory;
  categoryLabel: string;
  collectionName: string;
  price: number;
  oldPrice?: number;
  discountBadge?: string;
  sizes: ProductSize[];
  colors: { name: string; hex: string }[];
  fabric: string;
  stockCount: number;
  inStock: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFeatured3D: boolean;
  description: string;
  image: string;
  gallery: string[];
  status: ProductStatus;
  source: "base" | "managed";
  contactWhatsapp: string;
  analytics: ProductAnalytics;
  updatedAt: string;
}

export interface CreateProductPayload {
  title: string;
  titleEn?: string;
  category: ProductCategory;
  collectionName: string;
  price: number;
  oldPrice?: number;
  discountBadge?: string;
  sizes: ProductSize[];
  colors: { name: string; hex: string }[];
  fabric: string;
  stockCount: number;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isFeatured3D?: boolean;
  description: string;
  imageUrls: string[];
  status?: ProductStatus;
  contactWhatsapp?: string;
}

export interface BrandSiteSettings {
  brandName: string;
  arabicName: string;
  tagline: string;
  heroBadge: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  promoBannerText: string;
  marqueeItems: string[];
  phone: string;
  whatsapp: string;
  tiktokUrl: string;
  tiktokHandle: string;
  facebookGroupUrl: string;
  facebookLabel: string;
  shippingNote: string;
  returnPolicyNote: string;
  workingHours: string;
}

export interface CustomerOrderRecord {
  id: string;
  productSlug: string;
  productTitle: string;
  price: number;
  size: string;
  color: string;
  quantity: number;
  customerName: string;
  customerPhone: string;
  customerCity: string;
  customerAddress: string;
  notes?: string;
  status: "new" | "confirmed" | "shipped" | "delivered" | "cancelled";
  createdAt: string;
}

export interface LiveActivityEntry {
  id: string;
  type: "visit" | "view_product" | "whatsapp_click" | "order";
  label: string;
  path: string;
  device: string;
  createdAt: string;
}

export interface ProductAdminStore {
  managedProducts: ProductItem[];
  productOverrides: Partial<ProductItem>[];
  hiddenProductSlugs: string[];
  productAnalytics: Record<string, ProductAnalytics>;
  customCategories: { value: string; label: string }[];
  selectedBrandLogo: string;
  siteSettings: BrandSiteSettings;
  adminPassword?: string;
  liveMetrics: {
    siteVisits: number;
    whatsappClicks: number;
  };
  liveActivity: LiveActivityEntry[];
}

export interface ProductAdminResponse {
  visibleProducts: ProductItem[];
  hiddenProducts: ProductItem[];
  customCategories: { value: string; label: string }[];
  selectedBrandLogo: string;
  siteSettings: BrandSiteSettings;
  currentPasswordHint: string;
  liveActivity: LiveActivityEntry[];
  stats: {
    totalProducts: number;
    publishedCount: number;
    hiddenCount: number;
    totalViews: number;
    totalOrders: number;
    lowStockCount: number;
    siteVisits: number;
    whatsappClicks: number;
  };
}

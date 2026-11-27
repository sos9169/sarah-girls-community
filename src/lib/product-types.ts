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

export interface ProductColorOption {
  name: string;
  nameEn?: string;
  hex: string;
}

export interface ProductItem {
  slug: string;
  title: string;
  titleEn: string;
  category: ProductCategory;
  categoryLabel: string;
  categoryLabelEn?: string;
  collectionName: string;
  collectionNameEn?: string;
  price: number;
  oldPrice?: number;
  discountBadge?: string;
  discountBadgeEn?: string;
  sizes: ProductSize[];
  colors: ProductColorOption[];
  fabric: string;
  fabricEn?: string;
  stockCount: number;
  inStock: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFeatured3D: boolean;
  description: string;
  descriptionEn?: string;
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
  collectionNameEn?: string;
  price: number;
  oldPrice?: number;
  discountBadge?: string;
  discountBadgeEn?: string;
  sizes: ProductSize[];
  colors: ProductColorOption[];
  fabric: string;
  fabricEn?: string;
  stockCount: number;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isFeatured3D?: boolean;
  description: string;
  descriptionEn?: string;
  imageUrls: string[];
  status?: ProductStatus;
  contactWhatsapp?: string;
}

export interface BrandSiteSettings {
  brandName: string;
  arabicName: string;
  tagline: string;
  taglineEn?: string;
  heroBadge: string;
  heroBadgeEn?: string;
  heroTitle: string;
  heroTitleEn?: string;
  heroHighlight: string;
  heroSubtitle: string;
  heroSubtitleEn?: string;
  promoBannerText: string;
  promoBannerTextEn?: string;
  marqueeItems: string[];
  phone: string;
  whatsapp: string;
  tiktokUrl: string;
  tiktokHandle: string;
  facebookGroupUrl: string;
  facebookLabel: string;
  shippingNote: string;
  shippingNoteEn?: string;
  returnPolicyNote: string;
  returnPolicyNoteEn?: string;
  workingHours: string;
  workingHoursEn?: string;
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
  customCategories: { value: string; label: string; labelEn?: string }[];
  selectedBrandLogo: string;
  siteSettings: BrandSiteSettings;
  adminPassword?: string;
  liveMetrics: {
    siteVisits: number;
    whatsappClicks: number;
  };
  liveActivity: LiveActivityEntry[];
  updatedAt?: string;
}

export interface ProductAdminResponse {
  visibleProducts: ProductItem[];
  hiddenProducts: ProductItem[];
  customCategories: { value: string; label: string; labelEn?: string }[];
  selectedBrandLogo: string;
  siteSettings: BrandSiteSettings;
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

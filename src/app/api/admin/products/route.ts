import { NextResponse } from "next/server";

import {
  addCustomCategory,
  createManagedProduct,
  deleteProductPermanently,
  getAdminProductResponse,
  resetLiveAnalytics,
  setSelectedBrandLogo,
  updateAdminStoredPassword,
  updateBrandSiteSettings,
  updateProductStatus,
} from "@/lib/admin-product-store";
import type {
  BrandSiteSettings,
  CreateProductPayload,
  ProductCategory,
  ProductSize,
  ProductStatus,
} from "@/lib/product-types";

export const runtime = "nodejs";

export async function GET() {
  const response = await getAdminProductResponse();
  return NextResponse.json({ ok: true, ...response });
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as Partial<CreateProductPayload>;

    if (!payload.title || !payload.title.trim()) {
      return NextResponse.json(
        { ok: false, error: "يرجى إدخال اسم الموديل" },
        { status: 400 },
      );
    }

    const created = await createManagedProduct({
      title: payload.title.trim(),
      titleEn: payload.titleEn?.trim() || payload.title.trim(),
      category: (payload.category as ProductCategory) || "dresses",
      collectionName: payload.collectionName || "كولكشن سارة الجديد",
      price: Number(payload.price) || 850,
      oldPrice: payload.oldPrice ? Number(payload.oldPrice) : undefined,
      discountBadge: payload.discountBadge,
      sizes: (payload.sizes as ProductSize[]) || ["S", "M", "L"],
      colors: payload.colors?.length
        ? payload.colors
        : [
            { name: "وردي بلاش", hex: "#f48fb1" },
            { name: "لافندر", hex: "#c59bf0" },
          ],
      fabric: payload.fabric || "قطن ناعم عالي الجودة",
      stockCount: Number(payload.stockCount ?? 15),
      isNewArrival: payload.isNewArrival ?? true,
      isBestSeller: payload.isBestSeller ?? false,
      isFeatured3D: payload.isFeatured3D ?? true,
      description: payload.description || "",
      imageUrls: payload.imageUrls?.length ? payload.imageUrls : [],
      status: payload.status || "published",
      contactWhatsapp: payload.contactWhatsapp,
    });

    return NextResponse.json({ ok: true, ...created });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "تعذر إضافة الموديل",
      },
      { status: 400 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      slug?: string;
      status?: ProductStatus;
      selectedBrandLogo?: string;
      siteSettings?: Partial<BrandSiteSettings>;
      newPassword?: string;
      newCategoryLabel?: string;
      resetAnalytics?: boolean;
    };

    if (body.resetAnalytics) {
      const response = await resetLiveAnalytics();
      return NextResponse.json({ ok: true, ...response });
    }

    if (body.newPassword && body.newPassword.trim().length >= 4) {
      const response = await updateAdminStoredPassword(body.newPassword);
      return NextResponse.json({ ok: true, ...response });
    }

    if (body.newCategoryLabel && body.newCategoryLabel.trim()) {
      const response = await addCustomCategory(body.newCategoryLabel.trim());
      return NextResponse.json({ ok: true, ...response });
    }

    if (body.siteSettings) {
      const response = await updateBrandSiteSettings(body.siteSettings);
      return NextResponse.json({ ok: true, ...response });
    }

    if (body.selectedBrandLogo) {
      const response = await setSelectedBrandLogo(body.selectedBrandLogo);
      return NextResponse.json({ ok: true, ...response });
    }

    const slug = (body.slug ?? "").trim();
    if (!slug) {
      return NextResponse.json(
        { ok: false, error: "Slug مطلوب" },
        { status: 400 },
      );
    }

    const response = await updateProductStatus(slug, body.status || "published");
    return NextResponse.json({ ok: true, ...response });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "تعذر تحديث البيانات",
      },
      { status: 400 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const body = (await request.json()) as { slug?: string };
    const slug = (body.slug ?? "").trim();
    if (!slug) {
      return NextResponse.json(
        { ok: false, error: "Slug مطلوب" },
        { status: 400 },
      );
    }

    const response = await deleteProductPermanently(slug);
    return NextResponse.json({ ok: true, ...response });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "تعذر حذف الموديل",
      },
      { status: 400 },
    );
  }
}

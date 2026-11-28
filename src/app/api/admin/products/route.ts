import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import {
  DurableStoreUnavailableError,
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
export const dynamic = "force-dynamic";

function noStoreJson(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0" },
  });
}

export async function GET() {
  const response = await getAdminProductResponse();
  return noStoreJson({ ok: true, ...response });
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as Partial<CreateProductPayload>;

    if (!payload.title || !payload.title.trim()) {
      return noStoreJson({ ok: false, error: "يرجى إدخال اسم الموديل" }, 400);
    }

    const created = await createManagedProduct({
      title: payload.title.trim(),
      titleEn: payload.titleEn?.trim() || payload.title.trim(),
      category: (payload.category as ProductCategory) || "dresses",
      collectionName: payload.collectionName || "كولكشن سارة الجديد",
      collectionNameEn: payload.collectionNameEn,
      price: Number(payload.price) || 850,
      oldPrice: payload.oldPrice ? Number(payload.oldPrice) : undefined,
      discountBadge: payload.discountBadge,
      discountBadgeEn: payload.discountBadgeEn,
      sizes: (payload.sizes as ProductSize[]) || ["S", "M", "L"],
      colors: payload.colors?.length
        ? payload.colors
        : [
            { name: "وردي بلاش", nameEn: "Blush Pink", hex: "#f48fb1" },
            { name: "لافندر", nameEn: "Lavender", hex: "#c59bf0" },
          ],
      fabric: payload.fabric || "قطن ناعم عالي الجودة",
      fabricEn: payload.fabricEn,
      stockCount: Number(payload.stockCount ?? 15),
      isNewArrival: payload.isNewArrival ?? true,
      isBestSeller: payload.isBestSeller ?? false,
      isFeatured3D: payload.isFeatured3D ?? true,
      description: payload.description || "",
      descriptionEn: payload.descriptionEn,
      imageUrls: payload.imageUrls?.length ? payload.imageUrls : [],
      status: payload.status || "published",
      contactWhatsapp: payload.contactWhatsapp,
    });

    revalidatePath("/", "layout");
    revalidatePath("/admin");
    return noStoreJson({ ok: true, ...created });
  } catch (error) {
    return noStoreJson(
      {
        ok: false,
        error: error instanceof Error ? error.message : "تعذر إضافة الموديل",
      },
      error instanceof DurableStoreUnavailableError ? 503 : 400,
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
      newCategoryLabelEn?: string;
      resetAnalytics?: boolean;
    };

    let response;
    if (body.resetAnalytics) {
      response = await resetLiveAnalytics();
    } else if (body.newPassword && body.newPassword.trim().length >= 4) {
      response = await updateAdminStoredPassword(body.newPassword);
    } else if (body.newCategoryLabel && body.newCategoryLabel.trim()) {
      response = await addCustomCategory(
        body.newCategoryLabel.trim(),
        body.newCategoryLabelEn?.trim(),
      );
    } else if (body.siteSettings) {
      response = await updateBrandSiteSettings(body.siteSettings);
    } else if (body.selectedBrandLogo) {
      response = await setSelectedBrandLogo(body.selectedBrandLogo);
    } else {
      const slug = (body.slug ?? "").trim();
      if (!slug) {
        return noStoreJson({ ok: false, error: "Slug مطلوب" }, 400);
      }
      response = await updateProductStatus(slug, body.status || "published");
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin");
    return noStoreJson({ ok: true, ...response });
  } catch (error) {
    return noStoreJson(
      {
        ok: false,
        error: error instanceof Error ? error.message : "تعذر تحديث البيانات",
      },
      error instanceof DurableStoreUnavailableError ? 503 : 400,
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const body = (await request.json()) as { slug?: string };
    const slug = (body.slug ?? "").trim();
    if (!slug) {
      return noStoreJson({ ok: false, error: "Slug مطلوب" }, 400);
    }

    const response = await deleteProductPermanently(slug);
    revalidatePath("/", "layout");
    revalidatePath("/admin");
    return noStoreJson({ ok: true, ...response });
  } catch (error) {
    return noStoreJson(
      {
        ok: false,
        error: error instanceof Error ? error.message : "تعذر حذف الموديل",
      },
      error instanceof DurableStoreUnavailableError ? 503 : 400,
    );
  }
}

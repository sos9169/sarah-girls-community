import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import {
  DurableStoreUnavailableError,
  getAllMergedProducts,
  updateProductBySlug,
} from "@/lib/admin-product-store";
import type { ProductItem } from "@/lib/product-types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: { slug: string } },
) {
  const { all } = await getAllMergedProducts();
  const product = all.find((item) => item.slug === context.params.slug);
  if (!product) {
    return NextResponse.json(
      { ok: false, error: "الموديل غير موجود" },
      { status: 404 },
    );
  }
  return NextResponse.json(
    { ok: true, product },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function PUT(
  request: Request,
  context: { params: { slug: string } },
) {
  try {
    const updates = (await request.json()) as Partial<ProductItem>;
    const response = await updateProductBySlug(context.params.slug, updates);
    revalidatePath("/", "layout");
    revalidatePath("/admin");
    return NextResponse.json(
      { ok: true, ...response },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "تعذر تعديل الموديل",
      },
      { status: error instanceof DurableStoreUnavailableError ? 503 : 400 },
    );
  }
}

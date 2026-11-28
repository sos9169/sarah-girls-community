import { NextResponse } from "next/server";

import {
  DurableStoreUnavailableError,
  recordProductMetric,
} from "@/lib/admin-product-store";

export const runtime = "nodejs";

export async function POST(
  request: Request,
  context: { params: { slug: string } },
) {
  try {
    const body = (await request.json()) as { metric?: "views" | "orders" };
    const metric = body.metric === "orders" ? "orders" : "views";
    const analytics = await recordProductMetric(context.params.slug, metric);
    return NextResponse.json({ ok: true, analytics });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "تعذر تسجيل التفاعل" },
      { status: error instanceof DurableStoreUnavailableError ? 503 : 400 },
    );
  }
}

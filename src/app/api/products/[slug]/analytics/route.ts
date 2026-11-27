import { NextResponse } from "next/server";

import { recordProductMetric } from "@/lib/admin-product-store";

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
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}

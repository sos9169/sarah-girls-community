import { NextResponse } from "next/server";

import {
  DurableStoreUnavailableError,
  recordLiveEvent,
} from "@/lib/admin-product-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function detectDevice(userAgent: string): string {
  const ua = userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return "iPhone / iOS";
  if (/android/.test(ua)) return "Android Mobile";
  if (/windows/.test(ua)) return "Windows PC";
  if (/macintosh|mac os/.test(ua)) return "Mac";
  return "متصفح ويب";
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      type?: "visit" | "view_product" | "whatsapp_click" | "order";
      slug?: string;
      label?: string;
      path?: string;
    };

    const ua = request.headers.get("user-agent") || "";
    const device = detectDevice(ua);

    const allowedTypes = ["visit", "view_product", "whatsapp_click", "order"] as const;
    const type = allowedTypes.includes(body.type as (typeof allowedTypes)[number]) ? body.type as (typeof allowedTypes)[number] : "visit";
    await recordLiveEvent({
      type,
      slug: body.slug,
      label: body.label,
      path: body.path || "/",
      device,
    });

    return NextResponse.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "تعذر تسجيل النشاط" },
      { status: error instanceof DurableStoreUnavailableError ? 503 : 400 },
    );
  }
}

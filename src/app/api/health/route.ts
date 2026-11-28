import { NextResponse } from "next/server";

import { getAdminProductResponse } from "@/lib/admin-product-store";
import { isCloudKvConfigured } from "@/lib/cloud-kv";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SERVER_STARTED_AT = Date.now();

export async function GET() {
  const start = performance.now();
  try {
    const storeData = await getAdminProductResponse();
    const latencyMs = Number((performance.now() - start).toFixed(2));
    const storageReady = !process.env.VERCEL || isCloudKvConfigured();

    return NextResponse.json({
      ok: true,
      service: "sarah-girls-community",
      version: "1.0.0",
      status: storageReady ? "healthy" : "degraded",
      uptimeSeconds: Math.floor((Date.now() - SERVER_STARTED_AT) / 1000),
      latencyMs,
      timestamp: new Date().toISOString(),
      storage: storageReady ? "persistent" : "not_configured",
      metrics: {
        totalProducts: storeData.stats.totalProducts,
        publishedProducts: storeData.stats.publishedCount,
        totalViews: storeData.stats.totalViews,
        totalOrders: storeData.stats.totalOrders,
        lowStockAlerts: storeData.stats.lowStockCount,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        service: "sarah-girls-community",
        status: "degraded",
        error: error instanceof Error ? error.message : "Health check failed",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}

import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

import { getAdminProductResponse, readStore } from "@/lib/admin-product-store";
import { defaultSiteSettings } from "@/lib/site-data";

export const runtime = "nodejs";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "product-admin-store.json");
const SNAPSHOT_PATH = path.join(DATA_DIR, "product-admin-store.snapshot.json");

export async function GET() {
  try {
    const stat = await fs.stat(SNAPSHOT_PATH);
    return NextResponse.json({
      ok: true,
      hasSnapshot: true,
      snapshotUpdatedAt: stat.mtime.toISOString(),
    });
  } catch {
    return NextResponse.json({
      ok: true,
      hasSnapshot: false,
      snapshotUpdatedAt: null,
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      action?: "create_snapshot" | "restore_snapshot" | "factory_reset";
    };

    await fs.mkdir(DATA_DIR, { recursive: true });

    if (body.action === "create_snapshot") {
      const current = await readStore();
      await fs.writeFile(
        SNAPSHOT_PATH,
        JSON.stringify(current, null, 2),
        "utf-8",
      );
      return NextResponse.json({
        ok: true,
        message: "تم حفظ نقطة استعادة (Snapshot) بنجاح ✓",
        snapshotUpdatedAt: new Date().toISOString(),
      });
    }

    if (body.action === "restore_snapshot") {
      const raw = await fs.readFile(SNAPSHOT_PATH, "utf-8");
      const snapshot = JSON.parse(raw);
      globalThis.__sgcMemoryStore = snapshot;
      await fs.writeFile(STORE_PATH, JSON.stringify(snapshot, null, 2), "utf-8");
      const response = await getAdminProductResponse();
      return NextResponse.json({
        ok: true,
        message: "تم عمل Rollback واستعادة آخر نسخة محفوظة بنجاح ✓",
        ...response,
      });
    }

    if (body.action === "factory_reset") {
      const current = await readStore();
      const cleanStore = {
        managedProducts: [],
        productOverrides: [],
        hiddenProductSlugs: [],
        productAnalytics: {},
        customCategories: [],
        selectedBrandLogo: "/logos/logo_concept_1_club.jpg",
        siteSettings: defaultSiteSettings,
        adminPassword: current.adminPassword || "241001",
        liveMetrics: { siteVisits: 0, whatsappClicks: 0 },
        liveActivity: [],
      };
      globalThis.__sgcMemoryStore = cleanStore;
      await fs.writeFile(
        STORE_PATH,
        JSON.stringify(cleanStore, null, 2),
        "utf-8",
      );
      const response = await getAdminProductResponse();
      return NextResponse.json({
        ok: true,
        message: "تم عمل Rollback للوضع الافتراضي للبراند بنجاح ✓",
        ...response,
      });
    }

    return NextResponse.json(
      { ok: false, error: "إجراء غير معروف" },
      { status: 400 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "لا توجد نسخة احتياطية محفوظة للاستعادة",
      },
      { status: 400 },
    );
  }
}

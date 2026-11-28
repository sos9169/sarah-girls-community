import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

import { getAdminProductResponse, readStore } from "@/lib/admin-product-store";
import { defaultSiteSettings } from "@/lib/site-data";
import { kvGetJson, kvSetJson } from "@/lib/cloud-kv";
import { DurableStoreUnavailableError } from "@/lib/admin-product-store";

export const runtime = "nodejs";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "product-admin-store.json");
const SNAPSHOT_PATH = path.join(DATA_DIR, "product-admin-store.snapshot.json");
const CLOUD_STORE_KEY = "sarah_girls_community:store_v1";
const CLOUD_SNAPSHOT_KEY = "sarah_girls_community:snapshot_v1";

export async function GET() {
  const cloudSnapshot = await kvGetJson(CLOUD_SNAPSHOT_KEY);
  if (cloudSnapshot) return NextResponse.json({ ok: true, hasSnapshot: true, snapshotUpdatedAt: null });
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
      const cloudSnapshotSaved = await kvSetJson(CLOUD_SNAPSHOT_KEY, current);
      if (process.env.VERCEL && !cloudSnapshotSaved) {
        throw new DurableStoreUnavailableError();
      }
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
      const snapshot = await kvGetJson<Record<string, unknown>>(CLOUD_SNAPSHOT_KEY) ?? JSON.parse(await fs.readFile(SNAPSHOT_PATH, "utf-8"));
      const cloudStoreSaved = await kvSetJson(CLOUD_STORE_KEY, snapshot);
      if (process.env.VERCEL && !cloudStoreSaved) {
        throw new DurableStoreUnavailableError();
      }
      globalThis.__sgcMemoryStore = snapshot as unknown as import("@/lib/product-types").ProductAdminStore;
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
      const cloudStoreSaved = await kvSetJson(CLOUD_STORE_KEY, cleanStore);
      if (process.env.VERCEL && !cloudStoreSaved) {
        throw new DurableStoreUnavailableError();
      }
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
      { status: error instanceof DurableStoreUnavailableError ? 503 : 400 },
    );
  }
}

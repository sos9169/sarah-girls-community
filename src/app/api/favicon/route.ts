import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

import { readStore } from "@/lib/admin-product-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const store = await readStore();
    const logoRel = (store.selectedBrandLogo || "/logos/logo_concept_4_line_art.jpg")
      .replace(/^\/+/, "");
    const fullPath = path.join(process.cwd(), "public", logoRel);
    const bytes = await fs.readFile(fullPath);

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": logoRel.endsWith(".png") ? "image/png" : "image/jpeg",
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      },
    });
  } catch {
    const fallbackPath = path.join(
      process.cwd(),
      "public",
      "logos",
      "logo_concept_4_line_art.jpg",
    );
    const bytes = await fs.readFile(fallbackPath);
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      },
    });
  }
}

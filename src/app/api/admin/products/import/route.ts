import { NextResponse } from "next/server";
import * as XLSX from "xlsx";

import {
  DurableStoreUnavailableError,
  importProductsFromRows,
} from "@/lib/admin-product-store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "يرجى اختيار ملف CSV أو Excel صالح" },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      return NextResponse.json(
        { ok: false, error: "الملف فارغ" },
        { status: 400 },
      );
    }

    const worksheet = workbook.Sheets[firstSheetName];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet);
    const response = await importProductsFromRows(rows);

    return NextResponse.json({ ok: true, ...response });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "تعذر استيراد الملف",
      },
      { status: error instanceof DurableStoreUnavailableError ? 503 : 400 },
    );
  }
}

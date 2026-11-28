import { NextResponse } from "next/server";

export const runtime = "nodejs";

const FASHION_GLOSSARY: Record<string, string> = {
  "فستان": "Dress",
  "هودي": "Hoodie",
  "طقم": "Co-ord Set",
  "بلوزة": "Blouse",
  "كارديجان": "Cardigan",
  "جيبة": "Skirt",
  "بنطلون": "Pants",
  "جاكيت": "Jacket",
  "جاكت": "Jacket",
  "جلد": "Leather",
  "شنطة": "Bag",
  "قطن": "Cotton",
  "ساتان": "Satin",
  "حرير": "Silk",
  "تريكو": "Knit",
  "مخمل": "Velvet",
  "أوفرسايز": "Oversized",
  "كولكشن": "Collection",
  "سارة": "Sarah",
  "كاجوال": "Casual",
  "سهرة": "Evening",
};

async function translateArToEn(text: string): Promise<string> {
  const clean = text.trim();
  if (!clean) return "";

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=ar&tl=en&dt=t&q=${encodeURIComponent(clean)}`;
    const res = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const json = (await res.json()) as unknown[];
      const blocks = Array.isArray(json[0]) ? json[0] : [];
      const translated = blocks
        .map((chunk) => (Array.isArray(chunk) ? String(chunk[0] || "") : ""))
        .join("")
        .trim();
      if (translated) return translated;
    }
  } catch {
    // fallback below
  }

  let result = clean;
  for (const [ar, en] of Object.entries(FASHION_GLOSSARY)) {
    result = result.replaceAll(ar, en);
  }
  return result;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      title?: string;
      collectionName?: string;
      fabric?: string;
      description?: string;
      discountBadge?: string;
      text?: string;
    };

    if (body.text) {
      const translated = await translateArToEn(body.text);
      return NextResponse.json({ ok: true, translated });
    }

    const [titleEn, collectionNameEn, fabricEn, descriptionEn, discountBadgeEn] =
      await Promise.all([
        translateArToEn(body.title || ""),
        translateArToEn(body.collectionName || ""),
        translateArToEn(body.fabric || ""),
        translateArToEn(body.description || ""),
        translateArToEn(body.discountBadge || ""),
      ]);

    return NextResponse.json({
      ok: true,
      titleEn,
      collectionNameEn,
      fabricEn,
      descriptionEn,
      discountBadgeEn,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "تعذر الترجمة التلقائية" },
      { status: 400 },
    );
  }
}

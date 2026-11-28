"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import type {
  ProductCategory,
  ProductColorOption,
  ProductItem,
  ProductSize,
  ProductStatus,
} from "@/lib/product-types";
import { readApiJson } from "@/lib/client-api";
import {
  allProductSizes,
  brandProfile,
  categoryLabels,
  fashionColorPresets,
} from "@/lib/site-data";

export function AdminProductForm({
  initialProduct,
}: {
  initialProduct?: ProductItem;
}) {
  const router = useRouter();
  const isEditing = Boolean(initialProduct);

  const [title, setTitle] = useState(initialProduct?.title ?? "");
  const [titleEn, setTitleEn] = useState(initialProduct?.titleEn ?? "");
  const [category, setCategory] = useState<ProductCategory>(
    initialProduct?.category ?? "dresses",
  );
  const [collectionName, setCollectionName] = useState(
    initialProduct?.collectionName ?? "كولكشن سارة الجديد",
  );
  const [collectionNameEn, setCollectionNameEn] = useState(
    initialProduct?.collectionNameEn ?? "",
  );
  const [price, setPrice] = useState(String(initialProduct?.price ?? 950));
  const [oldPrice, setOldPrice] = useState(
    initialProduct?.oldPrice ? String(initialProduct.oldPrice) : "1200",
  );
  const [sizes, setSizes] = useState<ProductSize[]>(
    initialProduct?.sizes ?? ["S", "M", "L"],
  );
  const [colors, setColors] = useState<ProductColorOption[]>(
    initialProduct?.colors?.length
      ? initialProduct.colors
      : [
          { name: "وردي بلاش", nameEn: "Blush Pink", hex: "#f48fb1" },
          { name: "لافندر باستيل", nameEn: "Pastel Lavender", hex: "#c59bf0" },
        ],
  );
  const [customColorName, setCustomColorName] = useState("");
  const [customColorHex, setCustomColorHex] = useState("#f48fb1");

  const [fabric, setFabric] = useState(
    initialProduct?.fabric ?? "قطن ناعم عالي الجودة",
  );
  const [fabricEn, setFabricEn] = useState(initialProduct?.fabricEn ?? "");
  const [stockCount, setStockCount] = useState(
    String(initialProduct?.stockCount ?? 15),
  );
  const [description, setDescription] = useState(
    initialProduct?.description ?? "",
  );
  const [descriptionEn, setDescriptionEn] = useState(
    initialProduct?.descriptionEn ?? "",
  );
  const [imageUrl, setImageUrl] = useState(
    initialProduct?.image ??
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85",
  );
  const [status, setStatus] = useState<ProductStatus>(
    initialProduct?.status ?? "published",
  );
  const [discountBadge, setDiscountBadge] = useState(
    initialProduct?.discountBadge ?? "وصل حديثاً",
  );
  const [discountBadgeEn, setDiscountBadgeEn] = useState(
    initialProduct?.discountBadgeEn ?? "",
  );
  const [isFeatured3D, setIsFeatured3D] = useState(
    initialProduct?.isFeatured3D ?? true,
  );
  const [isBestSeller, setIsBestSeller] = useState(
    initialProduct?.isBestSeller ?? false,
  );
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  function handleLocalImageFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function toggleSize(size: ProductSize) {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size],
    );
  }

  function toggleColorPreset(preset: ProductColorOption) {
    setColors((prev) => {
      const exists = prev.some(
        (c) => c.hex.toLowerCase() === preset.hex.toLowerCase(),
      );
      return exists
        ? prev.filter((c) => c.hex.toLowerCase() !== preset.hex.toLowerCase())
        : [...prev, preset];
    });
  }

  function addCustomColor() {
    if (!customColorName.trim()) return;
    setColors((prev) => [
      ...prev,
      {
        name: customColorName.trim(),
        nameEn: customColorName.trim(),
        hex: customColorHex,
      },
    ]);
    setCustomColorName("");
  }

  async function runAutoTranslate() {
    setIsTranslating(true);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          collectionName,
          fabric,
          description,
          discountBadge,
        }),
      });
      const json = await readApiJson<{
        ok: boolean;
        titleEn?: string;
        collectionNameEn?: string;
        fabricEn?: string;
        descriptionEn?: string;
        discountBadgeEn?: string;
      }>(res);
      if (json.ok) {
        if (json.titleEn) setTitleEn(json.titleEn);
        if (json.collectionNameEn) setCollectionNameEn(json.collectionNameEn);
        if (json.fabricEn) setFabricEn(json.fabricEn);
        if (json.descriptionEn) setDescriptionEn(json.descriptionEn);
        if (json.discountBadgeEn) setDiscountBadgeEn(json.discountBadgeEn);
        return json;
      }
    } catch {
      // ignore
    } finally {
      setIsTranslating(false);
    }
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      // Automatically translate Arabic fields to English on save if English isn't filled yet
      let finalTitleEn = titleEn;
      let finalCollectionEn = collectionNameEn;
      let finalFabricEn = fabricEn;
      let finalDescEn = descriptionEn;
      let finalBadgeEn = discountBadgeEn;

      if (!finalTitleEn || !finalDescEn || !finalFabricEn) {
        const auto = await runAutoTranslate();
        if (auto) {
          finalTitleEn = finalTitleEn || auto.titleEn || title;
          finalCollectionEn =
            finalCollectionEn || auto.collectionNameEn || collectionName;
          finalFabricEn = finalFabricEn || auto.fabricEn || fabric;
          finalDescEn = finalDescEn || auto.descriptionEn || description;
          finalBadgeEn = finalBadgeEn || auto.discountBadgeEn || discountBadge;
        }
      }

      const endpoint = isEditing
        ? `/api/admin/products/${initialProduct!.slug}`
        : "/api/admin/products";
      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          titleEn: finalTitleEn || title,
          category,
          categoryLabel: categoryLabels[category],
          collectionName,
          collectionNameEn: finalCollectionEn || collectionName,
          price: Number(price),
          oldPrice: oldPrice ? Number(oldPrice) : undefined,
          discountBadge,
          discountBadgeEn: finalBadgeEn || discountBadge,
          sizes,
          colors,
          fabric,
          fabricEn: finalFabricEn || fabric,
          stockCount: Number(stockCount),
          description,
          descriptionEn: finalDescEn || description,
          image: imageUrl,
          imageUrls: [imageUrl],
          status,
          isFeatured3D,
          isBestSeller,
          contactWhatsapp: brandProfile.whatsapp,
        }),
      });

      const result = await readApiJson<{ ok: boolean; error?: string }>(response);
      if (!response.ok || !result.ok) {
        throw new Error(result.error || "تعذر حفظ الموديل");
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر حفظ البيانات");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="luxury-surface holographic-border mx-auto max-w-3xl space-y-6 rounded-[2.25rem] p-6 md:p-10"
      dir="rtl"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="section-kicker">
            {isEditing ? "تعديل بيانات الموديل" : "إضافة موديل جديد"}
          </span>
          <h1 className="mt-2 text-2xl font-black md:text-4xl">
            {isEditing ? `تعديل: ${initialProduct?.title}` : "إضافة قطعة ملابس جديدة"}
          </h1>
          <p className="mt-1 text-xs text-[var(--color-blush-bright)]">
            ✨ اكتبي البيانات بالعربية فقط وسيتم ترجمتها تلقائياً للإنجليزية للعملاء!
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void runAutoTranslate()}
            disabled={isTranslating}
            className="rounded-full border border-[var(--color-blush)] bg-[rgba(244,143,177,0.16)] px-4 py-2 text-xs font-black text-[var(--color-blush-bright)]"
          >
            {isTranslating ? "جاري الترجمة..." : "ترجمة تلقائية للإنجليزية ✨"}
          </button>
          <Link
            href="/admin"
            className="rounded-full border border-[var(--color-border)] bg-white/5 px-4 py-2 text-xs font-bold"
          >
            ← العودة للداش بورد
          </Link>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs font-bold text-rose-200">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-bold">
            اسم الموديل (بالعربي) *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => {
              if (title && !titleEn) void runAutoTranslate();
            }}
            placeholder="مثال: فستان ساتان وردي بقصة فراشة"
            className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-3 text-sm outline-none focus:border-[var(--color-blush)]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold">
            الاسم بالإنجليزية{" "}
            <span className="text-[10px] text-[var(--color-blush-bright)]">
              (يُترجم تلقائياً ✨)
            </span>
          </label>
          <input
            type="text"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            placeholder="سيتم التعبئة تلقائياً عند الحفظ أو الترجمة..."
            className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-3 text-sm outline-none focus:border-[var(--color-blush)]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold">قسم الملابس *</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ProductCategory)}
            className="w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] px-4 py-3 text-sm outline-none"
          >
            {(Object.entries(categoryLabels) as [ProductCategory, string][]).map(
              ([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ),
            )}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold">اسم الكولكشن</label>
          <input
            type="text"
            value={collectionName}
            onChange={(e) => setCollectionName(e.target.value)}
            className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-3 text-sm outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold">
            السعر الحالي (ج.م) *
          </label>
          <input
            type="number"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-3 text-sm outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold">
            السعر قبل الخصم (اختياري)
          </label>
          <input
            type="number"
            value={oldPrice}
            onChange={(e) => setOldPrice(e.target.value)}
            className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-3 text-sm outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold">نوع الخامة / القماش</label>
          <input
            type="text"
            value={fabric}
            onChange={(e) => setFabric(e.target.value)}
            className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-3 text-sm outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold">
            الكمية المتاحة بالمخزون
          </label>
          <input
            type="number"
            value={stockCount}
            onChange={(e) => setStockCount(e.target.value)}
            className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-3 text-sm outline-none"
          />
        </div>
      </div>

      {/* Sizes Checkboxes */}
      <div>
        <label className="mb-2 block text-xs font-bold">
          المقاسات المتوفرة لهذا الموديل
        </label>
        <div className="flex flex-wrap gap-2">
          {allProductSizes.map((sz) => {
            const active = sizes.includes(sz);
            return (
              <button
                key={sz}
                type="button"
                onClick={() => toggleSize(sz)}
                className={`rounded-xl px-4 py-2 text-xs font-black transition ${
                  active
                    ? "bg-[var(--color-blush)] text-[#180824]"
                    : "border border-[var(--color-border)] bg-white/5"
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      {/* Product Colors Picker */}
      <div className="space-y-3 rounded-3xl border border-[var(--color-border)] bg-white/5 p-4">
        <label className="block text-xs font-extrabold">
          🎨 الألوان المتاحة للموديل (اختاري من الباليتة أو أضيفي لوناً مخصصاً)
        </label>

        <div className="flex flex-wrap gap-2">
          {fashionColorPresets.map((preset) => {
            const selected = colors.some(
              (c) => c.hex.toLowerCase() === preset.hex.toLowerCase(),
            );
            return (
              <button
                key={preset.hex}
                type="button"
                onClick={() => toggleColorPreset(preset)}
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  selected
                    ? "border-2 border-[var(--color-blush)] bg-[rgba(244,143,177,0.2)] text-white"
                    : "border border-[var(--color-border)] bg-white/5 text-[var(--color-ink-soft)]"
                }`}
              >
                <span
                  className="h-4 w-4 rounded-full border border-white/50"
                  style={{ backgroundColor: preset.hex }}
                />
                <span>{preset.name}</span>
                {selected ? <span>✓</span> : null}
              </button>
            );
          })}
        </div>

        {/* Custom Color Adder */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          <input
            type="color"
            value={customColorHex}
            onChange={(e) => setCustomColorHex(e.target.value)}
            className="h-10 w-12 cursor-pointer rounded-xl border border-[var(--color-border)] bg-transparent p-0.5"
          />
          <input
            type="text"
            value={customColorName}
            onChange={(e) => setCustomColorName(e.target.value)}
            placeholder="اسم اللون المخصص (مثال: أوف وايت لؤلؤي)"
            className="flex-1 rounded-xl border border-[var(--color-border)] bg-white/5 px-3.5 py-2 text-xs outline-none"
          />
          <button
            type="button"
            onClick={addCustomColor}
            className="rounded-full bg-[var(--color-lavender)] px-4 py-2 text-xs font-black text-[#180824]"
          >
            + إضافة لون
          </button>
        </div>

        {/* Currently Selected Colors Preview */}
        {colors.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
            <span className="text-[var(--color-muted)]">الألوان المختارة:</span>
            {colors.map((c) => (
              <span
                key={`${c.name}-${c.hex}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 font-bold"
              >
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: c.hex }}
                />
                <span>{c.name}</span>
                <button
                  type="button"
                  onClick={() =>
                    setColors((prev) =>
                      prev.filter((item) => item.hex !== c.hex),
                    )
                  }
                  className="text-rose-300 hover:text-white"
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-bold">
            رفع صورة الموديل من جهازك 📷
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleLocalImageFile}
            className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-3 py-2.5 text-xs file:ml-3 file:rounded-full file:border-0 file:bg-[var(--color-blush)] file:px-3 file:py-1 file:text-xs file:font-black file:text-[#180824]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold">
            شارة العرض / الخصم (Badge)
          </label>
          <input
            type="text"
            value={discountBadge}
            onChange={(e) => setDiscountBadge(e.target.value)}
            placeholder="مثال: خصم 20% / وصل حديثاً"
            className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-3 text-sm outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-bold">
          أو ضع رابط مباشر لصورة الموديل (URL)
        </label>
        <input
          type="text"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-3 text-sm outline-none"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-bold">
          وصف الموديل والتفاصيل (بالعربي — ويُترجم تلقائياً للإنجليزية)
        </label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onBlur={() => {
            if (description && !descriptionEn) void runAutoTranslate();
          }}
          className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-3 text-sm outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <label className="flex items-center gap-2 text-xs font-bold">
          <input
            type="checkbox"
            checked={isFeatured3D}
            onChange={(e) => setIsFeatured3D(e.target.checked)}
            className="accent-[#f48fb1]"
          />
          <span>عرض في منصة الـ 3D Runway الدوارة</span>
        </label>

        <label className="flex items-center gap-2 text-xs font-bold">
          <input
            type="checkbox"
            checked={isBestSeller}
            onChange={(e) => setIsBestSeller(e.target.checked)}
            className="accent-[#f48fb1]"
          />
          <span>تمييز كـ &ldquo;الأكثر مبيعاً ⭐&rdquo;</span>
        </label>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as ProductStatus)}
          className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] px-3 py-2 text-xs font-bold"
        >
          <option value="published">منشور على الموقع</option>
          <option value="draft">مسودة</option>
          <option value="archived">مؤرشف</option>
        </select>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-3d-primary w-full py-4 text-sm font-black"
      >
        {isSubmitting
          ? "جاري الحفظ والترجمة التلقائية..."
          : isEditing
            ? "حفظ التعديلات على الموديل ✨"
            : "نشر الموديل في المتجر الآن ✨"}
      </button>
    </form>
  );
}

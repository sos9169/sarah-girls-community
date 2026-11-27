"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import type {
  ProductCategory,
  ProductItem,
  ProductSize,
  ProductStatus,
} from "@/lib/product-types";
import { allProductSizes, brandProfile, categoryLabels } from "@/lib/site-data";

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
  const [price, setPrice] = useState(String(initialProduct?.price ?? 950));
  const [oldPrice, setOldPrice] = useState(
    initialProduct?.oldPrice ? String(initialProduct.oldPrice) : "1200",
  );
  const [sizes, setSizes] = useState<ProductSize[]>(
    initialProduct?.sizes ?? ["S", "M", "L"],
  );
  const [fabric, setFabric] = useState(
    initialProduct?.fabric ?? "قطن ناعم عالي الجودة",
  );
  const [stockCount, setStockCount] = useState(
    String(initialProduct?.stockCount ?? 15),
  );
  const [description, setDescription] = useState(
    initialProduct?.description ?? "",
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
  const [isFeatured3D, setIsFeatured3D] = useState(
    initialProduct?.isFeatured3D ?? true,
  );
  const [isBestSeller, setIsBestSeller] = useState(
    initialProduct?.isBestSeller ?? false,
  );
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      const endpoint = isEditing
        ? `/api/admin/products/${initialProduct!.slug}`
        : "/api/admin/products";
      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          titleEn: titleEn || title,
          category,
          categoryLabel: categoryLabels[category],
          collectionName,
          price: Number(price),
          oldPrice: oldPrice ? Number(oldPrice) : undefined,
          discountBadge,
          sizes,
          fabric,
          stockCount: Number(stockCount),
          description,
          image: imageUrl,
          imageUrls: [imageUrl],
          status,
          isFeatured3D,
          isBestSeller,
          contactWhatsapp: brandProfile.whatsapp,
        }),
      });

      const result = (await response.json()) as { ok: boolean; error?: string };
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
      <div className="flex items-center justify-between gap-4">
        <div>
          <span className="section-kicker">
            {isEditing ? "تعديل بيانات الموديل" : "إضافة موديل جديد"}
          </span>
          <h1 className="mt-2 text-2xl font-black md:text-4xl">
            {isEditing ? `تعديل: ${initialProduct?.title}` : "إضافة قطعة ملابس جديدة"}
          </h1>
        </div>
        <Link
          href="/admin"
          className="rounded-full border border-[var(--color-border)] bg-white/5 px-4 py-2 text-xs font-bold"
        >
          ← العودة للداش بورد
        </Link>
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
            placeholder="مثال: فستان ساتان وردي بقصة فراشة"
            className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-3 text-sm outline-none focus:border-[var(--color-blush)]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold">
            الاسم بالإنجليزية (أو كود الموديل)
          </label>
          <input
            type="text"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            placeholder="Blush Butterfly Satin Dress"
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
        <label className="mb-1.5 block text-xs font-bold">أو ضع رابط مباشر لصورة الموديل (URL)</label>
        <input
          type="text"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-3 text-sm outline-none"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-bold">وصف الموديل والتفاصيل</label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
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
          ? "جاري الحفظ..."
          : isEditing
            ? "حفظ التعديلات على الموديل ✨"
            : "نشر الموديل في المتجر الآن ✨"}
      </button>
    </form>
  );
}

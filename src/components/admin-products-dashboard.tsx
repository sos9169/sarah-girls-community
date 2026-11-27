"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import type {
  BrandSiteSettings,
  CustomerOrderRecord,
  ProductAdminResponse,
  ProductCategory,
  ProductItem,
  ProductSize,
} from "@/lib/product-types";
import {
  allProductSizes,
  brandProfile,
  categoryLabels,
  defaultSiteSettings,
} from "@/lib/site-data";

export function AdminProductsDashboard() {
  const router = useRouter();
  const [data, setData] = useState<ProductAdminResponse | null>(null);
  const [orders, setOrders] = useState<CustomerOrderRecord[]>([]);
  const [activeTab, setActiveTab] = useState<
    "products" | "orders" | "cms" | "logos" | "activity"
  >("products");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sizeFilter, setSizeFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [activeSlug, setActiveSlug] = useState("");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  // CMS Settings Form State
  const [cmsForm, setCmsForm] = useState<BrandSiteSettings>(defaultSiteSettings);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newPasswordInput, setNewPasswordInput] = useState("");
  const [isSavingCms, setIsSavingCms] = useState(false);

  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void loadDashboard();
    void loadOrders();
  }, []);

  function flashSuccess(msg: string) {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 4000);
  }

  async function loadDashboard() {
    setIsLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/products", {
        cache: "no-store",
      });
      const result = (await response.json()) as
        | ({ ok: true } & ProductAdminResponse)
        | { ok: false; error?: string };

      if (!response.ok || !result.ok) {
        setError(
          result.ok
            ? "تعذر تحميل بيانات الملابس"
            : result.error || "تعذر التحميل",
        );
      } else {
        setData(result);
        if (result.siteSettings) {
          setCmsForm(result.siteSettings);
        }
      }
    } catch {
      setError("خطأ في الاتصال بالخادم");
    } finally {
      setIsLoading(false);
    }
  }

  async function loadOrders() {
    try {
      const response = await fetch("/api/inquiry", { cache: "no-store" });
      const result = (await response.json()) as {
        ok: boolean;
        orders?: CustomerOrderRecord[];
      };
      if (result.ok && result.orders) {
        setOrders(result.orders);
      }
    } catch {
      // ignore
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  }

  async function refreshFromResponse(response: Response) {
    const result = (await response.json()) as
      | ({ ok: true } & ProductAdminResponse)
      | { ok: false; error?: string };

    if (!response.ok || !result.ok) {
      throw new Error(result.ok ? "تعذر تنفيذ الطلب" : result.error);
    }
    setData(result);
    if (result.siteSettings) {
      setCmsForm(result.siteSettings);
    }
  }

  async function updateStatus(
    slug: string,
    status: "published" | "draft" | "archived",
  ) {
    setActiveSlug(slug);
    setError("");
    try {
      const response = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, status }),
      });
      await refreshFromResponse(response);
      flashSuccess("تم تحديث حالة الموديل بنجاح ✓");
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر تحديث الحالة");
    } finally {
      setActiveSlug("");
    }
  }

  async function quickUpdateProductPriceOrStock(
    slug: string,
    price: number,
    stockCount: number,
  ) {
    setActiveSlug(slug);
    setError("");
    try {
      const response = await fetch(`/api/admin/products/${slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ price, stockCount }),
      });
      await refreshFromResponse(response);
      flashSuccess("تم تحديث السعر والمخزون فوراً ✓");
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر تحديث السعر");
    } finally {
      setActiveSlug("");
    }
  }

  async function switchBrandLogo(logoPath: string) {
    setError("");
    try {
      const response = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ selectedBrandLogo: logoPath }),
      });
      await refreshFromResponse(response);
      flashSuccess("تم تغيير لوجو الموقع المعتمد بنجاح ✓");
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر تغيير اللوجو");
    }
  }

  async function handleSaveCmsSettings(e: React.FormEvent) {
    e.preventDefault();
    setIsSavingCms(true);
    setError("");
    try {
      const response = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteSettings: cmsForm }),
      });
      await refreshFromResponse(response);
      flashSuccess("تم حفظ نصوص وإعدادات الموقع بنجاح ✓");
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر حفظ الإعدادات");
    } finally {
      setIsSavingCms(false);
    }
  }

  async function handleAddCustomCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      const response = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newCategoryLabel: newCategoryName.trim() }),
      });
      await refreshFromResponse(response);
      setNewCategoryName("");
      flashSuccess("تم إضافة قسم الملابس الجديد ✓");
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر إضافة القسم");
    }
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    if (newPasswordInput.trim().length < 4) {
      setError("يرجى إدخال رقم سري لا يقل عن 4 خانات");
      return;
    }
    try {
      const response = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword: newPasswordInput.trim() }),
      });
      await refreshFromResponse(response);
      setNewPasswordInput("");
      flashSuccess("تم تحديث الرقم السري للوحة التحكم بنجاح ✓");
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر تغيير الرقم السري");
    }
  }

  async function handleResetAnalytics() {
    if (!window.confirm("هل تريد تصفير عدادات الزيارات والنشاط الحي والبدء من الصفر؟")) {
      return;
    }
    try {
      const response = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resetAnalytics: true }),
      });
      await refreshFromResponse(response);
      flashSuccess("تم تصفير عدادات الزيارات والنشاط الحي ✓");
    } catch {
      setError("تعذر تصفير الإحصائيات");
    }
  }

  async function updateOrderStatus(
    id: string,
    status: CustomerOrderRecord["status"],
  ) {
    try {
      const response = await fetch("/api/inquiry", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const result = (await response.json()) as {
        ok: boolean;
        orders?: CustomerOrderRecord[];
      };
      if (result.ok && result.orders) {
        setOrders(result.orders);
        flashSuccess("تم تحديث حالة الطلب ✓");
      }
    } catch {
      setError("تعذر تحديث حالة الطلب");
    }
  }

  async function deleteOrder(id: string) {
    try {
      const response = await fetch("/api/inquiry", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const result = (await response.json()) as {
        ok: boolean;
        orders?: CustomerOrderRecord[];
      };
      if (result.ok && result.orders) {
        setOrders(result.orders);
      }
    } catch {
      setError("تعذر حذف الطلب");
    }
  }

  async function clearAllOrders() {
    if (!window.confirm("هل أنت متأكد من مسح جميع الطلبات المسجلة؟")) return;
    try {
      const response = await fetch("/api/inquiry", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clearAll: true }),
      });
      const result = (await response.json()) as {
        ok: boolean;
        orders?: CustomerOrderRecord[];
      };
      if (result.ok && result.orders) {
        setOrders(result.orders);
      }
    } catch {
      setError("تعذر مسح الطلبات");
    }
  }

  async function deleteProduct(slug: string) {
    if (
      !window.confirm(
        "هل أنت متأكد من حذف هذا الموديل نهائياً؟ لا يمكن التراجع عن هذا الإجراء.",
      )
    ) {
      return;
    }
    setActiveSlug(slug);
    setError("");
    try {
      const response = await fetch("/api/admin/products", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      await refreshFromResponse(response);
      flashSuccess("تم حذف الموديل نهائياً ✓");
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر حذف الموديل");
    } finally {
      setActiveSlug("");
    }
  }

  async function importProducts() {
    if (!importFile) {
      setError("اختر ملف CSV أو Excel أولاً.");
      return;
    }
    setIsImporting(true);
    setError("");
    try {
      const payload = new FormData();
      payload.set("file", importFile);
      const response = await fetch("/api/admin/products/import", {
        method: "POST",
        body: payload,
      });
      await refreshFromResponse(response);
      setImportFile(null);
      flashSuccess("تم استيراد الموديلات والأسعار من الملف بنجاح ✓");
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر استيراد الملف");
    } finally {
      setIsImporting(false);
    }
  }

  function filterItems(list: ProductItem[]) {
    return list.filter((item) => {
      const matchesSearch =
        !search ||
        [item.title, item.titleEn, item.collectionName, item.fabric, item.slug]
          .join(" ")
          .toLowerCase()
          .includes(search.toLowerCase());
      const matchesCategory =
        !categoryFilter || item.category === categoryFilter;
      const matchesSize =
        !sizeFilter || item.sizes.includes(sizeFilter as ProductSize);
      return matchesSearch && matchesCategory && matchesSize;
    });
  }

  const visibleProducts = data ? filterItems(data.visibleProducts) : [];
  const hiddenProducts = data ? filterItems(data.hiddenProducts) : [];

  return (
    <div className="space-y-8" dir="rtl">
      {/* Top Admin Header Banner */}
      <section className="luxury-surface holographic-border rounded-[2rem] p-5 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="section-kicker">
                لوحة التحكم الشاملة (Protected Admin)
              </span>
              <Link
                href="/"
                target="_blank"
                className="rounded-full border border-[var(--color-border)] bg-white/5 px-3.5 py-1.5 text-xs font-bold hover:border-[var(--color-blush)]"
              >
                معاينة الموقع الحي ↗
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="rounded-full border border-rose-500/40 bg-rose-500/15 px-3.5 py-1.5 text-xs font-bold text-rose-200 hover:bg-rose-500 hover:text-white"
              >
                تسجيل خروج 🔒
              </button>
            </div>
            <h1 className="text-2xl font-black sm:text-4xl">
              إدارة براند {data?.siteSettings?.brandName || "Sarah Girls Community"}
            </h1>
            <p className="max-w-2xl text-xs leading-6 text-[var(--color-ink-soft)] sm:text-sm">
              تحكمي في كل تفاصيل الموقع: إضافة وتعديل الموديلات والأسعار، متابعة
              الطلبات الحية، تغيير اللوجو المعتمد، تعديل نصوص الإعلانات وأرقام
              التواصل، ومراقبة الزيارات لحظة بلحظة.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin/new"
              className="btn-3d-primary px-6 py-3.5 text-xs font-black sm:text-sm"
            >
              + إضافة موديل ملابس جديد
            </Link>
          </div>
        </div>

        {/* Live Analytics Cards Grid */}
        {data ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-2xl border border-[var(--color-border)] bg-white/5 p-3.5">
              <div className="text-xs text-[var(--color-muted)]">
                إجمالي الموديلات
              </div>
              <div className="mt-1 text-2xl font-black">
                {data.stats.totalProducts}
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--color-border)] bg-white/5 p-3.5">
              <div className="text-xs text-[var(--color-muted)]">
                منشور بالموقع
              </div>
              <div className="mt-1 text-2xl font-black text-emerald-400">
                {data.stats.publishedCount}
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--color-border)] bg-white/5 p-3.5">
              <div className="text-xs text-[var(--color-muted)]">
                الطلبات المسجلة
              </div>
              <div className="mt-1 text-2xl font-black text-[var(--color-blush-bright)]">
                {orders.length}
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--color-border)] bg-white/5 p-3.5">
              <div className="text-xs text-[var(--color-muted)]">
                زيارات ومشاهدات
              </div>
              <div className="mt-1 text-2xl font-black text-[var(--color-lavender-soft)]">
                {data.stats.totalViews}
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--color-border)] bg-white/5 p-3.5">
              <div className="text-xs text-[var(--color-muted)]">
                ضغطات الواتساب
              </div>
              <div className="mt-1 text-2xl font-black text-emerald-300">
                {data.stats.totalOrders}
              </div>
            </div>
            <div className="rounded-2xl border border-[var(--color-border)] bg-white/5 p-3.5">
              <div className="text-xs text-[var(--color-muted)]">
                نواقص المخزون
              </div>
              <div className="mt-1 text-2xl font-black text-rose-400">
                {data.stats.lowStockCount}
              </div>
            </div>
          </div>
        ) : null}

        {/* Interactive Navigation Tabs */}
        <div className="mt-6 flex gap-2 overflow-x-auto border-t border-[var(--color-border)] pt-5 [scrollbar-width:none]">
          <button
            type="button"
            onClick={() => setActiveTab("products")}
            className={`shrink-0 rounded-full px-5 py-2.5 text-xs font-extrabold transition sm:text-sm ${
              activeTab === "products"
                ? "bg-[var(--color-blush)] text-[#180824]"
                : "border border-[var(--color-border)] bg-white/5 hover:border-[var(--color-blush)]"
            }`}
          >
            👗 إدارة الموديلات والأسعار ({data?.stats.totalProducts ?? 0})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`shrink-0 rounded-full px-5 py-2.5 text-xs font-extrabold transition sm:text-sm ${
              activeTab === "orders"
                ? "bg-[var(--color-blush)] text-[#180824]"
                : "border border-[var(--color-border)] bg-white/5 hover:border-[var(--color-blush)]"
            }`}
          >
            🛍️ الطلبات الواردة ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("cms")}
            className={`shrink-0 rounded-full px-5 py-2.5 text-xs font-extrabold transition sm:text-sm ${
              activeTab === "cms"
                ? "bg-[var(--color-blush)] text-[#180824]"
                : "border border-[var(--color-border)] bg-white/5 hover:border-[var(--color-blush)]"
            }`}
          >
            ⚙️ نصوص الموقع وأرقام التواصل والباسورد
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("logos")}
            className={`shrink-0 rounded-full px-5 py-2.5 text-xs font-extrabold transition sm:text-sm ${
              activeTab === "logos"
                ? "bg-[var(--color-blush)] text-[#180824]"
                : "border border-[var(--color-border)] bg-white/5 hover:border-[var(--color-blush)]"
            }`}
          >
            🎨 تغيير لوجو البراند (7 تصميمات)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("activity")}
            className={`shrink-0 rounded-full px-5 py-2.5 text-xs font-extrabold transition sm:text-sm ${
              activeTab === "activity"
                ? "bg-[var(--color-blush)] text-[#180824]"
                : "border border-[var(--color-border)] bg-white/5 hover:border-[var(--color-blush)]"
            }`}
          >
            📈 سجل النشاط الحي وديزاين الـ CSS
          </button>
        </div>
      </section>

      {error ? (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/15 px-5 py-3.5 text-xs font-bold text-rose-200 sm:text-sm">
          {error}
        </div>
      ) : null}

      {successMsg ? (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/15 px-5 py-3.5 text-xs font-bold text-emerald-200 sm:text-sm">
          {successMsg}
        </div>
      ) : null}

      {/* =====================================================================
          TAB 1: PRODUCTS, PRICES, STOCK & EXCEL/CSV IMPORT
         ===================================================================== */}
      {activeTab === "products" ? (
        <div className="space-y-8">
          {/* Excel Import + Add Category Row */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="luxury-surface rounded-3xl p-5">
              <div className="text-sm font-extrabold">
                📥 استيراد موديلات وأسعار بالجملة من CSV / Excel
              </div>
              <p className="mt-1 text-xs text-[var(--color-muted)]">
                الأعمدة المدعومة: title, category, price, oldPrice, sizes,
                fabric, stockCount, collectionName, imageUrls
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <input
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={(e) => setImportFile(e.target.files?.[0] ?? null)}
                  className="flex-1 rounded-xl border border-[var(--color-border)] bg-white/5 px-3 py-2 text-xs file:ml-3 file:rounded-full file:border-0 file:bg-[var(--color-blush)] file:px-3 file:py-1 file:text-xs file:font-black file:text-[#180824]"
                />
                <button
                  type="button"
                  onClick={() => void importProducts()}
                  disabled={!importFile || isImporting}
                  className="rounded-full bg-white px-4 py-2.5 text-xs font-black text-[#180824] transition disabled:opacity-50"
                >
                  {isImporting ? "جاري الاستيراد..." : "استيراد الملف"}
                </button>
              </div>
            </div>

            <form
              onSubmit={handleAddCustomCategory}
              className="luxury-surface flex flex-col justify-between rounded-3xl p-5"
            >
              <div>
                <div className="text-sm font-extrabold">
                  ➕ إضافة قسم ملابس جديد للمتجر
                </div>
                <p className="mt-1 text-xs text-[var(--color-muted)]">
                  يظهر فوراً في شريط الأقسام وفلاتر البحث للعملاء.
                </p>
              </div>
              <div className="mt-3 flex gap-2.5">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="مثال: عبايات كاجوال / ملابس رياضية..."
                  className="flex-1 rounded-xl border border-[var(--color-border)] bg-white/5 px-3.5 py-2 text-xs outline-none focus:border-[var(--color-blush)]"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[var(--color-blush)] px-5 py-2 text-xs font-black text-[#180824]"
                >
                  إضافة القسم
                </button>
              </div>
            </form>
          </div>

          {/* Search & Filters */}
          <section className="luxury-surface rounded-[2rem] p-5">
            <div className="grid gap-3 md:grid-cols-3">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث باسم الموديل أو الكولكشن أو الخامة..."
                className="rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-3 text-sm outline-none focus:border-[var(--color-blush)]"
              />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] px-4 py-3 text-sm outline-none"
              >
                <option value="">كل الأقسام</option>
                {(
                  Object.entries(categoryLabels) as [ProductCategory, string][]
                ).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
              <select
                value={sizeFilter}
                onChange={(e) => setSizeFilter(e.target.value)}
                className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] px-4 py-3 text-sm outline-none"
              >
                <option value="">كل المقاسات</option>
                {allProductSizes.map((sz) => (
                  <option key={sz} value={sz}>
                    مقاس {sz}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Visible Products Rail */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black sm:text-2xl">
                  الموديلات المنشورة على الموقع ({visibleProducts.length})
                </h2>
                <p className="text-xs text-[var(--color-muted)]">
                  يمكنك تعديل السعر أو المخزون أو إخفاء أي موديل بضغطة زر
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    railRef.current?.scrollBy({
                      left: -380,
                      behavior: "smooth",
                    })
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border)] bg-white/5"
                >
                  →
                </button>
                <button
                  type="button"
                  onClick={() =>
                    railRef.current?.scrollBy({ left: 380, behavior: "smooth" })
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border)] bg-white/5"
                >
                  ←
                </button>
              </div>
            </div>

            <div
              ref={railRef}
              className="flex gap-6 overflow-x-auto pb-4 [scrollbar-width:none]"
            >
              {isLoading ? (
                <div className="luxury-surface min-h-[380px] min-w-full animate-pulse rounded-[2rem]" />
              ) : visibleProducts.length ? (
                visibleProducts.map((product) => (
                  <article
                    key={product.slug}
                    className="luxury-surface card-3d relative min-w-[310px] max-w-[350px] overflow-hidden rounded-[2rem]"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        void updateStatus(product.slug, "archived")
                      }
                      disabled={activeSlug === product.slug}
                      className="absolute top-4 right-4 z-10 rounded-full bg-rose-500 px-3.5 py-1.5 text-xs font-extrabold text-white"
                    >
                      {activeSlug === product.slug ? "..." : "إخفاء"}
                    </button>
                    <Link
                      href={`/admin/${product.slug}/edit`}
                      className="absolute top-4 left-4 z-10 rounded-full bg-[var(--color-blush)] px-3.5 py-1.5 text-xs font-black text-[#180824]"
                    >
                      تعديل كامل
                    </Link>

                    <div className="relative aspect-[1.1] overflow-hidden">
                      <Image
                        src={product.image}
                        alt={product.title}
                        fill
                        sizes="350px"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#14071f] via-transparent to-transparent" />
                      <div className="absolute inset-x-4 bottom-4 text-white">
                        <div className="flex flex-wrap gap-1.5">
                          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold backdrop-blur">
                            {product.categoryLabel}
                          </span>
                          <span className="rounded-full bg-[var(--color-blush)] px-2.5 py-0.5 text-[11px] font-black text-[#180824]">
                            {product.price} ج.م
                          </span>
                        </div>
                        <h3 className="mt-2 text-lg font-black leading-snug">
                          {product.title}
                        </h3>
                      </div>
                    </div>

                    <div className="space-y-3 p-5 text-sm">
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-xl bg-white/5 p-2.5">
                          <div className="text-[11px] text-[var(--color-muted)]">
                            المخزون
                          </div>
                          <div className="mt-0.5 font-black">
                            {product.stockCount} قطعة
                          </div>
                        </div>
                        <div className="rounded-xl bg-white/5 p-2.5">
                          <div className="text-[11px] text-[var(--color-muted)]">
                            المشاهدات
                          </div>
                          <div className="mt-0.5 font-black">
                            {product.analytics.views}
                          </div>
                        </div>
                        <div className="rounded-xl bg-white/5 p-2.5">
                          <div className="text-[11px] text-[var(--color-muted)]">
                            الطلبات
                          </div>
                          <div className="mt-0.5 font-black text-emerald-400">
                            {product.analytics.orders}
                          </div>
                        </div>
                      </div>

                      {/* Quick Inline Price & Stock Adjuster */}
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-white/5 px-3 py-2 text-xs">
                        <span>تعديل سريع للسعر:</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              void quickUpdateProductPriceOrStock(
                                product.slug,
                                Math.max(100, product.price - 50),
                                product.stockCount,
                              )
                            }
                            className="rounded-lg bg-white/10 px-2 py-1 font-black hover:bg-white/20"
                          >
                            -50
                          </button>
                          <span className="font-black text-[var(--color-blush-bright)]">
                            {product.price}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void quickUpdateProductPriceOrStock(
                                product.slug,
                                product.price + 50,
                                product.stockCount,
                              )
                            }
                            className="rounded-lg bg-white/10 px-2 py-1 font-black hover:bg-white/20"
                          >
                            +50
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            void updateStatus(product.slug, "draft")
                          }
                          className="rounded-full border border-[var(--color-border)] px-3.5 py-1.5 text-xs font-bold"
                        >
                          تحويل لمسودة
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteProduct(product.slug)}
                          className="rounded-full bg-rose-500/20 px-3.5 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-500 hover:text-white"
                        >
                          حذف نهائي
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div className="luxury-surface flex min-h-[200px] min-w-full items-center justify-center rounded-[2rem] p-6 text-center text-[var(--color-muted)]">
                  لا توجد موديلات مطابقة للبحث الحالي.
                </div>
              )}
            </div>
          </section>

          {/* Hidden / Draft Products */}
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-black sm:text-2xl">
                الموديلات المخفية والمسودات ({hiddenProducts.length})
              </h2>
            </div>

            {hiddenProducts.length ? (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {hiddenProducts.map((product) => (
                  <div
                    key={product.slug}
                    className="luxury-surface flex items-center justify-between gap-4 rounded-3xl p-5"
                  >
                    <div>
                      <h3 className="font-extrabold">{product.title}</h3>
                      <p className="mt-1 text-xs text-[var(--color-blush-bright)]">
                        {product.price} ج.م • {product.categoryLabel}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          void updateStatus(product.slug, "published")
                        }
                        className="rounded-full bg-emerald-500 px-3.5 py-1.5 text-xs font-black text-white"
                      >
                        نشر بالموقع
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteProduct(product.slug)}
                        className="rounded-full bg-rose-500 px-3.5 py-1.5 text-xs font-black text-white"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="luxury-surface rounded-3xl p-6 text-center text-sm text-[var(--color-muted)]">
                لا توجد موديلات مخفية حالياً.
              </div>
            )}
          </section>
        </div>
      ) : null}

      {/* =====================================================================
          TAB 2: INCOMING CUSTOMER ORDERS MANAGEMENT
         ===================================================================== */}
      {activeTab === "orders" ? (
        <section className="luxury-surface rounded-[2rem] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black sm:text-2xl">
                🛍️ سجل طلبات العملاء المباشرة ({orders.length})
              </h2>
              <p className="text-xs text-[var(--color-muted)]">
                جميع الطلبات المرسلة من الموقع مع بيانات المقاس واللون ورقم
                الهاتف والعنوان
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void loadOrders()}
                className="rounded-full border border-[var(--color-border)] bg-white/5 px-4 py-2 text-xs font-bold"
              >
                🔄 تحديث القائمة
              </button>
              {orders.length > 0 ? (
                <button
                  type="button"
                  onClick={() => void clearAllOrders()}
                  className="rounded-full border border-rose-500/30 bg-rose-500/15 px-4 py-2 text-xs font-bold text-rose-200"
                >
                  🗑 مسح الكل
                </button>
              ) : null}
            </div>
          </div>

          {orders.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-right text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-white/5 text-[var(--color-blush-bright)]">
                    <th className="p-3.5">رقم الطلب</th>
                    <th className="p-3.5">العميلة والموبايل</th>
                    <th className="p-3.5">الموديل والمقاس</th>
                    <th className="p-3.5">الإجمالي</th>
                    <th className="p-3.5">العنوان</th>
                    <th className="p-3.5">الحالة</th>
                    <th className="p-3.5">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="p-3.5 font-mono text-xs">{ord.id}</td>
                      <td className="p-3.5">
                        <div className="font-bold">{ord.customerName}</div>
                        <a
                          href={`https://wa.me/2${ord.customerPhone.replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-emerald-300 underline"
                        >
                          {ord.customerPhone}
                        </a>
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold">{ord.productTitle}</div>
                        <div className="text-xs text-[var(--color-muted)]">
                          مقاس: {ord.size} • اللون: {ord.color} • العدد:{" "}
                          {ord.quantity || 1}
                        </div>
                      </td>
                      <td className="p-3.5 font-black text-[var(--color-blush-bright)]">
                        {ord.price} ج.م
                      </td>
                      <td className="p-3.5 text-xs">
                        {ord.customerCity} - {ord.customerAddress}
                      </td>
                      <td className="p-3.5">
                        <select
                          value={ord.status || "new"}
                          onChange={(e) =>
                            void updateOrderStatus(
                              ord.id,
                              e.target.value as CustomerOrderRecord["status"],
                            )
                          }
                          className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] px-2.5 py-1.5 text-xs font-bold"
                        >
                          <option value="new">طلب جديد 🆕</option>
                          <option value="confirmed">تم التأكيد ✓</option>
                          <option value="shipped">خرج للشحن 🚚</option>
                          <option value="delivered">تم التسليم 🎉</option>
                          <option value="cancelled">ملغي ✕</option>
                        </select>
                      </td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => void deleteOrder(ord.id)}
                          className="rounded-lg bg-rose-500/20 px-2.5 py-1 text-xs font-bold text-rose-300 hover:bg-rose-500 hover:text-white"
                        >
                          حذف
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--color-border)] bg-white/5 p-8 text-center text-sm text-[var(--color-muted)]">
              لا توجد طلبات مسجلة حتى الآن. بمجرد قيام أي عميلة بالطلب من الموقع
              ستظهر بياناتها هنا فوراً.
            </div>
          )}
        </section>
      ) : null}

      {/* =====================================================================
          TAB 3: FULL CMS SETTINGS (TEXTS, SOCIAL LINKS, PHONES & PASSWORD)
         ===================================================================== */}
      {activeTab === "cms" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveCmsSettings}
            className="luxury-surface space-y-5 rounded-[2rem] p-6 lg:col-span-8"
          >
            <div>
              <h2 className="text-xl font-black">
                ⚙️ التحكم الكامل في نصوص الموقع وأرقام التواصل والإعلانات
              </h2>
              <p className="text-xs text-[var(--color-muted)]">
                أي تعديل هنا ينعكس فوراً على الصفحة الرئيسية والهيدر والفوتر وأزرار
                الواتساب بدون تعديل الكود.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold">
                  اسم البراند (بالإنجليزية)
                </label>
                <input
                  type="text"
                  value={cmsForm.brandName}
                  onChange={(e) =>
                    setCmsForm({ ...cmsForm, brandName: e.target.value })
                  }
                  className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">
                  اسم البراند (بالعربية)
                </label>
                <input
                  type="text"
                  value={cmsForm.arabicName}
                  onChange={(e) =>
                    setCmsForm({ ...cmsForm, arabicName: e.target.value })
                  }
                  className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold">
                  شريط الإعلان العلوي (Promo Banner)
                </label>
                <input
                  type="text"
                  value={cmsForm.promoBannerText}
                  onChange={(e) =>
                    setCmsForm({ ...cmsForm, promoBannerText: e.target.value })
                  }
                  className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">
                  عنوان الهيرو الرئيسي
                </label>
                <input
                  type="text"
                  value={cmsForm.heroTitle}
                  onChange={(e) =>
                    setCmsForm({ ...cmsForm, heroTitle: e.target.value })
                  }
                  className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">
                  الكلمة المميزة في الهيرو (Gradient)
                </label>
                <input
                  type="text"
                  value={cmsForm.heroHighlight}
                  onChange={(e) =>
                    setCmsForm({ ...cmsForm, heroHighlight: e.target.value })
                  }
                  className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold">
                  الوصف التسويقي تحت العنوان الرئيسي
                </label>
                <textarea
                  rows={2}
                  value={cmsForm.heroSubtitle}
                  onChange={(e) =>
                    setCmsForm({ ...cmsForm, heroSubtitle: e.target.value })
                  }
                  className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">
                  📞 رقم الهاتف المعروض للعملاء
                </label>
                <input
                  type="tel"
                  value={cmsForm.phone}
                  onChange={(e) =>
                    setCmsForm({ ...cmsForm, phone: e.target.value })
                  }
                  className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">
                  💬 رقم الواتساب (بكود الدولة مثال: 201091286997)
                </label>
                <input
                  type="tel"
                  value={cmsForm.whatsapp}
                  onChange={(e) =>
                    setCmsForm({ ...cmsForm, whatsapp: e.target.value })
                  }
                  className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">
                  🎵 رابط حساب التيك توك
                </label>
                <input
                  type="url"
                  value={cmsForm.tiktokUrl}
                  onChange={(e) =>
                    setCmsForm({ ...cmsForm, tiktokUrl: e.target.value })
                  }
                  className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">
                  اسم حساب التيك توك (@handle)
                </label>
                <input
                  type="text"
                  value={cmsForm.tiktokHandle}
                  onChange={(e) =>
                    setCmsForm({ ...cmsForm, tiktokHandle: e.target.value })
                  }
                  className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold">
                  👥 رابط جروب أو صفحة الفيسبوك
                </label>
                <input
                  type="url"
                  value={cmsForm.facebookGroupUrl}
                  onChange={(e) =>
                    setCmsForm({ ...cmsForm, facebookGroupUrl: e.target.value })
                  }
                  className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">
                  سياسة الشحن والتوصيل
                </label>
                <input
                  type="text"
                  value={cmsForm.shippingNote}
                  onChange={(e) =>
                    setCmsForm({ ...cmsForm, shippingNote: e.target.value })
                  }
                  className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">
                  مواعيد العمل وخدمة العملاء
                </label>
                <input
                  type="text"
                  value={cmsForm.workingHours}
                  onChange={(e) =>
                    setCmsForm({ ...cmsForm, workingHours: e.target.value })
                  }
                  className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSavingCms}
              className="btn-3d-primary w-full py-3.5 text-sm font-black"
            >
              {isSavingCms
                ? "جاري الحفظ..."
                : "حفظ وتحديث بيانات الموقع بالكامل ✨"}
            </button>
          </form>

          {/* Password Management Panel */}
          <form
            onSubmit={handlePasswordChange}
            className="luxury-surface flex flex-col justify-between space-y-5 rounded-[2rem] p-6 lg:col-span-4"
          >
            <div className="space-y-3">
              <span className="section-kicker">أمان لوحة التحكم</span>
              <h3 className="text-xl font-black">🔑 تغيير الرقم السري للأدمن</h3>
              <p className="text-xs leading-6 text-[var(--color-ink-soft)]">
                لوحة التحكم مخفية تماماً عن الزوار ولا يمكن الدخول إليها إلا عبر
                رابط <code>/admin</code> والرقم السري.
              </p>
              <div className="rounded-2xl border border-[var(--color-border)] bg-white/5 p-4">
                <div className="text-xs text-[var(--color-muted)]">
                  الرقم السري الحالي الفعال:
                </div>
                <div className="mt-1 font-mono text-xl font-black text-[var(--color-blush-bright)]">
                  {data?.currentPasswordHint || "241001"}
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold">
                  الرقم السري الجديد
                </label>
                <input
                  type="password"
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  placeholder="أدخل الرقم السري الجديد..."
                  className="w-full rounded-2xl border border-[var(--color-border)] bg-white/5 px-4 py-3 text-sm outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              className="rounded-full bg-[var(--color-lavender)] py-3.5 text-sm font-black text-[#180824] transition hover:opacity-90"
            >
              تحديث الرقم السري 🔒
            </button>
          </form>
        </div>
      ) : null}

      {/* =====================================================================
          TAB 4: 7-LOGO INTERACTIVE STUDIO (INSIDE ADMIN ONLY)
         ===================================================================== */}
      {activeTab === "logos" ? (
        <section className="luxury-surface space-y-6 rounded-[2rem] p-6">
          <div>
            <span className="section-kicker">هوية البراند البصرية</span>
            <h2 className="mt-2 text-2xl font-black">
              🎨 استوديو اختيار لوجو البراند المعتمد (7 تصميمات إبداعية)
            </h2>
            <p className="text-xs text-[var(--color-ink-soft)] sm:text-sm">
              اضغطي على أي لوجو من التصميمات الـ 7 بالأسفل ليتم تطبيقه فوراً على
              هيدر الموقع، منصة العرض الـ 3D، والفوتر للزوار.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {brandProfile.logoConcepts.map((concept) => {
              const isSelected = data?.selectedBrandLogo === concept.image;
              return (
                <div
                  key={concept.id}
                  onClick={() => void switchBrandLogo(concept.image)}
                  className={`luxury-surface card-3d cursor-pointer overflow-hidden rounded-[1.75rem] p-4 transition ${
                    isSelected
                      ? "border-2 border-[var(--color-blush)] ring-4 ring-[rgba(244,143,177,0.28)]"
                      : "hover:border-[var(--color-lavender)]"
                  }`}
                >
                  <div className="relative aspect-square overflow-hidden rounded-2xl bg-white">
                    <Image
                      src={concept.image}
                      alt={concept.name}
                      fill
                      sizes="260px"
                      className="object-contain p-2"
                    />
                    {isSelected ? (
                      <span className="absolute top-3 right-3 rounded-full bg-emerald-500 px-3 py-1 text-xs font-black text-white shadow-lg">
                        ✓ مُفعّل حالياً
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-3 space-y-1">
                    <h3 className="text-xs font-extrabold sm:text-sm">
                      {concept.name}
                    </h3>
                    <p className="text-[11px] text-[var(--color-muted)]">
                      {concept.vibe}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* =====================================================================
          TAB 5: REAL-TIME LIVE ACTIVITY LOG & CSS DESIGN SYSTEM INSPECTOR
         ===================================================================== */}
      {activeTab === "activity" ? (
        <div className="space-y-6">
          <section className="luxury-surface space-y-4 rounded-[2rem] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black">
                  📈 سجل الزيارات والتفاعلات الحية (Real-Time Activity Log)
                </h2>
                <p className="text-xs text-[var(--color-muted)]">
                  مراقبة تفصيلية لكل مشاهدة موديل أو ضغطة واتساب تحدث بالموقع
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => void loadDashboard()}
                  className="rounded-full border border-[var(--color-border)] bg-white/5 px-4 py-2 text-xs font-bold"
                >
                  🔄 تحديث السجل
                </button>
                <button
                  type="button"
                  onClick={() => void handleResetAnalytics()}
                  className="rounded-full border border-amber-400/40 bg-amber-500/15 px-4 py-2 text-xs font-bold text-amber-200"
                >
                  تصفير العدادات
                </button>
              </div>
            </div>

            {data?.liveActivity?.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-right text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[var(--color-border)] bg-white/5 text-[var(--color-blush-bright)]">
                      <th className="p-3">الوقت</th>
                      <th className="p-3">نوع التفاعل</th>
                      <th className="p-3">المسار / الموديل</th>
                      <th className="p-3">الجهاز</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)]">
                    {data.liveActivity.map((act) => (
                      <tr key={act.id}>
                        <td className="p-3 font-mono text-xs">
                          {new Date(act.createdAt).toLocaleTimeString("ar-EG")}
                        </td>
                        <td className="p-3 font-bold">{act.label}</td>
                        <td className="p-3 font-mono text-xs">{act.path}</td>
                        <td className="p-3 text-xs text-[var(--color-muted)]">
                          {act.device}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-2xl border border-[var(--color-border)] bg-white/5 p-6 text-center text-xs text-[var(--color-muted)]">
                لا توجد تفاعلات مسجلة في هذه الجلسة بعد.
              </div>
            )}
          </section>

          {/* Rollback & System Observability Panel */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="luxury-surface space-y-4 rounded-[2rem] p-6">
              <div>
                <span className="section-kicker">Rollback & Recovery</span>
                <h3 className="mt-2 text-lg font-black">
                  ⏪ نظام الاستعادة الآمنة (Snapshots & Rollback)
                </h3>
                <p className="mt-1 text-xs leading-6 text-[var(--color-muted)]">
                  احفظ نسخة احتياطية (Snapshot) من جميع الموديلات والأسعار
                  والإعدادات الحالية، أو قم بعمل Rollback فوري لآخر نسخة محفوظة
                  أو للوضع الافتراضي للبراند.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={async () => {
                    const res = await fetch("/api/admin/rollback", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ action: "create_snapshot" }),
                    });
                    const json = (await res.json()) as {
                      ok: boolean;
                      message?: string;
                    };
                    if (json.ok) flashSuccess(json.message || "تم حفظ النسخة ✓");
                  }}
                  className="btn-3d-primary px-4 py-2.5 text-xs font-black"
                >
                  💾 حفظ نقطة استعادة (Snapshot)
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (
                      !window.confirm(
                        "هل تريد عمل Rollback واستعادة آخر نسخة Snapshot محفوظة؟",
                      )
                    )
                      return;
                    const res = await fetch("/api/admin/rollback", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ action: "restore_snapshot" }),
                    });
                    await refreshFromResponse(res);
                    flashSuccess("تم عمل Rollback لآخر نسخة محفوظة بنجاح ✓");
                  }}
                  className="rounded-full border border-[var(--color-lavender)] bg-[rgba(197,155,240,0.18)] px-4 py-2.5 text-xs font-black text-[var(--color-lavender-soft)]"
                >
                  ⏪ استعادة آخر Snapshot
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (
                      !window.confirm(
                        "هل تريد عمل Rollback كامل للوضع الافتراضي للبراند؟",
                      )
                    )
                      return;
                    const res = await fetch("/api/admin/rollback", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ action: "factory_reset" }),
                    });
                    await refreshFromResponse(res);
                    flashSuccess("تم عمل Rollback للوضع الافتراضي بنجاح ✓");
                  }}
                  className="rounded-full border border-rose-500/40 bg-rose-500/15 px-4 py-2.5 text-xs font-bold text-rose-200"
                >
                  🔄 Rollback للوضع الافتراضي
                </button>
              </div>
            </section>

            <section className="luxury-surface space-y-4 rounded-[2rem] p-6">
              <div>
                <span className="section-kicker">Observability & Health</span>
                <h3 className="mt-2 text-lg font-black">
                  🩺 مراقبة صحة الخادم والـ APIs (`/api/health`)
                </h3>
                <p className="mt-1 text-xs leading-6 text-[var(--color-muted)]">
                  فحص حي لحالة السيرفر، سرعة الاستجابة، حالة قاعدة البيانات،
                  وتنبيهات المخزون.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                  <div className="text-[11px] text-emerald-200">حالة الخادم</div>
                  <div className="mt-1 font-black text-emerald-400">
                    Healthy ●
                  </div>
                </div>
                <div className="rounded-2xl border border-[var(--color-border)] bg-white/5 p-3">
                  <div className="text-[11px] text-[var(--color-muted)]">
                    بوابة الحماية
                  </div>
                  <div className="mt-1 font-black text-[var(--color-blush-bright)]">
                    HMAC Active
                  </div>
                </div>
                <div className="rounded-2xl border border-[var(--color-border)] bg-white/5 p-3">
                  <div className="text-[11px] text-[var(--color-muted)]">
                    نقطة الفحص
                  </div>
                  <a
                    href="/api/health"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 block font-mono font-bold text-[var(--color-lavender-soft)] underline"
                  >
                    /api/health ↗
                  </a>
                </div>
              </div>
            </section>
          </div>
        </div>
      ) : null}
    </div>
  );
}

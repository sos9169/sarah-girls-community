"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";

import type {
  BrandSiteSettings,
  ProductCategory,
  ProductItem,
  ProductSize,
} from "@/lib/product-types";
import {
  allProductSizes,
  categoryLabels,
  defaultSiteSettings,
} from "@/lib/site-data";

export function FashionStorefront3D({
  initialProducts,
  initialLogo,
  siteSettings,
  customCategories = [],
}: {
  initialProducts: ProductItem[];
  initialLogo: string;
  siteSettings?: BrandSiteSettings;
  customCategories?: { value: string; label: string }[];
}) {
  const site = siteSettings || defaultSiteSettings;
  const [products] = useState<ProductItem[]>(initialProducts);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState<number>(3000);
  const [quickOrderProduct, setQuickOrderProduct] =
    useState<ProductItem | null>(null);
  const [chosenSize, setChosenSize] = useState<ProductSize>("M");
  const [chosenColor, setChosenColor] = useState<string>("وردي بلاش");
  const [chosenQty, setChosenQty] = useState<number>(1);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerCity, setCustomerCity] = useState("القاهرة");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerNotes, setCustomerNotes] = useState("");
  const [orderStatusMsg, setOrderStatusMsg] = useState("");

  // Mobile 3D Showcase Active Slide Index
  const [mobileSlideIdx, setMobileSlideIdx] = useState(0);

  // Interactive 3D Hero Stage Rotation (Desktop)
  const [stageTilt, setStageTilt] = useState({ x: -5, y: 10 });
  const heroStageRef = useRef<HTMLDivElement>(null);

  const runwayProducts = useMemo(() => {
    const featured = products.filter((p) => p.isFeatured3D);
    return (featured.length ? featured : products).slice(0, 6);
  }, [products]);

  useEffect(() => {
    if (!runwayProducts.length) return;
    const timer = setInterval(() => {
      setMobileSlideIdx((prev) => (prev + 1) % runwayProducts.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [runwayProducts.length]);

  function handleHeroMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    const rect = heroStageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const xPct = (event.clientX - rect.left) / rect.width - 0.5;
    const yPct = (event.clientY - rect.top) / rect.height - 0.5;
    setStageTilt({
      x: Number((-yPct * 14).toFixed(2)),
      y: Number((xPct * 18).toFixed(2)),
    });
  }

  function resetHeroMouse() {
    setStageTilt({ x: -5, y: 10 });
  }

  async function trackMetric(slug: string, metric: "views" | "orders") {
    try {
      await fetch(`/api/products/${slug}/analytics`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ metric }),
      });
    } catch {
      // ignore
    }
  }

  async function handleOrderSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!quickOrderProduct) return;

    await trackMetric(quickOrderProduct.slug, "orders");
    await fetch("/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productSlug: quickOrderProduct.slug,
        productTitle: quickOrderProduct.title,
        price: quickOrderProduct.price * chosenQty,
        size: chosenSize,
        color: chosenColor,
        quantity: chosenQty,
        customerName,
        customerPhone,
        customerCity,
        customerAddress,
        notes: customerNotes,
      }),
    });

    const totalPrice = quickOrderProduct.price * chosenQty;
    const text = `أهلاً ${site.brandName} 🌸
أرغب في تأكيد طلب جديد:
• الموديل: *${quickOrderProduct.title}*
• المقاس: ${chosenSize}
• اللون: ${chosenColor}
• العدد: ${chosenQty} قطعة
• الإجمالي: ${totalPrice} ج.م
———————
• الاسم: ${customerName}
• الموبايل: ${customerPhone}
• المحافظة: ${customerCity}
• العنوان: ${customerAddress}${customerNotes ? `\n• ملاحظات: ${customerNotes}` : ""}`;

    setOrderStatusMsg(
      "تم تسجيل طلبكِ بنجاح! جاري تحويلكِ إلى واتساب خدمة العملاء لتأكيد الشحن...",
    );
    window.open(
      `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`,
      "_blank",
    );
  }

  const allCategoryOptions = useMemo(() => {
    const baseEntries = (
      Object.entries(categoryLabels) as [ProductCategory, string][]
    ).map(([value, label]) => ({ value, label }));
    return [...baseEntries, ...customCategories];
  }, [customCategories]);

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const matchesCat =
        !selectedCategory || item.category === selectedCategory;
      const matchesSize =
        !selectedSize || item.sizes.includes(selectedSize as ProductSize);
      const matchesPrice = item.price <= maxPrice;
      const matchesSearch =
        !searchQuery ||
        [
          item.title,
          item.titleEn,
          item.collectionName,
          item.fabric,
          item.categoryLabel,
        ]
          .join(" ")
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      return matchesCat && matchesSize && matchesPrice && matchesSearch;
    });
  }, [products, selectedCategory, selectedSize, maxPrice, searchQuery]);

  const marqueeList = site.marqueeItems?.length
    ? site.marqueeItems
    : defaultSiteSettings.marqueeItems;

  const activeMobileItem =
    runwayProducts[mobileSlideIdx] || runwayProducts[0] || products[0];

  return (
    <div className="w-full overflow-x-hidden space-y-12 pb-20 sm:space-y-20" dir="rtl">
      {/* =====================================================================
          1. 3D INTERACTIVE HERO STAGE & RUNWAY SHOWCASE (MOBILE + DESKTOP)
         ===================================================================== */}
      <section
        id="runway-3d"
        className="relative w-full overflow-hidden pt-4 sm:pt-10 md:pt-14"
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={resetHeroMouse}
        ref={heroStageRef}
      >
        <div className="hero-grid-3d pointer-events-none absolute inset-x-0 bottom-0 h-64 opacity-35 sm:h-80" />
        <div className="orb-3d-pink pointer-events-none absolute -top-10 right-2 h-28 w-28 rounded-full opacity-55 blur-[2px] sm:right-8 sm:h-48 sm:w-48" />
        <div className="orb-3d-lavender pointer-events-none absolute bottom-10 left-2 h-28 w-28 rounded-full opacity-55 blur-[2px] sm:left-8 sm:h-52 sm:w-52" />

        <div className="container-shell relative z-10 grid items-center gap-7 lg:grid-cols-12 lg:gap-12">
          {/* Right Column: Clean Ad-Ready Brand Copy */}
          <div className="space-y-4 text-center sm:space-y-6 lg:col-span-6 lg:text-right">
            <div className="inline-flex max-w-full items-center justify-center lg:justify-start">
              <span className="section-kicker text-center leading-relaxed">
                {site.heroBadge}
              </span>
            </div>

            <h1 className="text-[1.65rem] font-black leading-[1.3] tracking-tight sm:text-5xl xl:text-6xl">
              <span className="block">{site.heroTitle}</span>
              <span className="gradient-text-pink mt-1 block text-[1.85rem] sm:text-5xl xl:text-6xl">
                {site.heroHighlight}
              </span>
            </h1>

            <p className="mx-auto max-w-xl text-xs leading-6 text-[var(--color-ink-soft)] sm:text-base sm:leading-8 lg:mx-0 md:text-lg">
              {site.heroSubtitle}
            </p>

            {/* Primary CTA Buttons */}
            <div className="grid grid-cols-1 gap-2.5 pt-1 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-4 lg:justify-start">
              <a
                href="#catalog"
                className="btn-3d-primary w-full px-6 py-3.5 text-sm sm:w-auto sm:px-7 sm:py-4 md:text-base"
              >
                <span>تسوقي الكولكشن والأسعار</span>
                <span>🛍️</span>
              </a>
              <a
                href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`أهلاً ${site.brandName} 🌸 عايزة أستفسر عن أحدث الموديلات المتاحة!`)}`}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full border border-[var(--color-border)] bg-[rgba(255,255,255,0.06)] px-6 py-3.5 text-center text-xs font-extrabold text-[var(--color-ink)] backdrop-blur-xl transition hover:border-[var(--color-blush)] hover:bg-[rgba(244,143,177,0.14)] sm:w-auto sm:py-4 sm:text-sm"
              >
                <span>💬</span>
                <span>تواصلي مع خدمة العملاء</span>
              </a>
            </div>

            {/* Trust Badges — Clean & Spacious on Mobile */}
            <div className="grid grid-cols-3 gap-2 pt-2 sm:gap-3">
              <div className="glass-panel holographic-border flex flex-col items-center justify-center rounded-2xl px-2 py-2.5 text-center sm:p-4">
                <div className="text-xs font-black text-[var(--color-blush-bright)] sm:text-lg">
                  ✨ خامات فاخرة
                </div>
                <div className="mt-0.5 text-[10px] leading-tight text-[var(--color-muted)] sm:mt-1 sm:text-xs">
                  تقفيل ممتاز ومريح
                </div>
              </div>
              <div className="glass-panel holographic-border flex flex-col items-center justify-center rounded-2xl px-2 py-2.5 text-center sm:p-4">
                <div className="text-xs font-black text-[var(--color-lavender-soft)] sm:text-lg">
                  👁️ معاينة الطلب
                </div>
                <div className="mt-0.5 text-[10px] leading-tight text-[var(--color-muted)] sm:mt-1 sm:text-xs">
                  عند الاستلام
                </div>
              </div>
              <div className="glass-panel holographic-border flex flex-col items-center justify-center rounded-2xl px-2 py-2.5 text-center sm:p-4">
                <div className="text-xs font-black text-emerald-400 sm:text-lg">
                  🚚 شحن سريع
                </div>
                <div className="mt-0.5 text-[10px] leading-tight text-[var(--color-muted)] sm:mt-1 sm:text-xs">
                  لكل المحافظات
                </div>
              </div>
            </div>
          </div>

          {/* Left Column: 3D Showcase Stage */}
          <div className="scene-3d w-full lg:col-span-6">
            {/* ===============================================================
                MOBILE & SMALL SCREEN 3D INTERACTIVE SHOWCASE (No clipping!)
               =============================================================== */}
            <div className="mx-auto w-full max-w-md lg:hidden">
              <div className="luxury-surface holographic-border relative overflow-hidden rounded-[2rem] border border-[rgba(244,143,177,0.38)] bg-[linear-gradient(155deg,rgba(45,18,64,0.92),rgba(21,9,32,0.96))] p-4 shadow-[0_24px_60px_rgba(8,2,15,0.65)]">
                {/* Top Header inside Mobile 3D Stage */}
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-xl border border-[var(--color-blush)] bg-white">
                      <Image
                        src={initialLogo}
                        alt={site.brandName}
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-bold text-[var(--color-blush-bright)]">
                        عرض الكولكشن ثلاثي الأبعاد 3D
                      </div>
                      <div className="text-xs font-black text-white">
                        {site.brandName}
                      </div>
                    </div>
                  </div>
                  <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-extrabold text-[var(--color-lavender-soft)]">
                    {mobileSlideIdx + 1} / {runwayProducts.length}
                  </span>
                </div>

                {/* Featured 3D Floating Card */}
                {activeMobileItem ? (
                  <div
                    onClick={() => {
                      setQuickOrderProduct(activeMobileItem);
                      setChosenSize(activeMobileItem.sizes[0] || "M");
                      setChosenColor(
                        activeMobileItem.colors[0]?.name || "وردي بلاش",
                      );
                    }}
                    className="mobile-3d-card relative aspect-[4/4.3] w-full cursor-pointer overflow-hidden rounded-2xl border-2 border-[rgba(244,143,177,0.45)] bg-[#1d0c2b] shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
                  >
                    <Image
                      src={activeMobileItem.image}
                      alt={activeMobileItem.title}
                      fill
                      sizes="(max-width: 768px) 92vw, 400px"
                      className="object-cover transition-all duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#12061c] via-[#12061c]/25 to-transparent" />

                    <div className="absolute top-3 right-3 left-3 flex items-center justify-between">
                      <span className="rounded-full bg-[var(--color-blush)] px-3 py-1 text-xs font-black text-[#1a0826] shadow-md">
                        {activeMobileItem.price} ج.م
                      </span>
                      <span className="rounded-full border border-white/20 bg-black/50 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-md">
                        {activeMobileItem.discountBadge ||
                          activeMobileItem.categoryLabel}
                      </span>
                    </div>

                    <div className="absolute inset-x-3.5 bottom-3.5 flex items-end justify-between gap-2 text-right text-white">
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-[var(--color-lavender-soft)]">
                          {activeMobileItem.collectionName}
                        </div>
                        <h3 className="truncate text-base font-black">
                          {activeMobileItem.title}
                        </h3>
                      </div>
                      <span className="shrink-0 rounded-full bg-white px-3 py-1.5 text-[11px] font-black text-[#180824] shadow">
                        اطلبيه 🛍️
                      </span>
                    </div>
                  </div>
                ) : null}

                {/* Thumbnail Switcher Strip */}
                <div className="mt-3.5 flex items-center justify-between gap-2">
                  <div className="flex flex-1 gap-1.5 overflow-x-auto py-1 [scrollbar-width:none]">
                    {runwayProducts.map((item, idx) => (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() => setMobileSlideIdx(idx)}
                        className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                          idx === mobileSlideIdx
                            ? "scale-105 border-[var(--color-blush)] ring-2 ring-[rgba(244,143,177,0.4)]"
                            : "border-white/15 opacity-60"
                        }`}
                      >
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* ===============================================================
                LARGE SCREEN 360° 3D SPINNING RUNWAY RING (Desktop lg+)
               =============================================================== */}
            <div
              className="preserve-3d relative mx-auto hidden max-w-[480px] rounded-[2.5rem] border border-[rgba(244,143,177,0.35)] bg-[linear-gradient(155deg,rgba(45,18,64,0.88),rgba(21,9,32,0.94))] p-6 shadow-[0_35px_90px_rgba(8,2,15,0.65),0_0_40px_rgba(244,143,177,0.28)] backdrop-blur-2xl transition-transform duration-200 ease-out lg:block"
              style={{
                transform: `rotateX(${stageTilt.x}deg) rotateY(${stageTilt.y}deg)`,
              }}
            >
              {/* Floating 3D Brand Emblem Badge */}
              <div className="depth-layer-3 float-badge-3d absolute -top-6 -right-3 z-20 flex items-center gap-2.5 rounded-2xl border border-[var(--color-blush)] bg-[rgba(24,10,36,0.95)] p-2.5 shadow-[0_18px_40px_rgba(244,143,177,0.4)]">
                <div className="relative h-11 w-11 overflow-hidden rounded-xl bg-white">
                  <Image
                    src={initialLogo}
                    alt={site.brandName}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div className="pl-2">
                  <div className="text-[11px] font-bold text-[var(--color-blush-bright)]">
                    براند الأناقة الأول
                  </div>
                  <div className="text-xs font-black text-white">
                    {site.brandName}
                  </div>
                </div>
              </div>

              {/* Floating 3D Discount Tag */}
              <div className="depth-layer-2 float-badge-3d absolute -bottom-5 -left-3 z-20 rounded-2xl border border-[var(--color-lavender)] bg-gradient-to-r from-[#f48fb1] to-[#c59bf0] px-4 py-2 text-xs font-black text-[#180824] shadow-xl">
                {site.promoBannerText}
              </div>

              <div className="py-4 text-center">
                <span className="inline-block rounded-full bg-white/10 px-3.5 py-1 text-[11px] font-bold text-[var(--color-lavender-soft)]">
                  ✨ منصة عرض الكولكشن ثلاثية الأبعاد 360°
                </span>
              </div>

              <div className="scene-3d my-4 flex h-[350px] items-center justify-center overflow-visible">
                <div className="runway-ring-3d">
                  {runwayProducts.map((item, index) => {
                    const angle = (360 / runwayProducts.length) * index;
                    return (
                      <div
                        key={item.slug}
                        onClick={() => {
                          setQuickOrderProduct(item);
                          setChosenSize(item.sizes[0] || "M");
                          setChosenColor(item.colors[0]?.name || "وردي بلاش");
                        }}
                        className="runway-item-3d cursor-pointer overflow-hidden border-2 border-[rgba(244,143,177,0.45)] bg-[#1d0c2b] shadow-[0_18px_40px_rgba(0,0,0,0.55)]"
                        style={{
                          transform: `rotateY(${angle}deg) translateZ(225px)`,
                        }}
                      >
                        <div className="relative h-full w-full">
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            sizes="250px"
                            className="object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#12061c] via-transparent to-transparent" />
                          <div className="absolute top-3 right-3 rounded-full bg-[var(--color-blush)] px-3 py-1 text-[11px] font-black text-[#1a0826]">
                            {item.price} ج.م
                          </div>
                          <div className="absolute inset-x-3 bottom-3 text-right text-white">
                            <div className="text-[11px] text-[var(--color-lavender-soft)]">
                              {item.categoryLabel}
                            </div>
                            <div className="line-clamp-1 text-sm font-extrabold">
                              {item.title}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Animated Marquee Ribbon */}
      <div className="w-full overflow-hidden border-y border-[var(--color-border)] bg-[rgba(244,143,177,0.08)] py-3">
        <div className="marquee-track flex items-center gap-8 text-xs font-extrabold text-[var(--color-blush-bright)] sm:gap-10 sm:text-sm">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div key={idx} className="flex items-center gap-8 sm:gap-10">
              {marqueeList.map((item, i) => (
                <span key={i}>{item}</span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* =====================================================================
          2. CLOTHING CATALOG, CATEGORY PILLS & 3D PRODUCT CARDS
         ===================================================================== */}
      <section id="catalog" className="container-shell space-y-6">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div className="space-y-1.5">
            <span className="section-kicker">تسوقي أحدث الموديلات</span>
            <h2 className="text-2xl font-black sm:text-3xl md:text-4xl">
              كتالوج أزياء {site.brandName}
            </h2>
            <p className="text-xs text-[var(--color-ink-soft)] sm:text-sm md:text-base">
              اختاري القسم والمقاس المفضل لكِ، واطلبي الموديل مباشرة مع خدمة
              التوصيل السريع لباب المنزل.
            </p>
          </div>
          <div className="text-xs font-bold text-[var(--color-blush-bright)]">
            الموديلات المتاحة الآن: {filteredProducts.length} موديل
          </div>
        </div>

        {/* Quick Category Chips */}
        <div className="flex gap-2 overflow-x-auto pb-1.5 [scrollbar-width:none]">
          <button
            type="button"
            onClick={() => setSelectedCategory("")}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
              selectedCategory === ""
                ? "bg-[var(--color-blush)] text-[#180824] shadow-lg"
                : "border border-[var(--color-border)] bg-white/5 text-[var(--color-ink)] hover:border-[var(--color-blush)]"
            }`}
          >
            ✨ جميع الأقسام
          </button>
          {allCategoryOptions.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setSelectedCategory(cat.value)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
                selectedCategory === cat.value
                  ? "bg-[var(--color-blush)] text-[#180824] shadow-lg"
                  : "border border-[var(--color-border)] bg-white/5 text-[var(--color-ink)] hover:border-[var(--color-blush)]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="luxury-surface holographic-border rounded-3xl p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحثي عن فستان، هودي، طقم، خامة..."
              className="w-full rounded-2xl border border-[var(--color-border)] bg-[rgba(255,255,255,0.05)] px-4 py-3 text-xs text-[var(--color-ink)] outline-none focus:border-[var(--color-blush)] sm:text-sm"
            />

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] px-4 py-3 text-xs text-[var(--color-ink)] outline-none focus:border-[var(--color-blush)] sm:text-sm"
            >
              <option value="">كل أقسام الملابس</option>
              {allCategoryOptions.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>

            <select
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value)}
              className="w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] px-4 py-3 text-xs text-[var(--color-ink)] outline-none focus:border-[var(--color-blush)] sm:text-sm"
            >
              <option value="">كل المقاسات (XS - XXL)</option>
              {allProductSizes.map((sz) => (
                <option key={sz} value={sz}>
                  مقاس {sz}
                </option>
              ))}
            </select>

            <div className="flex flex-col justify-center rounded-2xl border border-[var(--color-border)] bg-[rgba(255,255,255,0.04)] px-4 py-2.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>الميزانية حتى:</span>
                <span className="text-[var(--color-blush-bright)]">
                  {maxPrice} ج.م
                </span>
              </div>
              <input
                type="range"
                min={300}
                max={3500}
                step={50}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="mt-1.5 accent-[#f48fb1]"
              />
            </div>
          </div>
        </div>

        {/* 3D Product Grid */}
        <div className="scene-3d grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <article
              key={product.slug}
              onMouseEnter={() => void trackMetric(product.slug, "views")}
              className="luxury-surface card-3d holographic-border group flex flex-col overflow-hidden rounded-[1.75rem] sm:rounded-[2rem]"
            >
              <div className="relative aspect-[1.05] overflow-hidden">
                <Image
                  src={product.image}
                  alt={product.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#14071f] via-transparent to-transparent opacity-90" />

                {/* Top Badges */}
                <div className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[var(--color-blush)] px-3 py-1 text-[11px] font-black text-[#180824] shadow-lg sm:text-xs">
                    {product.discountBadge || product.categoryLabel}
                  </span>
                  {product.isBestSeller ? (
                    <span className="rounded-full border border-amber-300/40 bg-amber-400/20 px-2.5 py-1 text-[11px] font-extrabold text-amber-200 backdrop-blur-md">
                      ⭐ الأكثر مبيعاً
                    </span>
                  ) : null}
                </div>

                {/* Title Overlay */}
                <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between text-white">
                  <div>
                    <span className="text-[11px] font-bold text-[var(--color-lavender-soft)]">
                      {product.collectionName}
                    </span>
                    <h3 className="mt-0.5 text-base font-black leading-snug sm:text-xl">
                      {product.title}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-6">
                <div className="space-y-3.5">
                  <p className="line-clamp-2 text-xs leading-6 text-[var(--color-ink-soft)]">
                    {product.description}
                  </p>

                  {/* Price & Fabric Box */}
                  <div className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--color-border)] bg-[rgba(255,255,255,0.04)] px-3.5 py-2.5">
                    <div>
                      <div className="text-[10px] text-[var(--color-muted)]">
                        السعر
                      </div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-lg font-black text-[var(--color-blush-bright)] sm:text-2xl">
                          {product.price} ج.م
                        </span>
                        {product.oldPrice ? (
                          <span className="text-[11px] text-[var(--color-muted)] line-through">
                            {product.oldPrice} ج.م
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <div className="text-left">
                      <div className="text-[10px] text-[var(--color-muted)]">
                        الخامة
                      </div>
                      <div className="text-xs font-bold text-[var(--color-ink)]">
                        {product.fabric}
                      </div>
                    </div>
                  </div>

                  {/* Sizes & Colors */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1">
                      {product.sizes.map((sz) => (
                        <span
                          key={sz}
                          className="rounded-lg border border-[var(--color-border)] bg-[rgba(255,255,255,0.05)] px-2.5 py-0.5 text-xs font-extrabold"
                        >
                          {sz}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {product.colors.map((c) => (
                        <span
                          key={c.name}
                          title={c.name}
                          className="h-4.5 w-4.5 rounded-full border border-white/40 shadow"
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setQuickOrderProduct(product);
                      setChosenSize(product.sizes[0] || "M");
                      setChosenColor(product.colors[0]?.name || "وردي بلاش");
                      setChosenQty(1);
                      setOrderStatusMsg("");
                    }}
                    className="btn-3d-primary py-2.5 text-xs font-black sm:py-3"
                  >
                    اطلبي الآن 🛍️
                  </button>
                  <a
                    href={`https://wa.me/${product.contactWhatsapp || site.whatsapp}?text=${encodeURIComponent(`أهلاً ${site.brandName} 🌸 عايزة أطلب موديل (${product.title}) بسعر ${product.price} ج.م`)}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => void trackMetric(product.slug, "orders")}
                    className="flex items-center justify-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 py-2.5 text-xs font-extrabold text-emerald-300 transition hover:bg-emerald-500/25 sm:py-3"
                  >
                    <span>واتساب</span>
                    <span>💬</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* =====================================================================
          3. BRAND FEATURES & WHY CHOOSE SARAH GIRLS COMMUNITY
         ===================================================================== */}
      <section id="features" className="container-shell space-y-6">
        <div className="space-y-2 text-center">
          <span className="section-kicker">لماذا تختارين براند سارة؟</span>
          <h2 className="text-2xl font-black sm:text-3xl md:text-4xl">
            تجربة تسوق مصممة خصيصاً لراحتكِ وأناقتكِ
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4 sm:gap-5">
          <div className="luxury-surface card-3d holographic-border rounded-3xl p-4 text-center space-y-2.5 sm:p-6">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[rgba(244,143,177,0.18)] text-xl sm:h-14 sm:w-14 sm:text-2xl">
              👗
            </div>
            <h3 className="text-sm font-black sm:text-base">تصميمات حصرية</h3>
            <p className="text-[11px] leading-5 text-[var(--color-ink-soft)] sm:text-xs sm:leading-6">
              أحدث قصات الهوديز، الفساتين، وأطقم الـ Co-ords بألوان الباستيل
              الأنثوية.
            </p>
          </div>

          <div className="luxury-surface card-3d holographic-border rounded-3xl p-4 text-center space-y-2.5 sm:p-6">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[rgba(197,155,240,0.18)] text-xl sm:h-14 sm:w-14 sm:text-2xl">
              ✨
            </div>
            <h3 className="text-sm font-black sm:text-base">خامات مضمونة</h3>
            <p className="text-[11px] leading-5 text-[var(--color-ink-soft)] sm:text-xs sm:leading-6">
              أقمشة قطنية، ساتان حريري، وتريكو ناعم مضاد للوبر بتقفيل دقيق.
            </p>
          </div>

          <div className="luxury-surface card-3d holographic-border rounded-3xl p-4 text-center space-y-2.5 sm:p-6">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-xl sm:h-14 sm:w-14 sm:text-2xl">
              🚚
            </div>
            <h3 className="text-sm font-black sm:text-base">شحن ومعاينة</h3>
            <p className="text-[11px] leading-5 text-[var(--color-ink-soft)] sm:text-xs sm:leading-6">
              {site.shippingNote}
            </p>
          </div>

          <div className="luxury-surface card-3d holographic-border rounded-3xl p-4 text-center space-y-2.5 sm:p-6">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-xl sm:h-14 sm:w-14 sm:text-2xl">
              🔄
            </div>
            <h3 className="text-sm font-black sm:text-base">استبدال مرن</h3>
            <p className="text-[11px] leading-5 text-[var(--color-ink-soft)] sm:text-xs sm:leading-6">
              {site.returnPolicyNote}
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. INTERACTIVE WOMEN'S SIZE GUIDE TABLE
         ===================================================================== */}
      <section id="size-guide" className="container-shell">
        <div className="luxury-surface holographic-border overflow-hidden rounded-3xl p-5 sm:rounded-[2rem] sm:p-8">
          <div>
            <span className="section-kicker">دليل المقاسات القياسي</span>
            <h2 className="mt-2 text-xl font-black sm:text-3xl">
              اختاري مقاسكِ المضبوط بكل سهولة
            </h2>
            <p className="mt-1 text-xs text-[var(--color-ink-soft)] sm:text-sm">
              جدول استرشادي للمقاسات بالوزن ومحيط الصدر والخصر (سم) — اسحبي
              الجدول يميناً ويساراً على الموبايل.
            </p>
          </div>

          <div className="mt-5 overflow-x-auto rounded-2xl border border-[var(--color-border)]">
            <table className="w-full min-w-[480px] border-collapse text-right text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-white/5 text-[var(--color-blush-bright)]">
                  <th className="p-3 font-black">المقاس</th>
                  <th className="p-3 font-black">الوزن (كجم)</th>
                  <th className="p-3 font-black">الصدر (سم)</th>
                  <th className="p-3 font-black">الخصر (سم)</th>
                  <th className="p-3 font-black">الأرداف (سم)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                <tr>
                  <td className="p-3 font-black">XS</td>
                  <td className="p-3">45 - 53 كجم</td>
                  <td className="p-3">80 - 84 سم</td>
                  <td className="p-3">62 - 66 سم</td>
                  <td className="p-3">86 - 90 سم</td>
                </tr>
                <tr>
                  <td className="p-3 font-black">S</td>
                  <td className="p-3">53 - 62 كجم</td>
                  <td className="p-3">85 - 90 سم</td>
                  <td className="p-3">67 - 72 سم</td>
                  <td className="p-3">91 - 96 سم</td>
                </tr>
                <tr>
                  <td className="p-3 font-black">M</td>
                  <td className="p-3">62 - 72 كجم</td>
                  <td className="p-3">91 - 96 سم</td>
                  <td className="p-3">73 - 78 سم</td>
                  <td className="p-3">97 - 102 سم</td>
                </tr>
                <tr>
                  <td className="p-3 font-black">L</td>
                  <td className="p-3">72 - 82 كجم</td>
                  <td className="p-3">97 - 103 سم</td>
                  <td className="p-3">79 - 85 سم</td>
                  <td className="p-3">103 - 109 سم</td>
                </tr>
                <tr>
                  <td className="p-3 font-black">XL</td>
                  <td className="p-3">82 - 92 كجم</td>
                  <td className="p-3">104 - 110 سم</td>
                  <td className="p-3">86 - 94 سم</td>
                  <td className="p-3">110 - 117 سم</td>
                </tr>
                <tr>
                  <td className="p-3 font-black">XXL</td>
                  <td className="p-3">92 - 105 كجم</td>
                  <td className="p-3">111 - 118 سم</td>
                  <td className="p-3">95 - 104 سم</td>
                  <td className="p-3">118 - 126 سم</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. COMMUNITY HUB (TikTok, Facebook Group & Direct Contact 01091286997)
         ===================================================================== */}
      <section id="community" className="container-shell">
        <div className="luxury-surface holographic-border relative overflow-hidden rounded-3xl p-5 sm:rounded-[2.25rem] sm:p-10 md:p-12">
          <div className="orb-3d-pink pointer-events-none absolute -bottom-16 -left-16 h-52 w-52 rounded-full opacity-35" />
          <div className="relative z-10 grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="space-y-3 text-center lg:col-span-7 lg:text-right">
              <span className="section-kicker">انضمي لمجتمع بنات سارة</span>
              <h2 className="text-xl font-black sm:text-3xl md:text-5xl">
                تابعي أحدث فيديوهات التنسيق والعروض الحصرية على تيك توك وفيسبوك
              </h2>
              <p className="text-xs leading-7 text-[var(--color-ink-soft)] sm:text-sm md:text-base">
                نشارككِ يومياً فيديوهات تنسيق الإطلالات (Styling Reels) على حساب
                التيك توك الرسمي ومسابقات وخصومات حصرية لعضوات جروب الفيسبوك،
                ويمكنكِ الطلب أو الاستفسار مباشرة عبر الهاتف والواتساب على رقم{" "}
                <strong className="text-[var(--color-blush-bright)]">
                  {site.phone}
                </strong>
                .
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-4 lg:col-span-5">
              <a
                href={site.tiktokUrl}
                target="_blank"
                rel="noreferrer"
                className="card-3d flex flex-col items-center justify-center gap-2 rounded-2xl border border-[var(--color-border)] bg-[rgba(255,255,255,0.06)] p-3.5 text-center transition hover:border-[var(--color-blush)] sm:rounded-3xl sm:p-5"
              >
                <span className="text-2xl sm:text-3xl">🎵</span>
                <div className="text-xs font-black sm:text-sm">تيك توك</div>
                <span className="truncate max-w-full text-[10px] text-[var(--color-blush-bright)] sm:text-xs">
                  {site.tiktokHandle}
                </span>
              </a>

              <a
                href={site.facebookGroupUrl}
                target="_blank"
                rel="noreferrer"
                className="card-3d flex flex-col items-center justify-center gap-2 rounded-2xl border border-[var(--color-border)] bg-[rgba(255,255,255,0.06)] p-3.5 text-center transition hover:border-[var(--color-lavender)] sm:rounded-3xl sm:p-5"
              >
                <span className="text-2xl sm:text-3xl">👥</span>
                <div className="text-xs font-black sm:text-sm">فيسبوك</div>
                <span className="text-[10px] text-[var(--color-lavender-soft)] sm:text-xs">
                  جروب البنات
                </span>
              </a>

              <a
                href={`https://wa.me/${site.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="card-3d flex flex-col items-center justify-center gap-2 rounded-2xl border border-emerald-400/30 bg-emerald-500/15 p-3.5 text-center transition hover:border-emerald-400 sm:rounded-3xl sm:p-5"
              >
                <span className="text-2xl sm:text-3xl">📞</span>
                <div className="text-xs font-black sm:text-sm">واتساب</div>
                <span className="text-[10px] font-bold text-emerald-300 sm:text-xs">
                  {site.phone}
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          FLOATING WHATSAPP QUICK ORDER BUTTON (Compact on Mobile)
         ===================================================================== */}
      <a
        href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`أهلاً ${site.brandName} 🌸 عايزة أطلب من الكولكشن الجديد!`)}`}
        target="_blank"
        rel="noreferrer"
        aria-label="تواصلي عبر واتساب"
        className="fixed bottom-4 left-4 z-40 flex items-center gap-1.5 rounded-full border border-emerald-300/40 bg-gradient-to-r from-emerald-500 to-green-600 px-3.5 py-2.5 text-xs font-black text-white shadow-[0_10px_25px_rgba(16,185,129,0.45)] transition hover:scale-105 sm:bottom-5 sm:left-5 sm:px-5 sm:py-3.5 sm:text-sm"
      >
        <span>💬</span>
        <span>واتساب</span>
      </a>

      {/* =====================================================================
          QUICK 3D ORDER MODAL
         ===================================================================== */}
      {quickOrderProduct ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-md sm:p-4">
          <div className="luxury-surface holographic-border relative my-auto w-full max-w-lg rounded-3xl p-5 sm:rounded-[2rem] sm:p-8">
            <button
              type="button"
              onClick={() => setQuickOrderProduct(null)}
              className="absolute top-4 left-4 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] bg-white/10 text-xs sm:h-9 sm:w-9 sm:text-sm"
            >
              ✕
            </button>

            <span className="section-kicker">طلب سريع ومباشر</span>
            <h3 className="mt-2.5 text-base font-black sm:text-xl">
              {quickOrderProduct.title}
            </h3>
            <p className="mt-1 text-xs font-bold text-[var(--color-blush-bright)] sm:text-sm">
              سعر القطعة: {quickOrderProduct.price} ج.م • الإجمالي:{" "}
              {quickOrderProduct.price * chosenQty} ج.م
            </p>

            <form onSubmit={handleOrderSubmit} className="mt-4 space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] font-bold">
                    المقاس
                  </label>
                  <select
                    value={chosenSize}
                    onChange={(e) =>
                      setChosenSize(e.target.value as ProductSize)
                    }
                    className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] px-2.5 py-2 text-xs sm:text-sm"
                  >
                    {quickOrderProduct.sizes.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold">
                    اللون
                  </label>
                  <select
                    value={chosenColor}
                    onChange={(e) => setChosenColor(e.target.value)}
                    className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] px-2.5 py-2 text-xs sm:text-sm"
                  >
                    {quickOrderProduct.colors.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold">
                    العدد
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={chosenQty}
                    onChange={(e) =>
                      setChosenQty(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] px-2.5 py-2 text-xs sm:text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="الاسم بالكامل *"
                  className="w-full rounded-xl border border-[var(--color-border)] bg-white/5 px-3.5 py-2.5 text-xs outline-none sm:text-sm"
                />
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="رقم الموبايل / الواتساب *"
                  className="w-full rounded-xl border border-[var(--color-border)] bg-white/5 px-3.5 py-2.5 text-xs outline-none sm:text-sm"
                />
              </div>

              <div className="grid gap-2.5 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  value={customerCity}
                  onChange={(e) => setCustomerCity(e.target.value)}
                  placeholder="المحافظة *"
                  className="w-full rounded-xl border border-[var(--color-border)] bg-white/5 px-3.5 py-2.5 text-xs outline-none sm:text-sm"
                />
                <input
                  type="text"
                  required
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder="العنوان بالتفصيل *"
                  className="w-full rounded-xl border border-[var(--color-border)] bg-white/5 px-3.5 py-2.5 text-xs outline-none sm:col-span-2 sm:text-sm"
                />
              </div>

              <input
                type="text"
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                placeholder="ملاحظات إضافية (اختياري)"
                className="w-full rounded-xl border border-[var(--color-border)] bg-white/5 px-3.5 py-2.5 text-xs outline-none sm:text-sm"
              />

              {orderStatusMsg ? (
                <div className="rounded-xl bg-emerald-500/20 px-3.5 py-2.5 text-xs font-bold text-emerald-200">
                  {orderStatusMsg}
                </div>
              ) : null}

              <button
                type="submit"
                className="btn-3d-primary w-full py-3 text-xs font-black sm:py-3.5 sm:text-sm"
              >
                تأكيد الطلب وإرسال عبر واتساب ✨
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

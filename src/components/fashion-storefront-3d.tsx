"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

import type {
  BrandSiteSettings,
  ProductCategory,
  ProductItem,
  ProductSize,
} from "@/lib/product-types";
import {
  allProductSizes,
  categoryLabels,
  categoryLabelsEn,
  defaultSiteSettings,
} from "@/lib/site-data";

function ArrowIcon() {
  return (
    <svg className="arrow-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2a9.84 9.84 0 0 0-8.5 14.83L2 22l5.3-1.39A9.85 9.85 0 1 0 12.04 2Zm0 17.97a8.13 8.13 0 0 1-4.15-1.14l-.3-.18-3.14.82.84-3.06-.2-.32a8.14 8.14 0 1 1 6.95 3.88Zm4.46-6.1c-.24-.12-1.44-.71-1.66-.79-.22-.08-.39-.12-.55.12-.16.24-.63.79-.77.95-.14.16-.28.18-.53.06-.24-.12-1.03-.38-1.96-1.21-.73-.65-1.21-1.45-1.35-1.69-.14-.24-.02-.37.1-.5.11-.1.24-.28.37-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.42.06-.65.3-.22.24-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.16 1.7 2.6 4.12 3.64.58.25 1.03.4 1.38.51.58.18 1.1.16 1.51.1.46-.07 1.44-.59 1.64-1.16.2-.57.2-1.05.14-1.16-.06-.1-.22-.16-.47-.28Z" />
    </svg>
  );
}

function FeatureIcon({ kind }: { kind: "design" | "quality" | "delivery" | "exchange" }) {
  if (kind === "delivery") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M3 6h11v11H3V6Zm11 4h4l3 3v4h-7v-7ZM7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm11 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === "exchange") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M20 7v5h-5M4 17v-5h5m10.2-4.2A8 8 0 0 0 5.3 6.3L4 8m16 8-1.3 1.7a8 8 0 0 1-9.9-1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === "quality") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="m12 3 2.6 2.1 3.3-.1.9 3.2 2.6 2-1.3 3.1.4 3.3-3.1 1.1-1.9 2.7-3.2-.9-3.2.9-1.9-2.7-3.1-1.1.4-3.3L5.2 10l2.6-2 .9-3.2 3.3.1L12 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M9 4h6l2 4-2 11H9L7 8l2-4Zm-2 4h10M12 4v15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function FashionStorefront3D({
  initialProducts,
  initialLogo,
  siteSettings,
  customCategories = [],
  lang = "ar",
}: {
  initialProducts: ProductItem[];
  initialLogo: string;
  siteSettings?: BrandSiteSettings;
  customCategories?: { value: string; label: string; labelEn?: string }[];
  lang?: "ar" | "en";
}) {
  const site = siteSettings || defaultSiteSettings;
  const isEn = lang === "en";
  const [products] = useState<ProductItem[]>(initialProducts);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState<number>(3500);
  const [quickOrderProduct, setQuickOrderProduct] = useState<ProductItem | null>(null);
  const [chosenSize, setChosenSize] = useState<ProductSize>("M");
  const [chosenColor, setChosenColor] = useState<string>("وردي بلاش");
  const [chosenQty, setChosenQty] = useState<number>(1);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerCity, setCustomerCity] = useState("القاهرة");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerNotes, setCustomerNotes] = useState("");
  const [orderStatusMsg, setOrderStatusMsg] = useState("");
  const [stageTilt, setStageTilt] = useState({ x: 0, y: 0 });

  const heroProducts = useMemo(() => {
    const featured = products.filter((product) => product.isFeatured3D);
    return (featured.length ? featured : products).slice(0, 3);
  }, [products]);

  const heroPrimary = heroProducts.find((product) => product.category === "dresses") || heroProducts[0];
  const heroSecondary = heroProducts.find((product) => product.slug !== heroPrimary?.slug);
  const heroDetail = heroProducts.find(
    (product) => product.slug !== heroPrimary?.slug && product.slug !== heroSecondary?.slug,
  );

  useEffect(() => {
    if (!quickOrderProduct) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setQuickOrderProduct(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [quickOrderProduct]);

  function handleHeroPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const horizontal = (event.clientX - rect.left) / rect.width - 0.5;
    const vertical = (event.clientY - rect.top) / rect.height - 0.5;
    setStageTilt({
      x: Number((-vertical * 4).toFixed(2)),
      y: Number((horizontal * 6).toFixed(2)),
    });
  }

  function resetHeroPointer() {
    setStageTilt({ x: 0, y: 0 });
  }

  function openQuickOrder(product: ProductItem) {
    trackEvent("view_product", product.slug, `فتح طلب: ${product.title}`);
    setQuickOrderProduct(product);
    setChosenSize(product.sizes[0] || "M");
    setChosenColor(
      isEn
        ? product.colors[0]?.nameEn || product.colors[0]?.name || "Blush Pink"
        : product.colors[0]?.name || "وردي بلاش",
    );
    setChosenQty(1);
    setOrderStatusMsg("");
  }

  function trackEvent(
    type: "view_product" | "whatsapp_click" | "order",
    slug?: string,
    label?: string,
  ) {
    try {
      void fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, slug, label, path: slug ? `/#${slug}` : "/" }),
      });
    } catch {
      // Analytics must not block the storefront.
    }
  }

  async function handleOrderSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!quickOrderProduct) return;

    const productTitle = isEn ? quickOrderProduct.titleEn : quickOrderProduct.title;
    trackEvent("order", quickOrderProduct.slug, `طلب: ${quickOrderProduct.title}`);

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
    const text = isEn
      ? `Hello ${site.brandName}
I’d like to confirm my order:
• Item: *${productTitle}*
• Size: ${chosenSize}
• Color: ${chosenColor}
• Qty: ${chosenQty}
• Total: ${totalPrice} EGP
———————
• Name: ${customerName}
• Phone: ${customerPhone}
• City: ${customerCity}
• Address: ${customerAddress}${customerNotes ? `\n• Notes: ${customerNotes}` : ""}`
      : `أهلاً ${site.brandName}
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
      isEn
        ? "Order saved! Redirecting you to WhatsApp to confirm delivery..."
        : "تم تسجيل طلبكِ بنجاح! جاري تحويلكِ إلى واتساب خدمة العملاء لتأكيد الشحن...",
    );
    window.open(`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`, "_blank");
  }

  const allCategoryOptions = useMemo(() => {
    const baseEntries = (
      Object.entries(categoryLabels) as [ProductCategory, string][]
    ).map(([value, label]) => ({
      value,
      label: isEn ? categoryLabelsEn[value] : label,
    }));
    const custom = customCategories.map((category) => ({
      value: category.value,
      label: isEn ? category.labelEn || category.label : category.label,
    }));
    return [...baseEntries, ...custom];
  }, [customCategories, isEn]);

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const matchesCategory = !selectedCategory || item.category === selectedCategory;
      const matchesSize = !selectedSize || item.sizes.includes(selectedSize as ProductSize);
      const matchesPrice = item.price <= maxPrice;
      const matchesSearch =
        !searchQuery ||
        [
          item.title,
          item.titleEn,
          item.collectionName,
          item.collectionNameEn,
          item.fabric,
          item.fabricEn,
          item.categoryLabel,
        ]
          .join(" ")
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSize && matchesPrice && matchesSearch;
    });
  }, [products, selectedCategory, selectedSize, maxPrice, searchQuery]);

  return (
    <div className="storefront overflow-x-clip pb-20 sm:pb-28" dir={isEn ? "ltr" : "rtl"}>
      <section id="runway-3d" className="editorial-hero">
        <div className="editorial-hero-wash" aria-hidden="true" />
        <div className="container-shell editorial-hero-grid">
          <div className="editorial-hero-copy editorial-reveal">
            <p className="editorial-kicker">
              <span aria-hidden="true" />
              {isEn ? site.heroBadgeEn || defaultSiteSettings.heroBadgeEn : site.heroBadge}
            </p>
            <h1 className="editorial-title">
              <span>
                {isEn ? site.heroTitleEn || defaultSiteSettings.heroTitleEn : site.heroTitle}
              </span>
              <em>{site.heroHighlight}</em>
            </h1>
            <p className="editorial-intro">
              {isEn ? site.heroSubtitleEn || defaultSiteSettings.heroSubtitleEn : site.heroSubtitle}
            </p>
            <div className="editorial-actions">
              <a href="#catalog" className="editorial-primary-button">
                {isEn ? "Shop Collection & Prices" : "تسوقي الكولكشن والأسعار"}
                <ArrowIcon />
              </a>
              <a
                href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(
                  isEn
                    ? `Hello ${site.brandName}, I’d like to ask about your latest collection!`
                    : `أهلاً ${site.brandName}، عايزة أستفسر عن أحدث الموديلات المتاحة!`,
                )}`}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent("whatsapp_click", undefined, "ضغطة واتساب (الهيرو)")}
                className="editorial-secondary-button"
              >
                <WhatsAppIcon />
                {isEn ? "Chat With Customer Care" : "تواصلي مع خدمة العملاء"}
              </a>
            </div>
            <div className="editorial-trust" aria-label={isEn ? "Store benefits" : "مميزات المتجر"}>
              <span>{isEn ? "Selected fabrics" : "خامات مختارة"}</span>
              <span>{isEn ? "Inspect on delivery" : "معاينة عند الاستلام"}</span>
              <span>{isEn ? "Nationwide delivery" : "شحن لكل المحافظات"}</span>
            </div>
          </div>

          <div
            className="editorial-hero-stage"
            onPointerMove={handleHeroPointerMove}
            onPointerLeave={resetHeroPointer}
            style={{
              transform: `perspective(1400px) rotateX(${stageTilt.x}deg) rotateY(${stageTilt.y}deg)`,
            }}
          >
            <div className="editorial-hero-visual editorial-reveal" style={{ animationDelay: "120ms" }}>
              <div className="editorial-season-card">
                <Image src={initialLogo} alt={site.brandName} width={44} height={44} sizes="44px" />
                <div>
                  <span>{isEn ? "New season edit" : "اختيارات الموسم الجديد"}</span>
                  <strong>{site.brandName}</strong>
                </div>
              </div>

              {heroPrimary ? (
                <button
                  type="button"
                  className="editorial-image-main"
                  onClick={() => openQuickOrder(heroPrimary)}
                  aria-label={`${isEn ? "Order" : "اطلبي"} ${isEn ? heroPrimary.titleEn : heroPrimary.title}`}
                >
                  <Image
                    src={heroPrimary.image}
                    alt={isEn ? heroPrimary.titleEn : heroPrimary.title}
                    fill
                    priority
                    sizes="(max-width: 767px) 82vw, (max-width: 1199px) 48vw, 43vw"
                    className="object-cover"
                  />
                  <span className="editorial-image-caption">
                    <span>{isEn ? "The signature look" : "الإطلالة المميزة"}</span>
                    <strong>{isEn ? heroPrimary.titleEn : heroPrimary.title}</strong>
                  </span>
                </button>
              ) : null}

              {heroSecondary ? (
                <button
                  type="button"
                  className="editorial-image-secondary"
                  onClick={() => openQuickOrder(heroSecondary)}
                  aria-label={`${isEn ? "Order" : "اطلبي"} ${isEn ? heroSecondary.titleEn : heroSecondary.title}`}
                >
                  <Image
                    src={heroSecondary.image}
                    alt={isEn ? heroSecondary.titleEn : heroSecondary.title}
                    fill
                    sizes="(max-width: 767px) 42vw, 22vw"
                    className="object-cover"
                  />
                </button>
              ) : null}

              <div className="editorial-look-note">
                <span>{isEn ? "Selected for you" : "مختار لكِ"}</span>
                <strong>
                  {heroDetail
                    ? isEn ? heroDetail.titleEn : heroDetail.title
                    : isEn ? "Soft shapes. Strong presence." : "تفاصيل ناعمة وحضور مختلف."}
                </strong>
                <span>
                  {heroDetail
                    ? `${heroDetail.price} ${isEn ? "EGP" : "ج.م"}`
                    : isEn ? site.brandName : "بإطلالة تشبهكِ"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="editorial-service-strip" aria-label={isEn ? "Service highlights" : "مميزات الخدمة"}>
        <div className="container-shell editorial-service-list">
          <div>
            <span>01</span>
            <p>{isEn ? site.shippingNoteEn || defaultSiteSettings.shippingNoteEn : site.shippingNote}</p>
          </div>
          <div>
            <span>02</span>
            <p>{isEn ? site.returnPolicyNoteEn || defaultSiteSettings.returnPolicyNoteEn : site.returnPolicyNote}</p>
          </div>
          <div>
            <span>03</span>
            <p>{isEn ? site.workingHoursEn || defaultSiteSettings.workingHoursEn : site.workingHours}</p>
          </div>
        </div>
      </section>

      <section id="catalog" className="editorial-section container-shell">
        <header className="editorial-section-heading">
          <div>
            <p className="editorial-kicker">
              <span aria-hidden="true" />
              {isEn ? "Shop latest styles" : "تسوقي أحدث الموديلات"}
            </p>
            <h2>{isEn ? `${site.brandName} Collection` : `كتالوج أزياء ${site.brandName}`}</h2>
            <p>
              {isEn
                ? "Choose your favorite category, size, and color, and order directly to your door."
                : "اختاري القسم والمقاس المفضل لكِ، واطلبي الموديل مباشرة مع خدمة التوصيل السريع لباب المنزل."}
            </p>
          </div>
          <span className="catalog-count">
            {isEn ? `${filteredProducts.length} available styles` : `${filteredProducts.length} موديل متاح الآن`}
          </span>
        </header>

        <div className="catalog-chips" role="group" aria-label={isEn ? "Product categories" : "أقسام المنتجات"}>
          <button
            type="button"
            onClick={() => setSelectedCategory("")}
            className={`catalog-chip ${selectedCategory === "" ? "is-active" : ""}`}
            aria-pressed={selectedCategory === ""}
          >
            {isEn ? "All Categories" : "جميع الأقسام"}
          </button>
          {allCategoryOptions.map((category) => (
            <button
              key={category.value}
              type="button"
              onClick={() => setSelectedCategory(category.value)}
              className={`catalog-chip ${selectedCategory === category.value ? "is-active" : ""}`}
              aria-pressed={selectedCategory === category.value}
            >
              {category.label}
            </button>
          ))}
        </div>

        <div className="catalog-filters">
          <label className="catalog-search">
            <span className="sr-only">{isEn ? "Search products" : "ابحثي عن منتج"}</span>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.6" />
              <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={isEn ? "Search dress, hoodie, co-ord, fabric..." : "ابحثي عن فستان، هودي، طقم، خامة..."}
            />
          </label>

          <select
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
            className="catalog-input"
            aria-label={isEn ? "Filter by category" : "فلترة حسب القسم"}
          >
            <option value="">{isEn ? "All Categories" : "كل أقسام الملابس"}</option>
            {allCategoryOptions.map((category) => (
              <option key={category.value} value={category.value}>{category.label}</option>
            ))}
          </select>

          <select
            value={selectedSize}
            onChange={(event) => setSelectedSize(event.target.value)}
            className="catalog-input"
            aria-label={isEn ? "Filter by size" : "فلترة حسب المقاس"}
          >
            <option value="">{isEn ? "All Sizes (XS - XXL)" : "كل المقاسات (XS - XXL)"}</option>
            {allProductSizes.map((size) => (
              <option key={size} value={size}>{isEn ? `Size ${size}` : `مقاس ${size}`}</option>
            ))}
          </select>

          <label className="catalog-budget">
            <span>
              {isEn ? "Max price" : "الميزانية حتى"}
              <strong>{maxPrice} {isEn ? "EGP" : "ج.م"}</strong>
            </span>
            <input
              type="range"
              min={300}
              max={3500}
              step={50}
              value={maxPrice}
              onChange={(event) => setMaxPrice(Number(event.target.value))}
              aria-label={isEn ? "Maximum price" : "أقصى سعر"}
            />
          </label>
        </div>

        {filteredProducts.length ? (
          <div className="catalog-grid">
            {filteredProducts.map((product) => {
              const productTitle = isEn ? product.titleEn : product.title;
              const productFabric = isEn ? product.fabricEn || product.fabric : product.fabric;
              const productCollection = isEn
                ? product.collectionNameEn || product.collectionName
                : product.collectionName;
              const productBadge = isEn
                ? product.discountBadgeEn || product.discountBadge || product.categoryLabelEn
                : product.discountBadge || product.categoryLabel;

              return (
                <article key={product.slug} className="product-card">
                  <div className="product-card-image">
                    <Image
                      src={product.image}
                      alt={productTitle}
                      fill
                      sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                      className="object-cover"
                    />
                    <div className="product-badges">
                      <span>{productBadge}</span>
                      {product.isBestSeller ? (
                        <span className="product-best-seller">{isEn ? "Best Seller" : "الأكثر مبيعاً"}</span>
                      ) : null}
                    </div>
                    <button type="button" className="product-quick-view" onClick={() => openQuickOrder(product)}>
                      {isEn ? "Quick order" : "اطلبي بسرعة"}
                      <ArrowIcon />
                    </button>
                  </div>

                  <div className="product-card-body">
                    <div className="product-card-heading">
                      <div>
                        <p>{productCollection}</p>
                        <h3>{productTitle}</h3>
                      </div>
                      <div className="product-price">
                        <strong>{product.price} <small>{isEn ? "EGP" : "ج.م"}</small></strong>
                        {product.oldPrice ? <del>{product.oldPrice} {isEn ? "EGP" : "ج.م"}</del> : null}
                      </div>
                    </div>

                    <p className="product-fabric">
                      <span>{isEn ? "Fabric" : "الخامة"}</span>
                      {productFabric}
                    </p>

                    <div className="product-meta">
                      <div className="product-sizes" aria-label={isEn ? "Available sizes" : "المقاسات المتاحة"}>
                        {product.sizes.map((size) => <span key={size}>{size}</span>)}
                      </div>
                      <div className="product-colors" aria-label={isEn ? "Available colors" : "الألوان المتاحة"}>
                        {product.colors.map((color) => (
                          <span
                            key={`${color.name}-${color.hex}`}
                            title={isEn ? color.nameEn || color.name : color.name}
                            style={{ backgroundColor: color.hex }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="product-actions">
                      <button type="button" className="product-order-button" onClick={() => openQuickOrder(product)}>
                        {isEn ? "Order Now" : "اطلبي الآن"}
                        <ArrowIcon />
                      </button>
                      <a
                        href={`https://wa.me/${product.contactWhatsapp || site.whatsapp}?text=${encodeURIComponent(
                          isEn
                            ? `Hello ${site.brandName}, I’d like to order (${productTitle}) for ${product.price} EGP`
                            : `أهلاً ${site.brandName}، عايزة أطلب موديل (${product.title}) بسعر ${product.price} ج.م`,
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => trackEvent("whatsapp_click", product.slug, `ضغطة واتساب على: ${product.title}`)}
                        className="product-whatsapp-button"
                        aria-label={isEn ? `Order ${productTitle} on WhatsApp` : `اطلبي ${product.title} عبر واتساب`}
                      >
                        <WhatsAppIcon />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="catalog-empty">
            <h3>{isEn ? "No styles match these filters" : "لا توجد موديلات بهذه المواصفات"}</h3>
            <p>{isEn ? "Try a different category, size, or budget." : "جرّبي قسم أو مقاس أو ميزانية مختلفة."}</p>
            <button
              type="button"
              className="editorial-secondary-button"
              onClick={() => {
                setSelectedCategory("");
                setSelectedSize("");
                setSearchQuery("");
                setMaxPrice(3500);
              }}
            >
              {isEn ? "Reset filters" : "إعادة ضبط الفلاتر"}
            </button>
          </div>
        )}
      </section>

      <section id="features" className="editorial-section container-shell">
        <header className="editorial-section-heading editorial-section-heading-centered">
          <div>
            <p className="editorial-kicker">
              <span aria-hidden="true" />
              {isEn ? "Why Sarah Girls Community?" : "لماذا تختارين براند سارة؟"}
            </p>
            <h2>{isEn ? "Made for your style and comfort" : "مصممة لراحتكِ وأناقتكِ"}</h2>
          </div>
        </header>

        <div className="editorial-features">
          {[
            {
              kind: "design" as const,
              title: isEn ? "Exclusive Designs" : "تصميمات حصرية",
              text: isEn
                ? "Latest hoodies, satin dresses, and co-ords in signature pastel shades."
                : "أحدث قصات الهوديز، الفساتين، وأطقم الـ Co-ords بألوان الباستيل الأنثوية.",
            },
            {
              kind: "quality" as const,
              title: isEn ? "Guaranteed Quality" : "خامات مضمونة",
              text: isEn
                ? "Premium cotton, silk satin, and anti-pilling knits with tailored stitching."
                : "أقمشة قطنية، ساتان حريري، وتريكو ناعم مضاد للوبر بتقفيل دقيق.",
            },
            {
              kind: "delivery" as const,
              title: isEn ? "Fast Delivery" : "شحن ومعاينة",
              text: isEn ? site.shippingNoteEn || defaultSiteSettings.shippingNoteEn : site.shippingNote,
            },
            {
              kind: "exchange" as const,
              title: isEn ? "Easy Exchange" : "استبدال مرن",
              text: isEn ? site.returnPolicyNoteEn || defaultSiteSettings.returnPolicyNoteEn : site.returnPolicyNote,
            },
          ].map((feature) => (
            <article key={feature.kind} className="editorial-feature">
              <span className="editorial-feature-icon"><FeatureIcon kind={feature.kind} /></span>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="size-guide" className="editorial-section container-shell">
        <div className="editorial-size-card">
          <div className="editorial-size-copy">
            <p className="editorial-kicker">
              <span aria-hidden="true" />
              {isEn ? "Standard Size Guide" : "دليل المقاسات القياسي"}
            </p>
            <h2>{isEn ? "Find your perfect fit" : "اختاري مقاسكِ المضبوط"}</h2>
            <p>
              {isEn
                ? "Measurements by weight (kg) and bust, waist, and hips (cm)."
                : "جدول استرشادي بالمقاس والوزن ومحيط الصدر والخصر — اسحبي الجدول على الموبايل."}
            </p>
          </div>
          <div className="editorial-table-wrap" tabIndex={0} role="region" aria-label={isEn ? "Scrollable size guide" : "جدول المقاسات القابل للتمرير"}>
            <table className={isEn ? "text-left" : "text-right"}>
              <thead>
                <tr>
                  <th>{isEn ? "Size" : "المقاس"}</th>
                  <th>{isEn ? "Weight (kg)" : "الوزن (كجم)"}</th>
                  <th>{isEn ? "Bust (cm)" : "الصدر (سم)"}</th>
                  <th>{isEn ? "Waist (cm)" : "الخصر (سم)"}</th>
                  <th>{isEn ? "Hips (cm)" : "الأرداف (سم)"}</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["XS", "45 - 53", "80 - 84", "62 - 66", "86 - 90"],
                  ["S", "53 - 62", "85 - 90", "67 - 72", "91 - 96"],
                  ["M", "62 - 72", "91 - 96", "73 - 78", "97 - 102"],
                  ["L", "72 - 82", "97 - 103", "79 - 85", "103 - 109"],
                  ["XL", "82 - 92", "104 - 110", "86 - 94", "110 - 117"],
                  ["XXL", "92 - 105", "111 - 118", "95 - 104", "118 - 126"],
                ].map((row) => (
                  <tr key={row[0]}>
                    {row.map((cell, index) =>
                      index === 0 ? <th key={cell} scope="row">{cell}</th> : <td key={cell}>{cell}</td>,
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section id="community" className="editorial-section container-shell">
        <div className="editorial-community">
          <div className="editorial-community-copy">
            <p className="editorial-kicker">
              <span aria-hidden="true" />
              {isEn ? "Join Our Girls Community" : "انضمي لمجتمع بنات سارة"}
            </p>
            <h2>{isEn ? "Daily styling. Exclusive offers." : "تنسيقات يومية وعروض حصرية."}</h2>
            <p>
              {isEn
                ? "Follow our styling reels, join the Facebook group, or reach us directly on WhatsApp."
                : "تابعي فيديوهات التنسيق، انضمي لجروب الفيسبوك، أو تواصلي معنا مباشرة عبر واتساب."}
            </p>
            <a href={`tel:${site.phone}`} className="editorial-community-phone" dir="ltr">{site.phone}</a>
          </div>
          <div className="editorial-community-links">
            <a href={site.tiktokUrl} target="_blank" rel="noreferrer">
              <span>{isEn ? "TikTok" : "تيك توك"}</span>
              <strong dir="ltr">{site.tiktokHandle}</strong>
              <ArrowIcon />
            </a>
            <a href={site.facebookGroupUrl} target="_blank" rel="noreferrer">
              <span>{isEn ? "Facebook" : "فيسبوك"}</span>
              <strong>{isEn ? "Girls Group" : "جروب البنات"}</strong>
              <ArrowIcon />
            </a>
            <a
              href={`https://wa.me/${site.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackEvent("whatsapp_click", undefined, "ضغطة واتساب (المجتمع)")}
            >
              <span>{isEn ? "WhatsApp" : "واتساب"}</span>
              <strong>{isEn ? "Order directly" : "اطلبي مباشرة"}</strong>
              <WhatsAppIcon />
            </a>
          </div>
        </div>
      </section>

      <a
        href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(
          isEn
            ? `Hello ${site.brandName}, I want to order from the new collection!`
            : `أهلاً ${site.brandName}، عايزة أطلب من الكولكشن الجديد!`,
        )}`}
        target="_blank"
        rel="noreferrer"
        onClick={() => trackEvent("whatsapp_click", undefined, "ضغطة واتساب (الزر العائم)")}
        aria-label={isEn ? "Order on WhatsApp" : "اطلبي عبر واتساب"}
        className="floating-whatsapp"
      >
        <WhatsAppIcon />
        <span>{isEn ? "WhatsApp" : "واتساب"}</span>
      </a>

      {quickOrderProduct ? (
        <div
          className="order-modal-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) setQuickOrderProduct(null);
          }}
        >
          <div className="order-modal-panel" role="dialog" aria-modal="true" aria-labelledby="quick-order-title">
            <button
              type="button"
              onClick={() => setQuickOrderProduct(null)}
              className="order-modal-close"
              aria-label={isEn ? "Close order form" : "إغلاق نموذج الطلب"}
              autoFocus
            >
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
            </button>

            <div className="order-product-summary">
              <div className="order-product-image">
                <Image
                  src={quickOrderProduct.image}
                  alt={isEn ? quickOrderProduct.titleEn : quickOrderProduct.title}
                  fill
                  sizes="88px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="editorial-kicker">{isEn ? "Quick Direct Order" : "طلب سريع ومباشر"}</p>
                <h2 id="quick-order-title">{isEn ? quickOrderProduct.titleEn : quickOrderProduct.title}</h2>
                <p>{isEn ? `Unit price: ${quickOrderProduct.price} EGP` : `سعر القطعة: ${quickOrderProduct.price} ج.م`}</p>
              </div>
            </div>

            <form onSubmit={handleOrderSubmit} className="order-form">
              <div className="order-options">
                <label>
                  <span>{isEn ? "Size" : "المقاس"}</span>
                  <select value={chosenSize} onChange={(event) => setChosenSize(event.target.value as ProductSize)}>
                    {quickOrderProduct.sizes.map((size) => <option key={size} value={size}>{size}</option>)}
                  </select>
                </label>
                <label>
                  <span>{isEn ? "Color" : "اللون"}</span>
                  <select value={chosenColor} onChange={(event) => setChosenColor(event.target.value)}>
                    {quickOrderProduct.colors.map((color) => {
                      const label = isEn ? color.nameEn || color.name : color.name;
                      return <option key={`${color.name}-${color.hex}`} value={label}>{label}</option>;
                    })}
                  </select>
                </label>
                <label>
                  <span>{isEn ? "Qty" : "العدد"}</span>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={chosenQty}
                    onChange={(event) => setChosenQty(Math.max(1, Number(event.target.value) || 1))}
                  />
                </label>
              </div>

              <p className="order-total">
                {isEn ? "Total" : "الإجمالي"}
                <strong>{quickOrderProduct.price * chosenQty} {isEn ? "EGP" : "ج.م"}</strong>
              </p>

              <div className="order-field-grid">
                <label>
                  <span>{isEn ? "Full Name *" : "الاسم بالكامل *"}</span>
                  <input type="text" required autoComplete="name" value={customerName} onChange={(event) => setCustomerName(event.target.value)} />
                </label>
                <label>
                  <span>{isEn ? "Mobile / WhatsApp *" : "رقم الموبايل / الواتساب *"}</span>
                  <input type="tel" required inputMode="tel" autoComplete="tel" value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} />
                </label>
              </div>

              <div className="order-field-grid">
                <label>
                  <span>{isEn ? "City *" : "المحافظة *"}</span>
                  <input type="text" required autoComplete="address-level1" value={customerCity} onChange={(event) => setCustomerCity(event.target.value)} />
                </label>
                <label>
                  <span>{isEn ? "Detailed Address *" : "العنوان بالتفصيل *"}</span>
                  <input type="text" required autoComplete="street-address" value={customerAddress} onChange={(event) => setCustomerAddress(event.target.value)} />
                </label>
              </div>

              <label>
                <span>{isEn ? "Extra Notes (optional)" : "ملاحظات إضافية (اختياري)"}</span>
                <textarea rows={3} value={customerNotes} onChange={(event) => setCustomerNotes(event.target.value)} />
              </label>

              {orderStatusMsg ? <p className="order-status" role="status">{orderStatusMsg}</p> : null}

              <button type="submit" className="editorial-primary-button order-submit">
                <WhatsAppIcon />
                {isEn ? "Confirm Order & Send via WhatsApp" : "تأكيد الطلب وإرسال عبر واتساب"}
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

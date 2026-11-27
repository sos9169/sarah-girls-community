"use client";

import { useEffect, useState } from "react";

import { FashionStorefront3D } from "@/components/fashion-storefront-3d";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { BrandSiteSettings, ProductItem } from "@/lib/product-types";

export function StorefrontShell({
  initialProducts,
  initialLogo,
  siteSettings,
  customCategories,
}: {
  initialProducts: ProductItem[];
  initialLogo: string;
  siteSettings: BrandSiteSettings;
  customCategories: { value: string; label: string; labelEn?: string }[];
}) {
  const [lang, setLang] = useState<"ar" | "en">("ar");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("sgc-lang");
      if (saved === "en" || saved === "ar") {
        setLang(saved);
        document.documentElement.lang = saved;
        document.documentElement.dir = saved === "en" ? "ltr" : "rtl";
      }
    } catch {
      // ignore
    }

    // Record real site visit once per session
    try {
      const trackedKey = "sgc-visit-logged";
      if (!window.sessionStorage.getItem(trackedKey)) {
        window.sessionStorage.setItem(trackedKey, "1");
        void fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "visit",
            label: "زيارة جديدة للمتجر الرئيسي",
            path: window.location.pathname || "/",
          }),
        });
      }
    } catch {
      // ignore
    }
  }, []);

  function toggleLang() {
    const next = lang === "ar" ? "en" : "ar";
    setLang(next);
    document.documentElement.lang = next;
    document.documentElement.dir = next === "en" ? "ltr" : "rtl";
    try {
      window.localStorage.setItem("sgc-lang", next);
    } catch {
      // ignore
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        activeLogo={initialLogo}
        settings={siteSettings}
        lang={lang}
        onToggleLang={toggleLang}
      />
      <main className="flex-1">
        <FashionStorefront3D
          initialProducts={initialProducts}
          initialLogo={initialLogo}
          siteSettings={siteSettings}
          customCategories={customCategories}
          lang={lang}
        />
      </main>
      <SiteFooter activeLogo={initialLogo} settings={siteSettings} lang={lang} />
    </div>
  );
}

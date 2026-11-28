"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import type { BrandSiteSettings } from "@/lib/product-types";
import { brandProfile, defaultSiteSettings } from "@/lib/site-data";

export function SiteHeader({
  activeLogo,
  settings,
  lang = "ar",
  onToggleLang,
}: {
  activeLogo?: string;
  settings?: BrandSiteSettings;
  lang?: "ar" | "en";
  onToggleLang?: () => void;
}) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [logoSrc, setLogoSrc] = useState(activeLogo || brandProfile.defaultLogo);
  const [mobileOpen, setMobileOpen] = useState(false);
  const site = settings || defaultSiteSettings;
  const isEn = lang === "en";

  useEffect(() => {
    if (activeLogo) setLogoSrc(activeLogo);
  }, [activeLogo]);

  useEffect(() => {
    const current = document.documentElement.dataset.theme;
    if (current === "light" || current === "dark") setTheme(current);
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    try {
      window.localStorage.setItem("sgc-theme", next);
    } catch {
      // Theme persistence is optional when storage is unavailable.
    }
  }

  const navigation = [
    { href: "/#runway-3d", label: isEn ? "New Arrivals" : "أحدث الكولكشن" },
    { href: "/#catalog", label: isEn ? "Catalog & Prices" : "الموديلات والأسعار" },
    { href: "/#features", label: isEn ? "Why Us" : "مميزات البراند" },
    { href: "/#size-guide", label: isEn ? "Size Guide" : "دليل المقاسات" },
    { href: "/#community", label: isEn ? "Community" : "تواصلي معنا" },
  ];

  return (
    <header className="site-header" dir={isEn ? "ltr" : "rtl"}>
      <div className="header-announcement">
        <p>{isEn ? site.promoBannerTextEn || defaultSiteSettings.promoBannerTextEn : site.promoBannerText}</p>
      </div>

      <div className="container-shell header-main">
        <Link href="/" className="header-brand" aria-label={site.brandName}>
          <span className="header-logo">
            <Image src={logoSrc} alt="" fill sizes="44px" className="object-cover" />
          </span>
          <span className="header-brand-copy">
            <strong>{site.brandName}</strong>
            <small>{isEn ? site.taglineEn || defaultSiteSettings.taglineEn : site.tagline}</small>
          </span>
        </Link>

        <nav className="header-desktop-nav" aria-label={isEn ? "Main navigation" : "التنقل الرئيسي"}>
          {navigation.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}
        </nav>

        <div className="header-tools">
          {onToggleLang ? (
            <button
              type="button"
              onClick={onToggleLang}
              className="header-tool"
              title={isEn ? "التحويل للعربية" : "Switch to English"}
              aria-label={isEn ? "Switch to Arabic" : "Switch to English"}
            >
              {isEn ? "عربي" : "EN"}
            </button>
          ) : null}

          <button
            type="button"
            onClick={toggleTheme}
            className="header-tool"
            title={theme === "dark" ? "الوضع النهاري" : "الوضع الليلي"}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {theme === "dark" ? (
                <>
                  <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.7" />
                  <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </>
              ) : (
                <path d="M20 15.2A8.5 8.5 0 0 1 8.8 4a8.5 8.5 0 1 0 11.2 11.2Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
              )}
            </svg>
          </button>

          <a
            href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(
              isEn
                ? `Hello ${site.brandName}, I’d like to ask about your collection!`
                : `أهلاً ${site.brandName}، عايزة أستفسر عن الموديلات المتاحة!`,
            )}`}
            target="_blank"
            rel="noreferrer"
            className="header-whatsapp"
          >
            {isEn ? "WhatsApp" : "واتساب"}
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="header-tool header-menu"
            aria-label={mobileOpen ? (isEn ? "Close menu" : "إغلاق القائمة") : (isEn ? "Open menu" : "فتح القائمة")}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              {mobileOpen ? (
                <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <nav id="mobile-navigation" className="header-mobile-nav" aria-label={isEn ? "Mobile navigation" : "قائمة الموبايل"}>
          <div className="container-shell header-mobile-links">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}>
                {item.label}
              </Link>
            ))}
            <a
              href={`https://wa.me/${site.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="header-mobile-whatsapp"
            >
              {isEn ? `Order on WhatsApp (${site.phone})` : `تواصلي معنا واتساب (${site.phone})`}
            </a>
          </div>
        </nav>
      ) : null}
    </header>
  );
}

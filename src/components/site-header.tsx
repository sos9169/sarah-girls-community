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
    if (current === "light" || current === "dark") {
      setTheme(current);
    }
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    try {
      window.localStorage.setItem("sgc-theme", next);
    } catch {
      // ignore
    }
  }

  return (
    <header
      className="sticky top-0 z-50 w-full border-b border-[var(--header-border)] bg-[var(--header-bg)] backdrop-blur-2xl"
      dir={isEn ? "ltr" : "rtl"}
    >
      {/* Top Promotional Announcement Strip */}
      <div className="border-b border-[rgba(244,143,177,0.16)] bg-[linear-gradient(90deg,rgba(244,143,177,0.16),rgba(197,155,240,0.22),rgba(244,143,177,0.16))] px-3 py-1.5 text-center text-[11px] font-extrabold text-[var(--color-ink)] sm:text-xs">
        <p className="line-clamp-1">
          {isEn
            ? site.promoBannerTextEn || defaultSiteSettings.promoBannerTextEn
            : site.promoBannerText}
        </p>
      </div>

      <div className="container-shell flex items-center justify-between gap-2 py-2.5 sm:gap-3 sm:py-3.5">
        <Link href="/" className="group flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border-2 border-[var(--color-blush)] bg-white p-0.5 shadow-[0_0_20px_rgba(244,143,177,0.35)] transition-transform duration-300 group-hover:scale-105 sm:h-12 sm:w-12 sm:rounded-2xl">
            <Image
              src={logoSrc}
              alt={site.brandName}
              fill
              sizes="48px"
              className="rounded-lg object-cover sm:rounded-xl"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-black tracking-tight text-[var(--color-ink)] sm:text-lg md:text-xl">
                {site.brandName}
              </span>
              {!isEn ? (
                <span className="hidden rounded-full bg-[rgba(244,143,177,0.18)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-blush-bright)] xl:inline-block">
                  {site.arabicName}
                </span>
              ) : null}
            </div>
            <p className="truncate text-[10px] text-[var(--color-muted)] sm:text-xs">
              {isEn
                ? site.taglineEn || defaultSiteSettings.taglineEn
                : site.tagline}
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-[var(--color-border)] bg-[rgba(255,255,255,0.04)] px-3 py-1.5 lg:flex">
          <Link
            href="/#runway-3d"
            className="rounded-full px-4 py-2 text-sm font-bold text-[var(--color-ink)] transition hover:bg-[rgba(244,143,177,0.16)] hover:text-[var(--color-blush-bright)]"
          >
            {isEn ? "3D Runway" : "أحدث الكولكشن"}
          </Link>
          <Link
            href="/#catalog"
            className="rounded-full px-4 py-2 text-sm font-bold text-[var(--color-ink)] transition hover:bg-[rgba(244,143,177,0.16)] hover:text-[var(--color-blush-bright)]"
          >
            {isEn ? "Catalog & Prices" : "الموديلات والأسعار"}
          </Link>
          <Link
            href="/#features"
            className="rounded-full px-4 py-2 text-sm font-bold text-[var(--color-ink)] transition hover:bg-[rgba(244,143,177,0.16)] hover:text-[var(--color-blush-bright)]"
          >
            {isEn ? "Why Us" : "مميزات البراند"}
          </Link>
          <Link
            href="/#size-guide"
            className="rounded-full px-4 py-2 text-sm font-bold text-[var(--color-ink)] transition hover:bg-[rgba(244,143,177,0.16)] hover:text-[var(--color-blush-bright)]"
          >
            {isEn ? "Size Guide" : "دليل المقاسات"}
          </Link>
          <Link
            href="/#community"
            className="rounded-full px-4 py-2 text-sm font-bold text-[var(--color-ink)] transition hover:bg-[rgba(244,143,177,0.16)] hover:text-[var(--color-blush-bright)]"
          >
            {isEn ? "Community" : "تواصلي معنا"}
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {onToggleLang ? (
            <button
              type="button"
              onClick={onToggleLang}
              className="flex h-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-[rgba(255,255,255,0.06)] px-3 text-xs font-black transition hover:border-[var(--color-blush)] sm:h-10"
              title={isEn ? "التحويل للعربية" : "Switch to English"}
            >
              {isEn ? "عربي" : "EN"}
            </button>
          ) : null}

          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-[rgba(255,255,255,0.06)] text-sm transition hover:border-[var(--color-blush)] sm:h-10 sm:w-10 sm:text-base"
            title={
              theme === "dark" ? "الوضع النهاري الوردي" : "الوضع الليلي الفخم"
            }
            aria-label="Toggle Theme"
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>

          <a
            href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(
              isEn
                ? `Hello ${site.brandName} 🌸 I'd like to inquire about your latest collection!`
                : `أهلاً ${site.brandName} 🌸 عايزة أستفسر عن الموديلات المتاحة والأسعار!`,
            )}`}
            target="_blank"
            rel="noreferrer"
            className="btn-3d-primary px-3 py-2 text-[11px] sm:px-5 sm:py-2.5 sm:text-xs md:text-sm"
          >
            <span>{isEn ? "WhatsApp" : "واتساب"}</span>
            <span>✨</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-[rgba(255,255,255,0.06)] text-base lg:hidden"
            aria-label="Menu"
          >
            {mobileOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-[var(--color-border)] bg-[var(--color-surface-strong)] px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-2 text-sm font-bold">
            <Link
              href="/#runway-3d"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 hover:bg-[rgba(244,143,177,0.14)]"
            >
              {isEn ? "✨ 3D Runway Showcase" : "✨ أحدث الكولكشن والعروض"}
            </Link>
            <Link
              href="/#catalog"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 hover:bg-[rgba(244,143,177,0.14)]"
            >
              {isEn ? "👗 Catalog & Prices" : "👗 تصفحي الموديلات والأسعار"}
            </Link>
            <Link
              href="/#features"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 hover:bg-[rgba(244,143,177,0.14)]"
            >
              {isEn ? "🌸 Brand Features" : "🌸 مميزات براند سارة"}
            </Link>
            <Link
              href="/#size-guide"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 hover:bg-[rgba(244,143,177,0.14)]"
            >
              {isEn ? "📏 Size Guide" : "📏 جدول ودليل المقاسات"}
            </Link>
            <Link
              href="/#community"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 hover:bg-[rgba(244,143,177,0.14)]"
            >
              {isEn ? "🎵 TikTok & Facebook Group" : "🎵 تيك توك وجروب الفيسبوك"}
            </Link>
            <a
              href={`https://wa.me/${site.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="btn-3d-primary mt-2 py-3 text-center text-xs"
            >
              {isEn
                ? `Order on WhatsApp (${site.phone}) ✨`
                : `تواصلي معنا واتساب (${site.phone}) ✨`}
            </a>
          </div>
        </div>
      ) : null}
    </header>
  );
}

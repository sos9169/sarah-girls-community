"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import type { BrandSiteSettings } from "@/lib/product-types";
import { brandProfile, defaultSiteSettings } from "@/lib/site-data";

export function SiteHeader({
  activeLogo,
  settings,
}: {
  activeLogo?: string;
  settings?: BrandSiteSettings;
}) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [logoSrc, setLogoSrc] = useState(activeLogo || brandProfile.defaultLogo);
  const [mobileOpen, setMobileOpen] = useState(false);

  const site = settings || defaultSiteSettings;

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
      className="sticky top-0 z-50 border-b border-[var(--header-border)] bg-[var(--header-bg)] backdrop-blur-2xl"
      dir="rtl"
    >
      {/* Top Promotional Announcement Strip */}
      <div className="border-b border-[rgba(244,143,177,0.16)] bg-[linear-gradient(90deg,rgba(244,143,177,0.16),rgba(197,155,240,0.22),rgba(244,143,177,0.16))] px-3 py-1.5 text-center text-[11px] font-extrabold text-[var(--color-ink)] sm:text-xs">
        <span>{site.promoBannerText}</span>
      </div>

      <div className="container-shell flex items-center justify-between gap-3 py-3 sm:py-3.5">
        <Link href="/" className="group flex items-center gap-3">
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-2xl border-2 border-[var(--color-blush)] bg-white p-0.5 shadow-[0_0_24px_rgba(244,143,177,0.35)] transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3 sm:h-13 sm:w-13">
            <Image
              src={logoSrc}
              alt={site.brandName}
              fill
              sizes="56px"
              className="rounded-xl object-cover"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-base font-black tracking-tight text-[var(--color-ink)] sm:text-lg md:text-xl">
                {site.brandName}
              </span>
              <span className="hidden rounded-full bg-[rgba(244,143,177,0.18)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-blush-bright)] xl:inline-block">
                {site.arabicName}
              </span>
            </div>
            <p className="truncate text-[11px] text-[var(--color-muted)] sm:text-xs">
              {site.tagline}
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-[var(--color-border)] bg-[rgba(255,255,255,0.04)] px-3 py-1.5 lg:flex">
          <Link
            href="/#runway-3d"
            className="rounded-full px-4 py-2 text-sm font-bold text-[var(--color-ink)] transition hover:bg-[rgba(244,143,177,0.16)] hover:text-[var(--color-blush-bright)]"
          >
            أحدث الكولكشن
          </Link>
          <Link
            href="/#catalog"
            className="rounded-full px-4 py-2 text-sm font-bold text-[var(--color-ink)] transition hover:bg-[rgba(244,143,177,0.16)] hover:text-[var(--color-blush-bright)]"
          >
            الموديلات والأسعار
          </Link>
          <Link
            href="/#features"
            className="rounded-full px-4 py-2 text-sm font-bold text-[var(--color-ink)] transition hover:bg-[rgba(244,143,177,0.16)] hover:text-[var(--color-blush-bright)]"
          >
            مميزات البراند
          </Link>
          <Link
            href="/#size-guide"
            className="rounded-full px-4 py-2 text-sm font-bold text-[var(--color-ink)] transition hover:bg-[rgba(244,143,177,0.16)] hover:text-[var(--color-blush-bright)]"
          >
            دليل المقاسات
          </Link>
          <Link
            href="/#community"
            className="rounded-full px-4 py-2 text-sm font-bold text-[var(--color-ink)] transition hover:bg-[rgba(244,143,177,0.16)] hover:text-[var(--color-blush-bright)]"
          >
            مجتمعنا وتواصلي معنا
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border)] bg-[rgba(255,255,255,0.06)] text-base transition hover:border-[var(--color-blush)] hover:scale-105"
            title={
              theme === "dark" ? "الوضع النهاري الوردي" : "الوضع الليلي الفخم"
            }
            aria-label="تغيير المظهر"
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>

          <a
            href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent("أهلاً Sarah Girls Community 🌸 عايزة أستفسر عن الموديلات المتاحة والأسعار!")}`}
            target="_blank"
            rel="noreferrer"
            className="btn-3d-primary hidden px-5 py-2.5 text-xs sm:inline-flex md:text-sm"
          >
            <span>اطلبي عبر واتساب</span>
            <span>✨</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border)] bg-[rgba(255,255,255,0.06)] text-lg lg:hidden"
            aria-label="القائمة"
          >
            {mobileOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-[var(--color-border)] bg-[var(--color-surface-strong)] px-5 py-4 lg:hidden">
          <div className="flex flex-col gap-2 text-sm font-bold">
            <Link
              href="/#runway-3d"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 hover:bg-[rgba(244,143,177,0.14)]"
            >
              ✨ أحدث الكولكشن والعروض
            </Link>
            <Link
              href="/#catalog"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 hover:bg-[rgba(244,143,177,0.14)]"
            >
              👗 تصفحي الموديلات والأسعار
            </Link>
            <Link
              href="/#features"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 hover:bg-[rgba(244,143,177,0.14)]"
            >
              🌸 مميزات براند سارة
            </Link>
            <Link
              href="/#size-guide"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 hover:bg-[rgba(244,143,177,0.14)]"
            >
              📏 جدول ودليل المقاسات
            </Link>
            <Link
              href="/#community"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 hover:bg-[rgba(244,143,177,0.14)]"
            >
              🎵 تيك توك وجروب الفيسبوك
            </Link>
            <a
              href={`https://wa.me/${site.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="btn-3d-primary mt-2 py-3 text-center text-xs"
            >
              تواصلي معنا واتساب ({site.phone}) ✨
            </a>
          </div>
        </div>
      ) : null}
    </header>
  );
}

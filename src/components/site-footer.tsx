import Image from "next/image";
import Link from "next/link";

import type { BrandSiteSettings } from "@/lib/product-types";
import { brandProfile, defaultSiteSettings } from "@/lib/site-data";

export function SiteFooter({
  activeLogo,
  settings,
}: {
  activeLogo?: string;
  settings?: BrandSiteSettings;
}) {
  const logoSrc = activeLogo || brandProfile.defaultLogo;
  const site = settings || defaultSiteSettings;

  return (
    <footer
      className="mt-20 border-t border-[var(--color-border)] bg-[rgba(14,6,21,0.96)] py-14 text-white"
      dir="rtl"
    >
      <div className="container-shell grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <div className="flex items-center gap-3.5">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border-2 border-[var(--color-blush)] bg-white p-0.5">
              <Image
                src={logoSrc}
                alt={site.brandName}
                fill
                sizes="56px"
                className="rounded-xl object-cover"
              />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-white">
                {site.brandName}
              </h3>
              <p className="text-xs text-[var(--color-blush-bright)]">
                {site.arabicName}
              </p>
            </div>
          </div>
          <p className="text-sm leading-7 text-white/75">
            {site.heroSubtitle}
          </p>
          <p className="text-xs text-[var(--color-lavender-soft)]">
            🕒 مواعيد خدمة العملاء: {site.workingHours}
          </p>
        </div>

        <div className="space-y-3">
          <h4 className="text-base font-extrabold text-[var(--color-blush-bright)]">
            تصفحي المتجر
          </h4>
          <ul className="space-y-2.5 text-sm text-white/80">
            <li>
              <Link href="/#runway-3d" className="hover:text-[var(--color-blush)]">
                أحدث الكولكشن ثلاثي الأبعاد
              </Link>
            </li>
            <li>
              <Link href="/#catalog" className="hover:text-[var(--color-blush)]">
                كتالوج الموديلات والأسعار
              </Link>
            </li>
            <li>
              <Link href="/#features" className="hover:text-[var(--color-blush)]">
                سياسة الشحن والاستبدال
              </Link>
            </li>
            <li>
              <Link href="/#size-guide" className="hover:text-[var(--color-blush)]">
                جدول المقاسات (XS - XXL)
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-base font-extrabold text-[var(--color-lavender-soft)]">
            تشكيلة الأزياء
          </h4>
          <ul className="space-y-2.5 text-sm text-white/80">
            <li>هوديز وسويت شيرت (Sisters Club)</li>
            <li>فساتين كاجوال وسهرة ناعمة</li>
            <li>أطقم كاملة (Co-ords & Streetwear)</li>
            <li>كارديجان، بلوزات، وجيبات بليسيه</li>
          </ul>
        </div>

        <div className="space-y-4">
          <h4 className="text-base font-extrabold text-[var(--color-blush-bright)]">
            تواصلي معنا وانضمي للمجتمع
          </h4>
          <div className="space-y-2.5 text-sm">
            <a
              href={`tel:${site.phone}`}
              className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 transition hover:border-[var(--color-blush)]"
            >
              <span>📞</span>
              <span>خدمة العملاء: {site.phone}</span>
            </a>
            <a
              href={`https://wa.me/${site.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-2.5 text-emerald-200 transition hover:border-emerald-400"
            >
              <span>💬</span>
              <span>طلب سريع عبر واتساب</span>
            </a>
            <a
              href={site.tiktokUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 transition hover:border-[var(--color-blush)]"
            >
              <span>🎵</span>
              <span>تيك توك: {site.tiktokHandle}</span>
            </a>
            <a
              href={site.facebookGroupUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 transition hover:border-[var(--color-lavender)]"
            >
              <span>👥</span>
              <span>{site.facebookLabel}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="container-shell mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-center text-xs text-white/60 sm:flex-row">
        <p>© {new Date().getFullYear()} {site.brandName}. جميع الحقوق محفوظة.</p>
        <p>{site.shippingNote}</p>
      </div>
    </footer>
  );
}

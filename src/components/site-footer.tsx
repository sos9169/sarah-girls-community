import Image from "next/image";
import Link from "next/link";

import type { BrandSiteSettings } from "@/lib/product-types";
import { brandProfile, defaultSiteSettings } from "@/lib/site-data";

export function SiteFooter({
  activeLogo,
  settings,
  lang = "ar",
}: {
  activeLogo?: string;
  settings?: BrandSiteSettings;
  lang?: "ar" | "en";
}) {
  const logoSrc = activeLogo || brandProfile.defaultLogo;
  const site = settings || defaultSiteSettings;
  const isEn = lang === "en";

  return (
    <footer className="site-footer" dir={isEn ? "ltr" : "rtl"}>
      <div className="container-shell editorial-footer-grid">
        <div className="footer-brand">
          <div className="footer-brand-heading">
            <span className="footer-logo">
              <Image src={logoSrc} alt="" fill sizes="56px" className="object-cover" />
            </span>
            <div>
              <h2>{site.brandName}</h2>
              <p>{isEn ? "Women's Fashion Community" : site.arabicName}</p>
            </div>
          </div>
          <p>{isEn ? site.heroSubtitleEn || defaultSiteSettings.heroSubtitleEn : site.heroSubtitle}</p>
          <small>
            {isEn
              ? `Customer care: ${site.workingHoursEn || defaultSiteSettings.workingHoursEn}`
              : `خدمة العملاء: ${site.workingHours}`}
          </small>
        </div>

        <div className="footer-column">
          <h3>{isEn ? "Explore Store" : "تصفحي المتجر"}</h3>
          <ul>
            <li><Link href="/#runway-3d">{isEn ? "New Arrivals" : "أحدث الموديلات"}</Link></li>
            <li><Link href="/#catalog">{isEn ? "Catalog & Prices" : "كتالوج الموديلات والأسعار"}</Link></li>
            <li><Link href="/#features">{isEn ? "Shipping & Returns" : "سياسة الشحن والاستبدال"}</Link></li>
            <li><Link href="/#size-guide">{isEn ? "Size Guide (XS - XXL)" : "جدول المقاسات (XS - XXL)"}</Link></li>
          </ul>
        </div>

        <div className="footer-column">
          <h3>{isEn ? "Fashion Categories" : "تشكيلة الأزياء"}</h3>
          <ul>
            <li>{isEn ? "Hoodies & Sweatshirts" : "هوديز وسويت شيرت (Sisters Club)"}</li>
            <li>{isEn ? "Casual & Evening Dresses" : "فساتين كاجوال وسهرة ناعمة"}</li>
            <li>{isEn ? "Matching Co-ord Sets" : "أطقم كاملة (Co-ords & Streetwear)"}</li>
            <li>{isEn ? "Cardigans, Blouses & Skirts" : "كارديجان، بلوزات، وجيبات بليسيه"}</li>
          </ul>
        </div>

        <div className="footer-column footer-contact">
          <h3>{isEn ? "Contact & Community" : "تواصلي معنا وانضمي للمجتمع"}</h3>
          <a href={`tel:${site.phone}`}><span>{isEn ? "Phone" : "خدمة العملاء"}</span><strong dir="ltr">{site.phone}</strong></a>
          <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer"><span>{isEn ? "WhatsApp" : "واتساب"}</span><strong>{isEn ? "Order directly" : "اطلبي مباشرة"}</strong></a>
          <a href={site.tiktokUrl} target="_blank" rel="noreferrer"><span>{isEn ? "TikTok" : "تيك توك"}</span><strong dir="ltr">{site.tiktokHandle}</strong></a>
          <a href={site.facebookGroupUrl} target="_blank" rel="noreferrer"><span>{isEn ? "Facebook" : "فيسبوك"}</span><strong>{isEn ? "Official Group" : "الجروب الرسمي"}</strong></a>
        </div>
      </div>

      <div className="container-shell editorial-footer-bottom">
        <p>© {new Date().getFullYear()} {site.brandName}. {isEn ? "All rights reserved." : "جميع الحقوق محفوظة."}</p>
        <p>{isEn ? site.shippingNoteEn || defaultSiteSettings.shippingNoteEn : site.shippingNote}</p>
      </div>
    </footer>
  );
}

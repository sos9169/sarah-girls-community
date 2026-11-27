import type { Metadata } from "next";
import { Cairo, Cormorant_Garamond } from "next/font/google";

import { getAdminProductResponse } from "@/lib/admin-product-store";
import "./globals.css";

export const dynamic = "force-dynamic";

const themeInitScript = `
  (() => {
    try {
      const storedTheme = window.localStorage.getItem("sgc-theme");
      const theme = storedTheme === "light" || storedTheme === "dark" ? storedTheme : "dark";
      document.documentElement.dataset.theme = theme;
      document.documentElement.style.colorScheme = theme;
      const storedLang = window.localStorage.getItem("sgc-lang");
      const lang = storedLang === "en" ? "en" : "ar";
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
    } catch {
      document.documentElement.dataset.theme = "dark";
      document.documentElement.style.colorScheme = "dark";
    }
  })();
`;

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { siteSettings, selectedBrandLogo } = await getAdminProductResponse();
  const iconVersion = encodeURIComponent(selectedBrandLogo || "logo");

  return {
    title: {
      default: `${siteSettings.brandName} | ${siteSettings.arabicName}`,
      template: `%s | ${siteSettings.brandName}`,
    },
    description: siteSettings.heroSubtitle,
    icons: {
      icon: `/api/favicon?v=${iconVersion}`,
      shortcut: `/api/favicon?v=${iconVersion}`,
      apple: `/api/favicon?v=${iconVersion}`,
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`${cairo.variable} ${cormorant.variable} h-full scroll-smooth antialiased`}
    >
      <head>
        <script
          id="theme-init"
          dangerouslySetInnerHTML={{ __html: themeInitScript }}
        />
      </head>
      <body className="min-h-full bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}

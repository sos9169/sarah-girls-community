import { FashionStorefront3D } from "@/components/fashion-storefront-3d";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getAdminProductResponse } from "@/lib/admin-product-store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const {
    visibleProducts,
    selectedBrandLogo,
    siteSettings,
    customCategories,
  } = await getAdminProductResponse();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader activeLogo={selectedBrandLogo} settings={siteSettings} />
      <main className="flex-1">
        <FashionStorefront3D
          initialProducts={visibleProducts}
          initialLogo={selectedBrandLogo}
          siteSettings={siteSettings}
          customCategories={customCategories}
        />
      </main>
      <SiteFooter activeLogo={selectedBrandLogo} settings={siteSettings} />
    </div>
  );
}

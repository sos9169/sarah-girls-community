import { StorefrontShell } from "@/components/storefront-shell";
import { getAdminProductResponse } from "@/lib/admin-product-store";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const {
    visibleProducts,
    selectedBrandLogo,
    siteSettings,
    customCategories,
  } = await getAdminProductResponse();

  return (
    <StorefrontShell
      initialProducts={visibleProducts}
      initialLogo={selectedBrandLogo}
      siteSettings={siteSettings}
      customCategories={customCategories}
    />
  );
}

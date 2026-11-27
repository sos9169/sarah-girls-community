import { AdminProductsDashboard } from "@/components/admin-products-dashboard";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getAdminProductResponse } from "@/lib/admin-product-store";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { selectedBrandLogo } = await getAdminProductResponse();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader activeLogo={selectedBrandLogo} />
      <main className="container-shell flex-1 py-10">
        <AdminProductsDashboard />
      </main>
      <SiteFooter activeLogo={selectedBrandLogo} />
    </div>
  );
}

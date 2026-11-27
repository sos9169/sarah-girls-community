import { notFound } from "next/navigation";

import { AdminProductForm } from "@/components/admin-product-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  getAdminProductResponse,
  getAllMergedProducts,
} from "@/lib/admin-product-store";

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({
  params,
}: {
  params: { slug: string };
}) {
  const [{ all }, { selectedBrandLogo }] = await Promise.all([
    getAllMergedProducts(),
    getAdminProductResponse(),
  ]);

  const product = all.find((item) => item.slug === params.slug);
  if (!product) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader activeLogo={selectedBrandLogo} />
      <main className="container-shell flex-1 py-10">
        <AdminProductForm initialProduct={product} />
      </main>
      <SiteFooter activeLogo={selectedBrandLogo} />
    </div>
  );
}

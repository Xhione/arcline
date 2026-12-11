import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireViewer } from "@/lib/admin";
import { PageTitle, Skeleton } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/product-form";

export const metadata: Metadata = { title: "New product" };

async function NewProduct() {
  await requireViewer();
  return (
    <ProductForm
      id={null}
      initial={{ name: "", slug: "", category: "KEYBOARDS", tagline: "", description: "", highlights: [], specs: [], tags: [], image: "", imageAlt: "", variantLabel: "", variants: [], priceCents: 9900, compareCents: null, stock: 20, featured: false, published: true }}
    />
  );
}

export default function NewProductPage() {
  return (
    <>
      <Link href="/admin/products" className="font-mono text-[11px] tracking-[0.14em] text-frost-soft uppercase hover:text-frost">← Products</Link>
      <PageTitle kicker="Catalogue" title="New product" />
      <Suspense fallback={<Skeleton rows={6} />}>
        <NewProduct />
      </Suspense>
    </>
  );
}

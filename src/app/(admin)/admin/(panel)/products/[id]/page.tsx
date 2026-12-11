import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireViewer } from "@/lib/admin";
import { db } from "@/lib/db";
import { PageTitle, Skeleton } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/product-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { deleteProduct } from "../../../product-actions";

export const metadata: Metadata = { title: "Edit product" };

async function EditProduct({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  await requireViewer();
  const { id } = await params;
  const sp = await searchParams;
  const p = await db.product.findUnique({ where: { id } });
  if (!p) notFound();
  return (
    <>
      <PageTitle kicker={p.published ? "In the shop" : "Hidden"} title={p.name}>
        <div className="flex items-center gap-3">
          {p.published && <Link href={`/shop/${p.slug}`} target="_blank" className="font-mono text-[11px] tracking-[0.14em] text-frost-soft uppercase hover:text-aqua">View in shop ↗</Link>}
          <form action={deleteProduct.bind(null, p.id)}>
            <ConfirmButton message={`Delete ${p.name}? Past orders keep its name.`}>Delete</ConfirmButton>
          </form>
        </div>
      </PageTitle>
      {sp.created && <p className="mb-6 border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300" role="status">Product created and live in the shop.</p>}
      <ProductForm id={p.id} initial={p} />
    </>
  );
}

export default function EditProductPage(props: PageProps<"/admin/products/[id]">) {
  return (
    <>
      <Link href="/admin/products" className="font-mono text-[11px] tracking-[0.14em] text-frost-soft uppercase hover:text-frost">← Products</Link>
      <Suspense fallback={<Skeleton rows={6} />}>
        <EditProduct {...props} />
      </Suspense>
    </>
  );
}

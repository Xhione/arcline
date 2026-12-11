import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireViewer } from "@/lib/admin";
import { db } from "@/lib/db";
import { CATEGORY_LABEL, money } from "@/lib/pricing";
import { Badge, PageTitle, Panel, Skeleton } from "@/components/admin/ui";
import { PublishToggle } from "@/components/admin/publish-toggle";
import Image from "next/image";
import { SkewLink } from "@/components/ui";

export const metadata: Metadata = { title: "Products" };

async function Products() {
  await requireViewer();
  const products = await db.product.findMany({ orderBy: [{ position: "asc" }, { createdAt: "desc" }], include: { _count: { select: { orderItems: true } } } });
  return (
    <>
      <PageTitle kicker={`${products.length} products · ${products.filter((p) => p.published).length} in the shop`} title="Products">
        <SkewLink href="/admin/products/new" size="sm">New product</SkewLink>
      </PageTitle>
      <Panel>
        <ul className="divide-y divide-line">
          {products.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3 sm:flex-nowrap">
              <div className="relative h-14 w-20 shrink-0 overflow-hidden bg-night"><Image src={p.image} alt="" fill sizes="80px" className="object-cover" /></div>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/products/${p.id}`} className="font-display text-lg font-bold hover:text-aqua">{p.name}</Link>
                <p className="truncate text-sm text-frost-soft">{CATEGORY_LABEL[p.category]} · {p.highlights.slice(0, 2).join(" · ")}</p>
              </div>
              <div className="flex items-center gap-4">
                {p.featured && <Badge tone="volt">featured</Badge>}
                {p.compareCents && <Badge tone="blue">deal</Badge>}
                <span className="w-20 text-right font-mono text-sm">{money(p.priceCents)}</span>
                <span className={`w-16 text-right font-mono text-sm ${p.stock === 0 ? "text-rose-300" : p.stock < 10 ? "text-aqua" : "text-frost-soft"}`}>{p.stock} pcs</span>
                <PublishToggle id={p.id} published={p.published} name={p.name} />
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<Skeleton rows={6} />}>
      <Products />
    </Suspense>
  );
}

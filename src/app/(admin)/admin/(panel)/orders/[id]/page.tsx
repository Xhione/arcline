import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireViewer } from "@/lib/admin";
import { db } from "@/lib/db";
import { money } from "@/lib/pricing";
import { setOrderStatus } from "../../../order-actions";
import { Badge, fmtDate, PageTitle, Panel, Skeleton, STATUS_TONE } from "@/components/admin/ui";
import { SkewButton } from "@/components/ui";

export const metadata: Metadata = { title: "Order" };

const STEPS = ["PAID", "PACKING", "SHIPPED"] as const;
const ACTION: Record<string, { to: string; label: string } | undefined> = {
  PAID: { to: "PACKING", label: "Start packing" },
  PACKING: { to: "SHIPPED", label: "Mark as shipped" },
};

async function OrderView({ params }: PageProps<"/admin/orders/[id]">) {
  await requireViewer();
  const { id } = await params;
  const o = await db.order.findUnique({ where: { id }, include: { items: true } });
  if (!o) notFound();
  const next = ACTION[o.status];
  const at = STEPS.indexOf(o.status as (typeof STEPS)[number]);
  const canCancel = o.status === "PENDING" || o.status === "PAID";

  return (
    <>
      <PageTitle kicker={`Order · ${fmtDate(o.createdAt)}`} title={o.number}>
        <Badge tone={STATUS_TONE[o.status]}>{o.status.toLowerCase()}</Badge>
      </PageTitle>

      {o.status !== "CANCELLED" && o.status !== "PENDING" && (
        <ol className="mb-8 grid grid-cols-3 gap-2">
          {STEPS.map((s, i) => (
            <li key={s} className={`-skew-x-[14deg] border px-3 py-3 text-center ${i <= at ? "border-aqua bg-volt/15" : "border-line"}`}>
              <span className="block skew-x-[14deg] font-mono text-[11px] tracking-[0.18em] uppercase">{i < at ? "✓ " : ""}{s.toLowerCase()}</span>
            </li>
          ))}
        </ol>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Panel>
          <h2 className="border-b border-line px-5 py-4 font-display text-xl font-bold">Items</h2>
          <ul className="divide-y divide-line">
            {o.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-4 px-5 py-3">
                <span>
                  <span className="font-bold">{i.qty} × {i.productId ? <Link href={`/admin/products/${i.productId}`} className="hover:text-aqua">{i.name}</Link> : i.name}</span>
                  <span className="block font-mono text-[10px] tracking-wider text-frost-soft uppercase">
                    {i.plan === "care" ? <span className="text-aqua">Monthly subscription</span> : i.variant || "Standard"}
                  </span>
                </span>
                <span className="font-mono text-sm">{money(i.unitCents * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="space-y-1.5 border-t border-line px-5 py-4 text-sm">
            <p className="flex justify-between text-frost-soft"><span>Subtotal</span><span className="font-mono">{money(o.subtotalCents)}</span></p>
            <p className="flex justify-between text-frost-soft"><span>Delivery</span><span className="font-mono">{o.shippingCents ? money(o.shippingCents) : "Free"}</span></p>
            <p className="flex justify-between pt-2 font-display text-xl font-bold"><span>Total</span><span>{money(o.totalCents)}</span></p>
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel className="space-y-3 p-5 text-sm">
            <h2 className="font-display text-xl font-bold">Customer</h2>
            <p>{o.name || "—"}<br /><span className="text-frost-soft">{o.email || "—"}</span></p>
            <p className="whitespace-pre-line text-frost/85">{o.address || "No address"}</p>
            <p className="font-mono text-[10px] tracking-wider text-frost-soft uppercase">
              {o.paymentMode === "stripe" ? "Paid with Stripe" : "Demo checkout"}{o.paidAt ? ` · ${fmtDate(o.paidAt)}` : ""}{o.sample ? " · sample" : ""}
            </p>
          </Panel>
          {(next || canCancel) && (
            <Panel className="space-y-3 p-5">
              <h2 className="font-display text-xl font-bold">Next step</h2>
              {next && (
                <form action={setOrderStatus.bind(null, o.id, next.to)}>
                  <SkewButton className="w-full" arrow>{next.label}</SkewButton>
                </form>
              )}
              {canCancel && (
                <form action={setOrderStatus.bind(null, o.id, "CANCELLED")}>
                  <SkewButton variant="ghost" size="sm" className="w-full">Cancel order</SkewButton>
                </form>
              )}
              {o.paymentMode === "stripe" && canCancel && o.status === "PAID" && <p className="text-xs text-frost-soft">Refunds are made in the Stripe dashboard.</p>}
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}

export default function OrderPage(props: PageProps<"/admin/orders/[id]">) {
  return (
    <>
      <Link href="/admin/orders" className="font-mono text-[11px] tracking-[0.14em] text-frost-soft uppercase hover:text-frost">← Orders</Link>
      <Suspense fallback={<Skeleton rows={4} />}>
        <OrderView {...props} />
      </Suspense>
    </>
  );
}

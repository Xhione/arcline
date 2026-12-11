import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireViewer } from "@/lib/admin";
import { db } from "@/lib/db";
import { money } from "@/lib/pricing";
import { restoreSamples } from "../product-actions";
import { Badge, fmtDate, PageTitle, Panel, Skeleton, STATUS_TONE } from "@/components/admin/ui";
import { RevenueChart } from "@/components/admin/revenue-chart";
import Image from "next/image";
import { ConfirmButton } from "@/components/admin/confirm-button";

export const metadata: Metadata = { title: "Overview" };

const PAID = ["PAID", "PACKING", "SHIPPED"] as const;
const DAY = 86_400_000;
/** Start of the 30-day and 14-day windows (kept out of render for purity). */
function windows() {
  const now = Date.now();
  const since14 = new Date(now - 13 * DAY);
  since14.setHours(0, 0, 0, 0);
  return { since30: new Date(now - 30 * DAY), since14 };
}
const dayKey = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Europe/Berlin" });

async function Overview({ searchParams }: PageProps<"/admin">) {
  const viewer = await requireViewer();
  const sp = await searchParams;
  const { since30, since14 } = windows();

  const [paid30, recent, toShip, lowStock, top, chartOrders, subs] = await Promise.all([
    db.order.aggregate({ where: { status: { in: [...PAID] }, paidAt: { gte: since30 } }, _sum: { totalCents: true }, _count: true }),
    db.order.findMany({ where: { status: { not: "PENDING" } }, orderBy: { createdAt: "desc" }, take: 6, include: { _count: { select: { items: true } } } }),
    db.order.count({ where: { status: { in: ["PAID", "PACKING"] } } }),
    db.product.findMany({ where: { stock: { lt: 10 }, published: true }, orderBy: { stock: "asc" }, take: 5 }),
    db.orderItem.groupBy({ by: ["name"], where: { plan: "none", order: { status: { in: [...PAID] }, paidAt: { gte: since30 } } }, _sum: { qty: true }, orderBy: { _sum: { qty: "desc" } }, take: 5 }),
    db.order.findMany({ where: { status: { in: [...PAID] }, paidAt: { gte: since14 } }, select: { paidAt: true, totalCents: true } }),
    db.orderItem.count({ where: { plan: "care", order: { status: { in: [...PAID] } } } }),
  ]);
  const topProducts = await db.product.findMany({ where: { name: { in: top.map((t) => t.name) } }, select: { name: true, image: true } });

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(since14.getTime() + i * DAY);
    return { label: dayKey(d), cents: 0, orders: 0 };
  });
  for (const o of chartOrders) {
    const k = dayKey(o.paidAt!);
    const d = days.find((x) => x.label === k);
    if (d) {
      d.cents += o.totalCents;
      d.orders += 1;
    }
  }
  const revenue = paid30._sum.totalCents ?? 0;
  const count = paid30._count;
  const maxQty = Math.max(1, ...top.map((t) => t._sum.qty ?? 0));

  const tiles = [
    { label: "Revenue · 30 days", value: money(revenue) },
    { label: "Paid orders · 30 days", value: String(count) },
    { label: "Average order", value: count ? money(Math.round(revenue / count)) : "—" },
    { label: "Active Care plans", value: String(subs) },
  ];

  return (
    <>
      <PageTitle kicker={`Hello, ${viewer.name.split(" ")[0]}`} title="Overview">
        {toShip > 0 && (
          <Link href="/admin/orders?status=open" className="-skew-x-[14deg] bg-volt px-4 py-2.5 text-night transition hover:bg-aqua">
            <span className="block skew-x-[14deg] font-mono text-[11px] font-bold tracking-[0.14em] uppercase">{toShip} order{toShip > 1 ? "s" : ""} to pack & ship →</span>
          </Link>
        )}
      </PageTitle>
      {sp.restored && <p className="mb-6 border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300" role="status">Sample products and orders restored.</p>}

      <div className="grid grid-cols-2 gap-px bg-line lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="bg-coal p-5">
            <p className="font-mono text-[10px] tracking-[0.18em] text-frost-soft uppercase">{t.label}</p>
            <p className="mt-3 font-display text-3xl font-extrabold md:text-4xl">{t.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel className="p-5">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="font-display text-xl font-bold">Revenue per day</h2>
            <span className="font-mono text-[10px] tracking-wider text-frost-soft uppercase">Last 14 days · paid orders</span>
          </div>
          <RevenueChart days={days} />
        </Panel>
        <Panel className="p-5">
          <h2 className="font-display text-xl font-bold">Top sellers · 30 days</h2>
          <ul className="mt-4 space-y-3">
            {top.map((t) => {
              const p = topProducts.find((x) => x.name === t.name);
              return (
                <li key={t.name} className="flex items-center gap-3">
                  {p ? <span className="relative size-10 shrink-0 overflow-hidden bg-night"><Image src={p.image} alt="" fill sizes="40px" className="object-cover" /></span> : <span className="size-10 bg-white/10" />}
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2 text-sm"><span className="truncate">{t.name}</span><span className="font-mono text-frost-soft">{t._sum.qty} sold</span></div>
                    <div className="mt-1.5 h-1.5 bg-white/5"><div className="h-full bg-gradient-to-r from-volt to-aqua" style={{ width: `${((t._sum.qty ?? 0) / maxQty) * 100}%` }} /></div>
                  </div>
                </li>
              );
            })}
            {!top.length && <li className="text-sm text-frost-soft">No sales yet.</li>}
          </ul>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel>
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-display text-xl font-bold">Latest orders</h2>
            <Link href="/admin/orders" className="font-mono text-[11px] tracking-[0.14em] text-frost-soft uppercase hover:text-aqua">All orders →</Link>
          </div>
          <ul className="divide-y divide-line">
            {recent.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 hover:bg-white/[0.03]">
                  <span className="font-mono text-sm">{o.number}</span>
                  <span className="min-w-0 flex-1 truncate text-sm text-frost/85">{o.name || o.email}</span>
                  <Badge tone={STATUS_TONE[o.status]}>{o.status.toLowerCase()}</Badge>
                  <span className="w-20 text-right font-mono text-sm">{money(o.totalCents)}</span>
                  <span className="hidden w-28 text-right text-xs text-frost-soft sm:block">{fmtDate(o.createdAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <div className="space-y-6">
          <Panel className="p-5">
            <h2 className="font-display text-xl font-bold">Low stock</h2>
            <ul className="mt-3 space-y-2">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between text-sm">
                  <Link href={`/admin/products/${p.id}`} className="hover:text-aqua">{p.name}</Link>
                  <Badge tone={p.stock === 0 ? "red" : "volt"}>{p.stock === 0 ? "sold out" : `${p.stock} left`}</Badge>
                </li>
              ))}
              {!lowStock.length && <li className="text-sm text-frost-soft">Everything is well stocked.</li>}
            </ul>
          </Panel>
          {viewer.role === "DEMO" || process.env.DEMO_MODE === "true" ? (
            <Panel className="p-5">
              <h2 className="font-display text-xl font-bold">Demo data</h2>
              <p className="mt-2 text-sm text-frost-soft">Put back the original products and sample orders. This also happens every night.</p>
              <form action={restoreSamples} className="mt-4">
                <ConfirmButton message="Restore the sample products and orders? Your changes to products will be lost.">Restore samples</ConfirmButton>
              </form>
            </Panel>
          ) : null}
        </div>
      </div>
    </>
  );
}

export default function OverviewPage(props: PageProps<"/admin">) {
  return (
    <Suspense fallback={<Skeleton rows={5} />}>
      <Overview {...props} />
    </Suspense>
  );
}

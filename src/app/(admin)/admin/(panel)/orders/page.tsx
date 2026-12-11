import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireViewer } from "@/lib/admin";
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { money } from "@/lib/pricing";
import { Badge, fmtDate, PageTitle, Panel, Skeleton, STATUS_TONE } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Orders" };

const FILTERS = [
  { key: "", label: "All" },
  { key: "open", label: "To ship" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "PENDING", label: "Unpaid" },
  { key: "CANCELLED", label: "Cancelled" },
] as const;

async function Orders({ searchParams }: PageProps<"/admin/orders">) {
  await requireViewer();
  const sp = await searchParams;
  const f = typeof sp.status === "string" ? sp.status : "";
  const where: Prisma.OrderWhereInput =
    f === "open" ? { status: { in: ["PAID", "PACKING"] } } : f === "SHIPPED" || f === "PENDING" || f === "CANCELLED" ? { status: f } : {};
  const orders = await db.order.findMany({ where, orderBy: { createdAt: "desc" }, take: 100, include: { items: { select: { qty: true, plan: true } } } });
  return (
    <>
      <PageTitle kicker="Shop" title="Orders" />
      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((x) => (
          <Link key={x.key} href={x.key ? `/admin/orders?status=${x.key}` : "/admin/orders"} aria-current={f === x.key ? "true" : undefined} className={`-skew-x-[14deg] border px-3.5 py-2 transition ${f === x.key ? "border-aqua bg-volt text-night" : "border-line hover:border-frost/40"}`}>
            <span className="block skew-x-[14deg] font-mono text-[11px] tracking-[0.12em] uppercase">{x.label}</span>
          </Link>
        ))}
      </div>
      <Panel>
        {orders.length ? (
          <ul className="divide-y divide-line">
            {orders.map((o) => {
              const units = o.items.filter((i) => i.plan !== "care").reduce((s, i) => s + i.qty, 0);
              const sub = o.items.some((i) => i.plan !== "once");
              return (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.id}`} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-3.5 hover:bg-white/[0.03] sm:grid-cols-[110px_minmax(0,1fr)_110px_90px_130px]">
                    <span className="font-mono text-sm">{o.number}</span>
                    <span className="order-3 min-w-0 truncate text-sm text-frost/85 sm:order-none">
                      {o.name || o.email || "—"} <span className="text-frost-soft">· {units} item{units === 1 ? "" : "s"}</span>
                      {sub && <span className="ml-2 font-mono text-[10px] text-aqua uppercase">subscription</span>}
                    </span>
                    <span className="justify-self-end sm:justify-self-start"><Badge tone={STATUS_TONE[o.status]}>{o.status.toLowerCase()}</Badge></span>
                    <span className="order-4 text-right font-mono text-sm sm:order-none">{money(o.totalCents)}</span>
                    <span className="hidden text-right text-xs text-frost-soft sm:block">{fmtDate(o.createdAt)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="px-5 py-12 text-center text-frost-soft">No orders here.</p>
        )}
      </Panel>
    </>
  );
}

export default function OrdersPage(props: PageProps<"/admin/orders">) {
  return (
    <Suspense fallback={<Skeleton rows={6} />}>
      <Orders {...props} />
    </Suspense>
  );
}

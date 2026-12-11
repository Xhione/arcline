import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { db } from "@/lib/db";
import { Kicker } from "@/components/ui";
import { DemoCheckoutForm } from "@/components/shop/demo-checkout-form";
import { OrderSummary } from "@/components/shop/order-summary";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

async function DemoCheckout({ params }: PageProps<"/checkout/demo/[id]">) {
  const { id } = await params;
  const order = await db.order.findUnique({ where: { id }, include: { items: true } });
  if (!order || order.paymentMode !== "demo") notFound();
  if (order.status !== "PENDING") redirect(`/checkout/success?order=${order.id}`);
  return (
    <div className="grid gap-12 lg:grid-cols-2">
      <div>
        <Kicker>Checkout · {order.number}</Kicker>
        <h1 className="mt-4 font-display text-5xl font-extrabold tracking-tight">Almost there.</h1>
        <div className="mt-6 -skew-x-[8deg] border border-aqua/40 bg-volt/10 px-5 py-4">
          <p className="skew-x-[8deg] text-sm text-frost/90">
            <b className="text-aqua">Demo checkout.</b> Stripe keys are not set on this server, so no payment is taken and no card is needed. With keys, this step is Stripe&apos;s secure checkout page.
          </p>
        </div>
        <div className="mt-8">
          <DemoCheckoutForm orderId={order.id} />
        </div>
      </div>
      <OrderSummary items={order.items} subtotal={order.subtotalCents} shipping={order.shippingCents} total={order.totalCents} />
    </div>
  );
}

export default function Page(props: PageProps<"/checkout/demo/[id]">) {
  return (
    <main className="mx-auto max-w-[1100px] px-5 pt-32 pb-24 md:px-8">
      <Suspense fallback={<p className="text-frost-soft">Loading…</p>}>
        <DemoCheckout {...props} />
      </Suspense>
    </main>
  );
}

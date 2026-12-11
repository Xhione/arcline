import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { db } from "@/lib/db";
import { formatAddress, markPaid } from "@/lib/orders";
import { stripe } from "@/lib/stripe";
import { Kicker, SkewLink } from "@/components/ui";
import { ClearCart } from "@/components/shop/clear-cart";
import { OrderSummary } from "@/components/shop/order-summary";

export const metadata: Metadata = { title: "Thank you", robots: { index: false } };

async function findOrder(sp: Record<string, string | string[] | undefined>) {
  const sessionId = typeof sp.session_id === "string" ? sp.session_id : null;
  const orderId = typeof sp.order === "string" ? sp.order : null;
  if (sessionId && /^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) {
    const s = stripe();
    const order = await db.order.findUnique({ where: { stripeSessionId: sessionId }, select: { id: true, status: true } });
    if (s && order) {
      // Confirm with Stripe directly too, so the order is right even if the webhook is slow or not set up.
      if (order.status === "PENDING") {
        const session = await s.checkout.sessions.retrieve(sessionId);
        if (session.status === "complete" && session.payment_status !== "unpaid") {
          await markPaid(order.id, {
            email: session.customer_details?.email,
            name: session.customer_details?.name,
            address: formatAddress(session.collected_information?.shipping_details?.address ?? session.customer_details?.address),
          });
        }
      }
      return db.order.findUnique({ where: { id: order.id }, include: { items: true } });
    }
    return null;
  }
  if (orderId && /^[a-z0-9]{10,40}$/i.test(orderId)) return db.order.findUnique({ where: { id: orderId }, include: { items: true } });
  return null;
}

async function Success({ searchParams }: PageProps<"/checkout/success">) {
  const order = await findOrder(await searchParams);
  if (!order || order.status === "PENDING" || order.status === "CANCELLED") {
    return (
      <div className="text-center">
        <h1 className="font-display text-5xl font-extrabold">We couldn&apos;t confirm this payment.</h1>
        <p className="mt-4 text-frost-soft">If you were charged, we will email you shortly. Your cart is still saved.</p>
        <div className="mt-8"><SkewLink href="/shop">Back to the shop</SkewLink></div>
      </div>
    );
  }
  return (
    <div className="grid gap-12 lg:grid-cols-2">
      <ClearCart />
      <div>
        <Kicker>Order {order.number}</Kicker>
        <h1 className="mt-4 font-display text-6xl leading-[0.95] font-extrabold tracking-tight">
          Thank you{order.name ? `, ${order.name.split(" ")[0]}` : ""}.<br />
          <span className="bg-gradient-to-r from-volt to-aqua bg-clip-text text-transparent">We&apos;re packing it now.</span>
        </h1>
        <p className="mt-6 max-w-md text-lg text-frost-soft">
          Your order is packed today and ships tomorrow from Berlin. A confirmation goes to <b className="text-frost">{order.email || "your email"}</b>.
        </p>
        <ol className="mt-10 grid grid-cols-3 gap-2">
          {["Paid", "Packing", "Shipped"].map((s, i) => (
            <li key={s} className={`-skew-x-[14deg] border px-3 py-3 text-center ${i === 0 ? "border-aqua bg-volt/15" : "border-line"}`}>
              <span className="block skew-x-[14deg] font-mono text-[10px] tracking-[0.18em] uppercase">{s}</span>
            </li>
          ))}
        </ol>
        <div className="mt-10"><SkewLink href="/shop" variant="ghost">Keep browsing</SkewLink></div>
      </div>
      <div>
        <OrderSummary items={order.items} subtotal={order.subtotalCents} shipping={order.shippingCents} total={order.totalCents} />
        <p className="mt-4 text-sm text-frost-soft">
          {order.paymentMode === "demo" ? "Demo order: no payment was taken." : "Paid with Stripe (test mode)."} <Link href="/" className="underline underline-offset-4">Home</Link>
        </p>
      </div>
    </div>
  );
}

export default function Page(props: PageProps<"/checkout/success">) {
  return (
    <main className="mx-auto max-w-[1100px] px-5 pt-32 pb-24 md:px-8">
      <Suspense fallback={<p className="text-frost-soft">Confirming your order…</p>}>
        <Success {...props} />
      </Suspense>
    </main>
  );
}

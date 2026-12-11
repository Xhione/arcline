import { db } from "@/lib/db";
import { formatAddress, markPaid } from "@/lib/orders";
import { stripe } from "@/lib/stripe";

// Stripe calls this after a payment. The signature check proves the request really comes from Stripe.
export async function POST(req: Request) {
  const s = stripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!s || !secret) return new Response("Stripe is not configured", { status: 400 });
  const signature = req.headers.get("stripe-signature");
  if (!signature) return new Response("Missing signature", { status: 400 });

  let event;
  try {
    event = s.webhooks.constructEvent(await req.text(), signature, secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object;
    const orderId = session.metadata?.orderId;
    if (orderId && session.payment_status !== "unpaid") {
      await markPaid(orderId, {
        email: session.customer_details?.email,
        name: session.customer_details?.name,
        address: formatAddress(session.collected_information?.shipping_details?.address ?? session.customer_details?.address),
      });
    }
  }
  if (event.type === "checkout.session.expired") {
    const orderId = event.data.object.metadata?.orderId;
    if (orderId) await db.order.updateMany({ where: { id: orderId, status: "PENDING" }, data: { status: "CANCELLED" } });
  }
  return Response.json({ received: true });
}

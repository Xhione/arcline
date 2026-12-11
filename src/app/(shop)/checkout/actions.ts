"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { priceCart } from "@/lib/cart-pricing";
import { markPaid } from "@/lib/orders";
import { orderNumber } from "@/lib/pricing";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { stripe } from "@/lib/stripe";

const itemsSchema = z
  .array(z.object({ productId: z.string().min(1).max(40), variant: z.string().max(40), plan: z.enum(["none", "care"]), qty: z.number().int().min(1).max(20) }))
  .min(1)
  .max(30);

const COUNTRIES = ["DE", "AT", "BE", "DK", "ES", "FI", "FR", "IE", "IT", "LU", "NL", "PL", "PT", "SE", "CZ", "SK", "SI", "HR", "EE", "LV", "LT"] as const;

export async function startCheckout(raw: unknown): Promise<{ error?: string }> {
  const h = await headers();
  if (!rateLimit(`checkout:${clientIp(h)}`, 15, 10 * 60_000).ok) return { error: "Too many attempts. Please wait a few minutes." };
  const parsed = itemsSchema.safeParse(raw);
  if (!parsed.success) return { error: "Your cart looks broken. Please remove the items and add them again." };

  const products = await db.product.findMany({
    where: { id: { in: parsed.data.map((i) => i.productId) } },
    select: { id: true, name: true, category: true, priceCents: true, variants: true, stock: true, published: true },
  });
  const priced = priceCart(parsed.data, products);
  if (priced.errors.length) return { error: priced.errors.join(" ") };

  const s = stripe();
  const order = await db.order.create({
    data: {
      number: orderNumber(),
      paymentMode: s ? "stripe" : "demo",
      subtotalCents: priced.subtotal,
      shippingCents: priced.shipping,
      totalCents: priced.total,
      items: { create: priced.lines },
    },
    select: { id: true },
  });

  if (!s) redirect(`/checkout/demo/${order.id}`);

  const origin = h.get("origin") || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const recurring = priced.lines.some((l) => l.plan === "care");
  const session = await s.checkout.sessions.create({
    mode: recurring ? "subscription" : "payment",
    client_reference_id: order.id,
    metadata: { orderId: order.id },
    ...(recurring ? { subscription_data: { metadata: { orderId: order.id } } } : {}),
    shipping_address_collection: { allowed_countries: [...COUNTRIES] },
    line_items: [
      ...priced.lines.map((l) => ({
        quantity: l.qty,
        price_data: {
          currency: "eur",
          unit_amount: l.unitCents,
          product_data: { name: l.variant ? `${l.name} · ${l.variant}` : l.name },
          ...(l.plan === "care" ? { recurring: { interval: "month" as const } } : {}),
        },
      })),
      ...(priced.shipping ? [{ quantity: 1, price_data: { currency: "eur", unit_amount: priced.shipping, product_data: { name: "Delivery" } } }] : []),
    ],
    success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/shop?checkout=cancelled`,
  });
  await db.order.update({ where: { id: order.id }, data: { stripeSessionId: session.id } });
  redirect(session.url!);
}

const demoSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80),
  email: z.email("Enter a valid email.").max(120),
  address: z.string().trim().min(8, "Enter a delivery address.").max(300),
});

export type DemoState = { errors?: Record<string, string> };

/** Completes an order without Stripe (only when no Stripe key is configured). No card details are ever asked for. */
export async function completeDemoOrder(orderId: string, _prev: DemoState, formData: FormData): Promise<DemoState> {
  if (stripe()) return { errors: { form: "Demo checkout is off because Stripe is configured." } };
  const parsed = demoSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { errors };
  }
  const order = await db.order.findUnique({ where: { id: orderId }, select: { paymentMode: true } });
  if (!order || order.paymentMode !== "demo") return { errors: { form: "Order not found." } };
  await markPaid(orderId, parsed.data);
  redirect(`/checkout/success?order=${orderId}`);
}

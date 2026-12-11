import "server-only";
import { updateTag } from "next/cache";
import { db } from "@/lib/db";
import { PRODUCTS_TAG } from "@/lib/products";

/**
 * Marks an order as paid and takes the devices out of stock. Safe to call twice
 * (Stripe webhook and the success page may both arrive): only the first call changes anything.
 */
export async function markPaid(orderId: string, details: { email?: string | null; name?: string | null; address?: string | null } = {}) {
  const changed = await db.$transaction(async (tx) => {
    const res = await tx.order.updateMany({
      where: { id: orderId, status: "PENDING" },
      data: {
        status: "PAID",
        paidAt: new Date(),
        ...(details.email ? { email: details.email.slice(0, 120) } : {}),
        ...(details.name ? { name: details.name.slice(0, 80) } : {}),
        ...(details.address ? { address: details.address.slice(0, 300) } : {}),
      },
    });
    if (!res.count) return false;
    const items = await tx.orderItem.findMany({ where: { orderId }, select: { productId: true, plan: true, qty: true } });
    for (const i of items) {
      if (!i.productId || i.plan === "care") continue;
      await tx.product.update({ where: { id: i.productId }, data: { stock: { decrement: i.qty } } });
    }
    await tx.product.updateMany({ where: { stock: { lt: 0 } }, data: { stock: 0 } });
    return true;
  });
  if (changed) {
    try {
      updateTag(PRODUCTS_TAG);
    } catch {
      // Not inside a Server Action (webhook): the revalidateTag fallback below still clears the cache.
      const { revalidateTag } = await import("next/cache");
      revalidateTag(PRODUCTS_TAG, { expire: 0 });
    }
  }
  return changed;
}

export const formatAddress = (a?: { line1?: string | null; line2?: string | null; postal_code?: string | null; city?: string | null; country?: string | null } | null) =>
  a ? [a.line1, a.line2, [a.postal_code, a.city].filter(Boolean).join(" "), a.country].filter(Boolean).join(", ") : "";

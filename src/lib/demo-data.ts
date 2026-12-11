import type { PrismaClient } from "@/generated/prisma/client";
import { sampleEmail, sampleOrders, sampleProducts } from "@/lib/catalog-data";
import { careCents, orderNumber, totals, unitPrice } from "@/lib/pricing";

/**
 * Puts the sample products back (seed and nightly demo reset). Order items keep their names if a product is removed.
 * Ids come from the slug, so carts saved in visitors' browsers still work after the reset.
 */
export async function writeDefaultProducts(db: PrismaClient) {
  await db.$transaction([
    db.product.deleteMany({}),
    db.product.createMany({
      data: sampleProducts.map((p, i) => ({ ...p, id: `demo-${p.slug}`, variantLabel: p.variantLabel ?? "", variants: p.variants ?? [], featured: !!p.featured, position: i })),
    }),
  ]);
}

/** Sample orders for the admin dashboard. Real (visitor) orders are kept. */
export async function writeSampleOrders(db: PrismaClient) {
  await db.order.deleteMany({ where: { sample: true } });
  const products = await db.product.findMany();
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const now = Date.now();
  const cities = ["Berlin, DE", "Hamburg, DE", "Vienna, AT", "Amsterdam, NL", "Munich, DE", "Copenhagen, DK", "Lyon, FR", "Leipzig, DE"];
  for (const [n, o] of sampleOrders.entries()) {
    const items = o.items.flatMap(([slug, variant, qty, plan = "none"]) => {
      const p = bySlug.get(slug);
      const unit = p && unitPrice(p, variant);
      if (!p || !unit) return [];
      const device = { productId: p.id, name: p.name, variant, plan: "none", unitCents: unit, qty };
      return plan === "care" ? [device, { productId: p.id, name: `Arcline Care · ${p.name}`, variant: "", plan: "care", unitCents: careCents(unit), qty }] : [device];
    });
    const t = totals(items.map((i) => (i.plan === "care" ? { unitCents: 0, qty: i.qty, careCents: i.unitCents, plan: "care" } : i)));
    // Spread orders over the day so the list does not look generated.
    const at = new Date(now - o.daysAgo * 86_400_000 - ((o.name.length * 37) % 9) * 3_600_000 - 1_800_000);
    await db.order.create({
      data: {
        number: orderNumber(),
        status: o.status,
        email: sampleEmail(o.name),
        name: o.name,
        paymentMode: "demo",
        subtotalCents: t.subtotal,
        shippingCents: t.shipping,
        totalCents: t.total,
        address: `${12 + ((n * 7) % 80)} Sample Street, ${cities[n % cities.length]}`,
        sample: true,
        createdAt: at,
        paidAt: o.status === "CANCELLED" ? null : at,
        items: { create: items },
      },
    });
  }
}

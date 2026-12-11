import { careCents, MAX_QTY, PLANS, totals, unitPrice, type Category } from "@/lib/pricing";

export type CartRequestItem = { productId: string; variant: string; plan: string; qty: number };
export type PricedProduct = { id: string; name: string; category: Category; priceCents: number; variants: string[]; stock: number; published: boolean };
export type PricedLine = { productId: string; name: string; variant: string; plan: string; unitCents: number; qty: number };

/**
 * Recalculates the cart from database prices. Anything the browser sends (prices, unknown variants,
 * hidden products, quantities above stock) is ignored or rejected here.
 * A device with Arcline Care becomes two lines: the device and the monthly plan.
 */
export function priceCart(items: CartRequestItem[], products: PricedProduct[]) {
  const byId = new Map(products.map((p) => [p.id, p]));
  const errors: string[] = [];
  const lines: PricedLine[] = [];
  const wanted = new Map<string, number>();

  for (const i of items) {
    const p = byId.get(i.productId);
    if (!p || !p.published) {
      errors.push("An item in your cart is no longer available.");
      continue;
    }
    const unit = unitPrice(p, i.variant);
    if (unit === null || !PLANS.some((pl) => pl.id === i.plan)) {
      errors.push(`${p.name}: please choose the option again.`);
      continue;
    }
    const qty = Math.max(1, Math.min(MAX_QTY, Math.floor(i.qty)));
    wanted.set(p.id, (wanted.get(p.id) ?? 0) + qty);
    lines.push({ productId: p.id, name: p.name, variant: i.variant, plan: "none", unitCents: unit, qty });
    if (i.plan === "care") lines.push({ productId: p.id, name: `Arcline Care · ${p.name}`, variant: "", plan: "care", unitCents: careCents(unit), qty });
  }
  for (const [id, qty] of wanted) {
    const p = byId.get(id)!;
    if (qty > p.stock) errors.push(p.stock > 0 ? `Only ${p.stock} × ${p.name} left.` : `${p.name} is sold out.`);
  }
  if (!lines.length && !errors.length) errors.push("Your cart is empty.");
  const t = totals(lines.map((l) => (l.plan === "care" ? { unitCents: 0, qty: l.qty, careCents: l.unitCents, plan: "care" } : l)));
  return { lines, errors: [...new Set(errors)], ...t };
}

// Prices, variants, the Care plan and delivery rules. Pure functions: used by the cart in the
// browser and again on the server, which never trusts prices sent by the browser.

export type Category = "HEADPHONES" | "KEYBOARDS" | "MICE" | "MONITORS" | "LAPTOPS" | "DESKTOPS" | "STREAMING";

export const CATEGORIES: Category[] = ["HEADPHONES", "KEYBOARDS", "MICE", "MONITORS", "LAPTOPS", "DESKTOPS", "STREAMING"];

export const CATEGORY_LABEL: Record<Category, string> = {
  HEADPHONES: "Audio",
  KEYBOARDS: "Keyboards",
  MICE: "Mice",
  MONITORS: "Monitors",
  LAPTOPS: "Laptops",
  DESKTOPS: "Desktops",
  STREAMING: "Streaming",
};

export const FREE_SHIPPING_CENTS = 9900;
export const SHIPPING_CENTS = 690;
export const MAX_QTY = 5;

export type Variant = { name: string; extraCents: number };

/** Variants are stored as "Name" or "Name|+12000" (extra price in cents). */
export function parseVariants(list: string[]): Variant[] {
  return list
    .map((v) => {
      const [name, extra] = v.split("|");
      return { name: name.trim(), extraCents: Math.max(0, parseInt((extra ?? "0").replace("+", ""), 10) || 0) };
    })
    .filter((v) => v.name);
}

export const formatVariant = (v: Variant) => (v.extraCents ? `${v.name}|+${v.extraCents}` : v.name);

/** Price of one unit in the chosen variant, or null if that variant does not exist. */
export function unitPrice(p: { priceCents: number; variants: string[] }, variant: string): number | null {
  const list = parseVariants(p.variants);
  if (!list.length) return variant ? null : p.priceCents;
  const v = list.find((x) => x.name === variant);
  return v ? p.priceCents + v.extraCents : null;
}

export const PLANS = [
  { id: "none", label: "No cover" },
  { id: "care", label: "Arcline Care" },
] as const;
export type PlanId = (typeof PLANS)[number]["id"];

/** Monthly price of Arcline Care (accidental damage + express swap) for a device of this price. */
export function careCents(deviceCents: number) {
  if (deviceCents < 15000) return 290;
  if (deviceCents < 60000) return 590;
  if (deviceCents < 150000) return 990;
  return 1490;
}

export type Line = { unitCents: number; qty: number; careCents?: number; plan?: string };

/** Totals for what is paid today: devices plus the first month of any Care plan. */
export function totals(lines: Line[]) {
  const devices = lines.reduce((sum, l) => sum + l.unitCents * l.qty, 0);
  const care = lines.reduce((sum, l) => sum + (l.plan === "care" ? (l.careCents ?? 0) * l.qty : 0), 0);
  const subtotal = devices + care;
  const shipping = devices === 0 || devices >= FREE_SHIPPING_CENTS ? 0 : SHIPPING_CENTS;
  return { subtotal, care, shipping, total: subtotal + shipping, toFreeShipping: Math.max(0, FREE_SHIPPING_CENTS - devices) };
}

export const money = (cents: number) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", minimumFractionDigits: cents % 100 === 0 ? 0 : 2 }).format(cents / 100);

/** Short, readable order number like AR-4K7Q2. */
export function orderNumber(random: () => number = Math.random) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return "AR-" + Array.from({ length: 5 }, () => chars[Math.floor(random() * chars.length)]).join("");
}

/** "Label: value" spec strings to pairs. */
export const parseSpecs = (specs: string[]) =>
  specs.map((s) => {
    const i = s.indexOf(":");
    return i < 0 ? { label: s.trim(), value: "" } : { label: s.slice(0, i).trim(), value: s.slice(i + 1).trim() };
  });

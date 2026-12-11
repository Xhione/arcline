import { describe, expect, it } from "vitest";
import { careCents, money, orderNumber, parseSpecs, parseVariants, totals, unitPrice } from "@/lib/pricing";
import { priceCart, type PricedProduct } from "@/lib/cart-pricing";

const laptop = { priceCents: 149900, variants: ["16 GB · 512 GB", "32 GB · 1 TB|+30000"] };
const mouse = { priceCents: 8900, variants: [] as string[] };

describe("variants and unit price", () => {
  it("parses variants with and without extra price", () => {
    expect(parseVariants(laptop.variants)).toEqual([
      { name: "16 GB · 512 GB", extraCents: 0 },
      { name: "32 GB · 1 TB", extraCents: 30000 },
    ]);
  });
  it("adds the variant's extra price", () => {
    expect(unitPrice(laptop, "16 GB · 512 GB")).toBe(149900);
    expect(unitPrice(laptop, "32 GB · 1 TB")).toBe(179900);
  });
  it("rejects unknown variants, and any variant on a product without options", () => {
    expect(unitPrice(laptop, "128 GB")).toBeNull();
    expect(unitPrice(mouse, "")).toBe(8900);
    expect(unitPrice(mouse, "Pink")).toBeNull();
  });
});

describe("Care plan and totals", () => {
  it("prices Care by device price", () => {
    expect(careCents(8900)).toBe(290);
    expect(careCents(44900)).toBe(590);
    expect(careCents(149900)).toBe(990);
    expect(careCents(219900)).toBe(1490);
  });
  it("charges delivery under €99, counting devices only", () => {
    expect(totals([{ unitCents: 8900, qty: 1 }]).shipping).toBe(690);
    expect(totals([{ unitCents: 8900, qty: 1, plan: "care", careCents: 1490 }]).shipping).toBe(690);
    expect(totals([{ unitCents: 9900, qty: 1 }]).shipping).toBe(0);
    expect(totals([]).total).toBe(0);
  });
  it("adds the first month of Care to today's total", () => {
    const t = totals([{ unitCents: 24900, qty: 2, plan: "care", careCents: 590 }]);
    expect(t).toMatchObject({ care: 1180, subtotal: 49800 + 1180, shipping: 0, total: 50980 });
  });
});

describe("formatting", () => {
  it("formats euros and order numbers", () => {
    expect(money(24900)).toBe("€249");
    expect(money(1490)).toBe("€14.90");
    expect(orderNumber(() => 0)).toBe("AR-AAAAA");
  });
  it("splits spec lines", () => {
    expect(parseSpecs(["Weight: 254 g", "Ports: USB-C: 90 W"])).toEqual([
      { label: "Weight", value: "254 g" },
      { label: "Ports", value: "USB-C: 90 W" },
    ]);
  });
});

describe("priceCart (server)", () => {
  const products: PricedProduct[] = [
    { id: "lap", name: "Arc 14", category: "LAPTOPS", ...laptop, stock: 3, published: true },
    { id: "ms", name: "Glide", category: "MICE", ...mouse, stock: 10, published: true },
    { id: "hid", name: "Hidden", category: "MICE", ...mouse, stock: 10, published: false },
  ];

  it("uses database prices and splits Care into its own line", () => {
    const r = priceCart([{ productId: "lap", variant: "32 GB · 1 TB", plan: "care", qty: 1 }], products);
    expect(r.errors).toEqual([]);
    expect(r.lines).toEqual([
      { productId: "lap", name: "Arc 14", variant: "32 GB · 1 TB", plan: "none", unitCents: 179900, qty: 1 },
      { productId: "lap", name: "Arcline Care · Arc 14", variant: "", plan: "care", unitCents: 1490, qty: 1 },
    ]);
    expect(r.total).toBe(179900 + 1490);
  });
  it("rejects hidden products, unknown variants and too much quantity", () => {
    expect(priceCart([{ productId: "hid", variant: "", plan: "none", qty: 1 }], products).errors[0]).toMatch(/no longer available/);
    expect(priceCart([{ productId: "lap", variant: "1 PB", plan: "none", qty: 1 }], products).errors[0]).toMatch(/option/);
    expect(priceCart([{ productId: "lap", variant: "16 GB · 512 GB", plan: "none", qty: 5 }], products).errors[0]).toMatch(/Only 3/);
  });
  it("counts stock across variants of the same product", () => {
    const r = priceCart(
      [
        { productId: "lap", variant: "16 GB · 512 GB", plan: "none", qty: 2 },
        { productId: "lap", variant: "32 GB · 1 TB", plan: "none", qty: 2 },
      ],
      products,
    );
    expect(r.errors[0]).toMatch(/Only 3/);
  });
  it("clamps silly quantities and adds delivery under €99", () => {
    const r = priceCart([{ productId: "ms", variant: "", plan: "none", qty: 0.4 }], products);
    expect(r.lines[0].qty).toBe(1);
    expect(r.shipping).toBe(690);
  });
});

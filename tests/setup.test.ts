import { describe, expect, it } from "vitest";
import { buildSetup, describeSetup, type SetupInput, type SetupProduct } from "@/lib/setup";
import { sampleProducts } from "@/lib/catalog-data";

const catalogue: SetupProduct[] = sampleProducts.map((p) => ({ ...p, featured: !!p.featured }));
const base: SetupInput = { use: "gaming", budgetCents: 4000_00, have: [], prefs: [], text: "" };
const priceOf = (slug: string) => catalogue.find((p) => p.slug === slug)!.priceCents;

describe("buildSetup", () => {
  it("never goes over budget and never picks two of a kind", () => {
    for (const use of ["gaming", "work", "creative", "streaming"] as const) {
      for (const budget of [300_00, 900_00, 1800_00, 3500_00, 6000_00]) {
        const r = buildSetup({ ...base, use, budgetCents: budget }, catalogue);
        expect(r.totalCents).toBeLessThanOrEqual(budget);
        expect(r.totalCents).toBe(r.picks.reduce((s, p) => s + priceOf(p.slug), 0));
        expect(new Set(r.picks.map((p) => p.slot)).size).toBe(r.picks.length);
      }
    }
  });
  it("builds a full gaming desk on a big budget", () => {
    const r = buildSetup(base, catalogue);
    expect(r.picks.map((p) => p.slot)).toEqual(["COMPUTER", "MONITORS", "MICE", "KEYBOARDS", "HEADPHONES"]);
    expect(r.picks.find((p) => p.slot === "MONITORS")!.slug).toBe("pulse-34");
    expect(r.dropped).toEqual([]);
  });
  it("skips what the customer already owns", () => {
    const r = buildSetup({ ...base, have: ["COMPUTER", "MONITORS"] }, catalogue);
    expect(r.picks.some((p) => p.slot === "COMPUTER" || p.slot === "MONITORS")).toBe(false);
  });
  it("leaves out sold-out products", () => {
    const r = buildSetup({ ...base, use: "streaming" }, catalogue);
    expect(r.picks.map((p) => p.slug)).not.toContain("echo-broadcast-kit");
    expect(r.picks[0]).toMatchObject({ slot: "STREAMING", slug: "echo-cardioid" });
  });
  it("picks a laptop when the text asks for one", () => {
    const r = buildSetup({ ...base, use: "work", budgetCents: 2500_00, text: "I need a laptop for uni" }, catalogue);
    expect(catalogue.find((p) => p.slug === r.picks.find((x) => x.slot === "COMPUTER")?.slug)?.category).toBe("LAPTOPS");
  });
  it("prefers quiet and wireless gear when asked", () => {
    const r = buildSetup({ ...base, use: "work", have: ["COMPUTER"], prefs: ["quiet", "wireless"], budgetCents: 1200_00 }, catalogue);
    expect(r.picks.find((p) => p.slot === "MICE")?.slug).toBe("ergo-flow");
    expect(r.picks.find((p) => p.slot === "MICE")?.reason).toMatch(/quiet/i);
  });
  it("still builds the rest of the desk when the computer alone is over budget", () => {
    const r = buildSetup({ ...base, use: "work", budgetCents: 1200_00, text: "I need a laptop for uni" }, catalogue);
    expect(r.dropped).toEqual(["COMPUTER"]);
    expect(r.picks.map((p) => p.slot)).toEqual(["MONITORS", "KEYBOARDS", "MICE", "HEADPHONES"]);
    expect(r.totalCents).toBeLessThanOrEqual(1200_00);
  });
  it("drops the least important pieces on a small budget", () => {
    const r = buildSetup({ ...base, budgetCents: 250_00, have: ["COMPUTER", "MONITORS"] }, catalogue);
    expect(r.totalCents).toBeLessThanOrEqual(250_00);
    expect(r.picks.length).toBeGreaterThan(0);
  });
  it("describes the answers in one line", () => {
    expect(describeSetup({ ...base, have: ["MONITORS"], prefs: ["rgb"] })).toBe("use: Gaming; budget: €4000; already owns: Monitor; wants: RGB lighting");
  });
});

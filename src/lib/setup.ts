// Rule-based setup builder. Picks one product per slot (computer, monitor, keyboard…) that fits
// what the customer does, their preferences and their budget. Used when the AI is off or fails,
// and to check the AI's answer. Pure functions only, so it is fully unit-tested.

import { CATEGORY_LABEL, type Category } from "@/lib/pricing";
import { TAG_LABEL, type Tag, type Use } from "@/lib/tags";

/** "COMPUTER" means a laptop or a desktop, whichever fits better. */
export type Slot = "COMPUTER" | "MONITORS" | "KEYBOARDS" | "MICE" | "HEADPHONES" | "STREAMING";

export const SLOT_LABEL: Record<Slot, string> = { COMPUTER: "Computer", MONITORS: "Monitor", KEYBOARDS: "Keyboard", MICE: "Mouse", HEADPHONES: "Headphones", STREAMING: "Microphone" };

/** Slots for each use, most important first. When the budget is short the last ones go first. */
export const SLOTS: Record<Use, Slot[]> = {
  gaming: ["COMPUTER", "MONITORS", "MICE", "KEYBOARDS", "HEADPHONES"],
  work: ["COMPUTER", "MONITORS", "KEYBOARDS", "MICE", "HEADPHONES"],
  creative: ["COMPUTER", "MONITORS", "HEADPHONES", "KEYBOARDS", "MICE"],
  streaming: ["STREAMING", "COMPUTER", "HEADPHONES", "MONITORS", "KEYBOARDS"],
};

/** Things the customer can say they already own. */
export const OWNABLE: Slot[] = ["COMPUTER", "MONITORS", "KEYBOARDS", "MICE", "HEADPHONES", "STREAMING"];

export type SetupInput = { use: Use; budgetCents: number; have: Slot[]; prefs: Tag[]; text: string };

export type SetupProduct = { slug: string; name: string; category: Category; priceCents: number; tags: string[]; highlights: string[]; stock: number; featured: boolean };

export type SetupPick = { slug: string; slot: Slot; reason: string };
export type SetupResult = { picks: SetupPick[]; totalCents: number; dropped: Slot[] };

export const MIN_BUDGET = 150_00;
export const MAX_BUDGET = 6000_00;

export const slotOf = (c: Category): Slot => (c === "LAPTOPS" || c === "DESKTOPS" ? "COMPUTER" : (c as Slot));

/** What the free text asks for, in plain checks. */
function wishes(text: string) {
  const t = text.toLowerCase();
  return {
    laptop: /laptop|notebook|portable|travel|carry|commute|uni\b|university|student/.test(t),
    desktop: /desktop|tower|\bpc\b|gaming pc/.test(t),
    wireless: /wireless|no cables?|cable-?free|bluetooth/.test(t),
    quiet: /quiet|silent|noise|office|flat ?mate|night|baby/.test(t),
    compact: /small|compact|tiny|little desk|small desk/.test(t),
    rgb: /rgb|lights?|glow|led/.test(t),
    words: t.split(/[^a-z0-9]+/).filter((w) => w.length > 3),
  };
}

function score(p: SetupProduct, i: SetupInput, w: ReturnType<typeof wishes>) {
  let s = 0;
  const why: string[] = [];
  if (p.tags.includes(i.use)) {
    s += 6;
    why.push(`made for ${TAG_LABEL[i.use].toLowerCase()}`);
  }
  for (const pref of i.prefs) {
    if (p.tags.includes(pref)) {
      s += 3;
      why.push(TAG_LABEL[pref].toLowerCase());
    }
  }
  const textual: [boolean, Tag][] = [[w.wireless, "wireless"], [w.quiet, "quiet"], [w.compact, "compact"], [w.rgb, "rgb"]];
  for (const [wanted, tag] of textual) {
    if (wanted && !i.prefs.includes(tag) && p.tags.includes(tag)) {
      s += 2;
      why.push(`${TAG_LABEL[tag].toLowerCase()}, as you mentioned`);
    }
  }
  if (p.category === "LAPTOPS" && (w.laptop || i.prefs.includes("travel"))) {
    s += 5;
    why.push("a laptop you can take with you");
  }
  if (p.category === "DESKTOPS" && w.desktop) {
    s += 4;
    why.push("a desktop, as you asked");
  }
  const hay = [p.name, ...p.highlights].join(" ").toLowerCase();
  if (w.words.some((x) => hay.includes(x))) s += 1;
  if (p.featured) s += 0.5;
  return { s, why: [...new Set(why)] };
}

/** Builds the setup. Deterministic: same input, same answer. */
export function buildSetup(input: SetupInput, products: SetupProduct[]): SetupResult {
  const w = wishes(input.text);
  const budget = Math.max(MIN_BUDGET, Math.min(MAX_BUDGET, input.budgetCents));
  const slots = SLOTS[input.use].filter((s) => !input.have.includes(s));

  type Cand = { p: SetupProduct; s: number; why: string[] };
  const bySlot = new Map<Slot, Cand[]>();
  for (const slot of slots) {
    const list = products
      .filter((p) => p.stock > 0 && slotOf(p.category) === slot)
      .map((p) => ({ p, ...score(p, input, w) }))
      .sort((a, b) => b.s - a.s || a.p.priceCents - b.p.priceCents || a.p.slug.localeCompare(b.p.slug));
    if (list.length) bySlot.set(slot, list);
  }

  // Start with the best fit for every slot, then make it fit the budget:
  // swap to a cheaper product where it costs the least fit per euro saved, and drop the least
  // important slot only when nothing cheaper is left.
  const chosen = new Map<Slot, Cand>([...bySlot].map(([slot, list]) => [slot, list[0]]));
  const dropped: Slot[] = [];
  // A type whose cheapest product is over the whole budget can never fit: leave it out first,
  // so the rest of the desk is still built.
  for (const [slot, list] of bySlot) {
    if (Math.min(...list.map((c) => c.p.priceCents)) > budget) {
      chosen.delete(slot);
      dropped.push(slot);
    }
  }
  const total = () => [...chosen.values()].reduce((sum, c) => sum + c.p.priceCents, 0);

  for (let guard = 0; total() > budget && guard < 100; guard++) {
    let best: { slot: Slot; cand: Cand; value: number } | null = null;
    for (const [slot, cur] of chosen) {
      for (const cand of bySlot.get(slot)!) {
        const saved = cur.p.priceCents - cand.p.priceCents;
        if (saved <= 0) continue;
        const value = saved / (Math.max(0, cur.s - cand.s) + 1);
        if (!best || value > best.value) best = { slot, cand, value };
      }
    }
    // Prefer a swap while the fit stays reasonable; otherwise drop the last slot.
    const lastSlot = [...chosen.keys()].at(-1);
    if (best && (best.cand.s >= 4 || !lastSlot || chosen.size === 1)) chosen.set(best.slot, best.cand);
    else if (lastSlot) {
      chosen.delete(lastSlot);
      dropped.push(lastSlot);
    } else break;
  }
  // Even the cheapest options did not fit: keep only what does, most important first.
  if (total() > budget) {
    let sum = 0;
    for (const [slot, c] of [...chosen]) {
      if (sum + c.p.priceCents > budget) {
        chosen.delete(slot);
        dropped.push(slot);
      } else sum += c.p.priceCents;
    }
  }

  // Money left over: bring back dropped types, most important first, with the best piece that still fits.
  for (const slot of slots.filter((s) => dropped.includes(s))) {
    const fit = bySlot.get(slot)?.find((c) => c.p.priceCents <= budget - total());
    if (fit) {
      chosen.set(slot, fit);
      dropped.splice(dropped.indexOf(slot), 1);
    }
  }

  const picks = slots
    .filter((s) => chosen.has(s))
    .map((slot) => {
      const c = chosen.get(slot)!;
      const reason = c.why.length ? capitalise(c.why.slice(0, 3).join(", ")) + "." : `The best ${CATEGORY_LABEL[c.p.category].toLowerCase()} pick in your budget.`;
      return { slug: c.p.slug, slot, reason };
    });
  return { picks, totalCents: total(), dropped };
}

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** One plain sentence for the AI prompt and the result header. */
export function describeSetup(i: SetupInput) {
  const parts = [`use: ${TAG_LABEL[i.use]}`, `budget: €${Math.round(i.budgetCents / 100)}`];
  if (i.have.length) parts.push(`already owns: ${i.have.map((s) => SLOT_LABEL[s]).join(", ")}`);
  if (i.prefs.length) parts.push(`wants: ${i.prefs.map((p) => TAG_LABEL[p]).join(", ")}`);
  return parts.join("; ");
}

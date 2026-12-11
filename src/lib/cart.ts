"use client";

import { useSyncExternalStore } from "react";
import { MAX_QTY, totals, type Category } from "@/lib/pricing";

// The cart lives in the browser (localStorage). Prices here are only for display:
// the server recalculates everything from the database at checkout.

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  image: string;
  category: Category;
  variant: string;
  /** "none" or "care" */
  plan: string;
  unitCents: number;
  careCents: number;
  qty: number;
};

type State = { items: CartItem[]; open: boolean };
const KEY = "arcline-cart-v1";
const EMPTY: State = { items: [], open: false };
let state: State = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

const keyOf = (i: Pick<CartItem, "productId" | "variant" | "plan">) => `${i.productId}|${i.variant}|${i.plan}`;

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const items = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (Array.isArray(items)) state = { ...state, items: items.filter((i) => i && typeof i.productId === "string" && typeof i.image === "string").slice(0, 30) };
  } catch {}
}

function set(next: Partial<State>) {
  state = { ...state, ...next };
  if (next.items) localStorage.setItem(KEY, JSON.stringify(state.items));
  listeners.forEach((l) => l());
}

export const cart = {
  add(item: CartItem) {
    load();
    const k = keyOf(item);
    const found = state.items.find((i) => keyOf(i) === k);
    const items = found
      ? state.items.map((i) => (keyOf(i) === k ? { ...i, qty: Math.min(MAX_QTY, i.qty + item.qty) } : i))
      : [...state.items, { ...item, qty: Math.min(MAX_QTY, item.qty) }];
    set({ items, open: true });
  },
  setQty(k: string, qty: number) {
    set({ items: state.items.flatMap((i) => (keyOf(i) === k ? (qty <= 0 ? [] : [{ ...i, qty: Math.min(MAX_QTY, qty) }]) : [i])) });
  },
  clear: () => set({ items: [] }),
  open: () => set({ open: true }),
  close: () => set({ open: false }),
  keyOf,
};

function subscribe(cb: () => void) {
  load();
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    loaded = false;
    load();
    cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart() {
  const s = useSyncExternalStore(subscribe, () => (load(), state), () => EMPTY);
  const count = s.items.reduce((n, i) => n + i.qty, 0);
  return { ...s, count, ...totals(s.items) };
}

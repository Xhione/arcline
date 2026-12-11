"use client";

import { useEffect } from "react";
import { cart } from "@/lib/cart";

/** Empties the cart once the order is paid. */
export function ClearCart() {
  useEffect(() => {
    cart.clear();
    cart.close();
  }, []);
  return null;
}

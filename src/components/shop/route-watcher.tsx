"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { cart } from "@/lib/cart";

/** Closes the cart drawer whenever the page changes (e.g. after starting checkout). */
export function RouteWatcher() {
  const path = usePathname();
  useEffect(() => cart.close(), [path]);
  return null;
}

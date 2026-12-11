"use client";

import { useEffect } from "react";

/**
 * Cursor effects for the whole page, done with one pointer listener and CSS variables:
 * - [data-tilt]: tilts toward the cursor (cards)
 * - [data-spot]: a soft light follows the cursor inside the element
 * - [data-magnetic]: buttons lean a few pixels toward the cursor
 * - a faint glow follows the cursor across the background
 * Off on touch screens and with "reduce motion".
 */
export function Effects() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || calm) return;
    const root = document.documentElement;
    root.classList.add("fx");
    let tilt: HTMLElement | null = null;
    let mag: HTMLElement | null = null;
    let frame = 0;
    let last: PointerEvent | null = null;

    const reset = (el: HTMLElement | null, ...vars: string[]) => {
      el?.classList.remove("tilting");
      vars.forEach((v) => el?.style.removeProperty(v));
    };

    const run = () => {
      frame = 0;
      const e = last;
      if (!e) return;
      root.style.setProperty("--cx", `${e.clientX}px`);
      root.style.setProperty("--cy", `${e.clientY}px`);
      const target = e.target instanceof Element ? e.target : null;

      const spot = target?.closest<HTMLElement>("[data-spot]");
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty("--mx", `${e.clientX - r.left}px`);
        spot.style.setProperty("--my", `${e.clientY - r.top}px`);
      }

      const t = target?.closest<HTMLElement>("[data-tilt]") ?? null;
      if (t !== tilt) reset(tilt, "--rx", "--ry");
      tilt = t;
      if (t) {
        const r = t.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        t.classList.add("tilting");
        t.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
        t.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
      }

      const m = target?.closest<HTMLElement>("[data-magnetic]") ?? null;
      if (m !== mag) reset(mag, "--tx", "--ty");
      mag = m;
      if (m) {
        const r = m.getBoundingClientRect();
        m.style.setProperty("--tx", `${((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1)}px`);
        m.style.setProperty("--ty", `${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px`);
      }
    };

    const onMove = (e: PointerEvent) => {
      last = e;
      if (!frame) frame = requestAnimationFrame(run);
    };
    const onLeave = () => {
      reset(tilt, "--rx", "--ry");
      reset(mag, "--tx", "--ty");
      tilt = mag = null;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      root.classList.remove("fx");
    };
  }, []);

  return <div aria-hidden className="cursor-glow pointer-events-none fixed inset-0 z-0" />;
}

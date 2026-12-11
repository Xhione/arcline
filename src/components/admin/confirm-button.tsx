"use client";

import type { ReactNode } from "react";

/** A submit button that asks before a destructive action. */
export function ConfirmButton({ message, children }: { message: string; children: ReactNode }) {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
      className="shrink-0 -skew-x-[14deg] border border-rose-500/60 px-4 py-2 text-rose-300 transition hover:bg-rose-500 hover:text-night"
    >
      <span className="block skew-x-[14deg] font-mono text-[11px] tracking-[0.14em] uppercase">{children}</span>
    </button>
  );
}

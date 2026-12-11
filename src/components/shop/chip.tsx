import Link from "next/link";
import type { ReactNode } from "react";

/** Slanted filter chip. */
export function Chip({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={`inline-flex -skew-x-[14deg] border px-3.5 py-2 transition ${active ? "border-aqua bg-volt text-night" : "border-line text-frost/85 hover:border-frost/50"}`}
    >
      <span className="skew-x-[14deg] font-mono text-[11px] tracking-[0.12em] whitespace-nowrap uppercase">{children}</span>
    </Link>
  );
}

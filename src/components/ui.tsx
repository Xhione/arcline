import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "volt" | "frost" | "ghost";
const VARIANTS: Record<Variant, string> = {
  volt: "bg-gradient-to-r from-volt to-aqua text-night shadow-[0_10px_40px_-10px_rgb(124_92_255/0.8)] hover:shadow-[0_14px_50px_-8px_rgb(124_92_255/1)]",
  frost: "bg-frost text-night hover:bg-white",
  ghost: "border border-line text-frost hover:border-frost/60 hover:bg-white/5",
};

/** The slanted button: the box is skewed, the text is skewed back so it stays upright. */
function skew(variant: Variant, size: "md" | "lg" | "sm", extra = "") {
  const pad = size === "lg" ? "px-8 py-4 text-[15px]" : size === "sm" ? "px-4 py-2 text-xs" : "px-6 py-3 text-sm";
  return `group inline-flex -skew-x-[14deg] items-center justify-center transition-all duration-300 disabled:pointer-events-none disabled:opacity-50 ${pad} ${VARIANTS[variant]} ${extra}`;
}

function Inner({ children, arrow }: { children: ReactNode; arrow?: boolean }) {
  return (
    <span className="inline-flex skew-x-[14deg] items-center gap-3 font-mono font-semibold tracking-[0.14em] uppercase">
      {children}
      {arrow && <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />}
    </span>
  );
}

export function SkewLink({ href, variant = "volt", size = "md", arrow = true, className, children, ...rest }: ComponentProps<typeof Link> & { variant?: Variant; size?: "md" | "lg" | "sm"; arrow?: boolean }) {
  return (
    <Link href={href} data-magnetic className={skew(variant, size, className)} {...rest}>
      <Inner arrow={arrow}>{children}</Inner>
    </Link>
  );
}

export function SkewButton({ variant = "volt", size = "md", arrow = false, className, children, ...rest }: ComponentProps<"button"> & { variant?: Variant; size?: "md" | "lg" | "sm"; arrow?: boolean }) {
  return (
    <button data-magnetic className={skew(variant, size, className)} {...rest}>
      <Inner arrow={arrow}>{children}</Inner>
    </button>
  );
}

/** Mono, letter-spaced label used for kickers and small facts. */
export function Kicker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`font-mono text-[11px] tracking-[0.22em] text-frost-soft uppercase ${className}`}>{children}</p>;
}

export function ArrowUpRight({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden>
      <path d="M4 12 12 4M5.5 4H12v6.5" />
    </svg>
  );
}

/** Arcline mark: an arc over a baseline, drawn with the brand gradient. */
export function Mark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <defs>
        <linearGradient id="mark-g" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#7c5cff" />
          <stop offset="1" stopColor="#2ee6d0" />
        </linearGradient>
      </defs>
      <path d="M3 19a9 9 0 0 1 18 0" fill="none" stroke="url(#mark-g)" strokeWidth="3" strokeLinecap="square" />
      <path d="M7.5 19a4.5 4.5 0 0 1 9 0" fill="none" stroke="url(#mark-g)" strokeWidth="2" strokeLinecap="square" opacity=".55" />
      <rect x="2" y="20.5" width="20" height="1.6" fill="url(#mark-g)" />
    </svg>
  );
}

/** Slanted spec bar: value out of max, like a benchmark readout. */
export function Meter({ label, value, max = 5, hint }: { label: string; value: number; max?: number; hint?: string }) {
  return (
    <div>
      <div className="mb-1.5 flex justify-between font-mono text-[10px] tracking-[0.18em] text-frost-soft uppercase">
        <span>{label}</span>
        <span>{hint ?? `${value}/${max}`}</span>
      </div>
      <div className="flex gap-1" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className={`h-1.5 flex-1 -skew-x-[30deg] ${i < value ? "bg-gradient-to-r from-volt to-aqua" : "bg-white/10"}`} />
        ))}
      </div>
    </div>
  );
}

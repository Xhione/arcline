import type { ReactNode } from "react";

export const input =
  "w-full border border-line bg-white/[0.03] px-3.5 py-2.5 text-[15px] text-frost outline-none transition placeholder:text-frost-soft/50 focus:border-aqua aria-[invalid=true]:border-volt";
export const label = "mb-1.5 block font-mono text-[10px] tracking-[0.2em] text-frost-soft uppercase";

export function PageTitle({ kicker, title, children }: { kicker?: string; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {kicker && <p className="font-mono text-[11px] tracking-[0.2em] text-aqua uppercase">{kicker}</p>}
        <h1 className="mt-2 font-display text-4xl leading-none font-extrabold tracking-tight md:text-5xl">{title}</h1>
      </div>
      {children}
    </div>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`border border-line bg-coal/70 ${className}`}>{children}</div>;
}

const TONES = {
  neutral: "border-line text-frost/80",
  volt: "border-volt/60 bg-volt/15 text-aqua",
  green: "border-emerald-500/50 bg-emerald-500/10 text-emerald-300",
  blue: "border-sky-500/50 bg-sky-500/10 text-sky-300",
  muted: "border-line text-frost-soft",
  red: "border-rose-500/50 bg-rose-500/10 text-rose-300",
};
export type Tone = keyof typeof TONES;

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: Tone }) {
  return (
    <span className={`inline-flex -skew-x-[14deg] border px-2 py-0.5 ${TONES[tone]}`}>
      <span className="skew-x-[14deg] font-mono text-[10px] tracking-wider whitespace-nowrap uppercase">{children}</span>
    </span>
  );
}

export const STATUS_TONE: Record<string, Tone> = { PENDING: "muted", PAID: "volt", PACKING: "blue", SHIPPED: "green", CANCELLED: "red" };

export function Skeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="animate-pulse space-y-3" aria-hidden>
      <div className="h-10 w-56 bg-white/[0.06]" />
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-16 bg-white/[0.04]" />
      ))}
    </div>
  );
}

export const fmtDate = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });

"use client";

import { useState } from "react";
import { money } from "@/lib/pricing";

/** Revenue per day, last 14 days. One series: bars with a hover tooltip, peak labelled. */
export function RevenueChart({ days }: { days: { label: string; cents: number; orders: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...days.map((d) => d.cents));
  const peak = days.findIndex((d) => d.cents === max);
  const W = 640;
  const H = 180;
  const gap = 6;
  const bw = (W - gap * (days.length - 1)) / days.length;
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H + 24}`} className="w-full" role="img" aria-label={`Revenue per day for the last ${days.length} days. Highest: ${money(max)}.`}>
        {[0.5, 1].map((f) => (
          <line key={f} x1="0" x2={W} y1={H - H * f * 0.92} y2={H - H * f * 0.92} stroke="rgb(243 231 216 / 0.07)" />
        ))}
        <line x1="0" x2={W} y1={H} y2={H} stroke="rgb(243 231 216 / 0.2)" />
        {days.map((d, i) => {
          const h = d.cents ? Math.max(3, (d.cents / max) * H * 0.92) : 0;
          const x = i * (bw + gap);
          return (
            <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={x} y="0" width={bw} height={H + 24} fill="transparent" />
              {h > 0 && <path d={`M${x},${H} V${H - h + 4} q0,-4 4,-4 h${bw - 8} q4,0 4,4 V${H} Z`} fill={hover === i ? "#2ee6d0" : "#7c5cff"} opacity={hover === null || hover === i ? 1 : 0.55} />}
              {(i % 2 === 0 || i === days.length - 1) && (
                <text x={x + bw / 2} y={H + 16} textAnchor="middle" className="fill-[rgb(243_231_216/0.5)] font-mono text-[10px]">{d.label}</text>
              )}
              {i === peak && hover === null && d.cents > 0 && (
                <text x={x + bw / 2} y={H - h - 6} textAnchor="middle" className="fill-frost font-mono text-[10px]">{money(d.cents)}</text>
              )}
            </g>
          );
        })}
      </svg>
      {hover !== null && (
        <div className="pointer-events-none absolute top-0 border border-line bg-night/95 px-3 py-2 text-sm shadow-xl" style={{ left: `${Math.min(80, ((hover + 0.5) / days.length) * 100)}%` }}>
          <p className="font-mono text-[10px] text-frost-soft uppercase">{days[hover].label}</p>
          <p className="font-bold">{money(days[hover].cents)}</p>
          <p className="text-xs text-frost-soft">{days[hover].orders} order{days[hover].orders === 1 ? "" : "s"}</p>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

/** Time left until Sunday midnight (the weekly deal ends then). */
function left(now: Date) {
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  end.setDate(end.getDate() + ((7 - end.getDay()) % 7));
  const ms = Math.max(0, end.getTime() - now.getTime());
  return { d: Math.floor(ms / 86_400_000), h: Math.floor(ms / 3_600_000) % 24, m: Math.floor(ms / 60_000) % 60, s: Math.floor(ms / 1000) % 60 };
}

export function Countdown() {
  const [t, setT] = useState<ReturnType<typeof left> | null>(null);
  useEffect(() => {
    const tick = () => setT(left(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const parts = t ? [["d", t.d], ["h", t.h], ["m", t.m], ["s", t.s]] : [["d", "–"], ["h", "–"], ["m", "–"], ["s", "–"]];
  return (
    <div className="flex gap-1.5" aria-label="Time left for this deal">
      {parts.map(([k, v]) => (
        <span key={k} className="-skew-x-[14deg] border border-line bg-night/60 px-2.5 py-1.5">
          <span className="block skew-x-[14deg] font-mono text-sm tabular-nums">
            {String(v).padStart(2, "0")}
            <span className="text-frost-soft">{k}</span>
          </span>
        </span>
      ))}
    </div>
  );
}

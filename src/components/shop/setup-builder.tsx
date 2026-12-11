"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { buildMySetup, type SetupAnswer } from "@/app/(shop)/setup/actions";
import { SkewButton } from "@/components/ui";
import { cart } from "@/lib/cart";
import { careCents, money, parseVariants, type Category } from "@/lib/pricing";
import { MAX_BUDGET, MIN_BUDGET, OWNABLE, SLOT_LABEL, type SetupInput, type Slot } from "@/lib/setup";
import { PREFS, TAG_LABEL, USES, type Use } from "@/lib/tags";

export type SetupCard = { id: string; slug: string; name: string; image: string; imageAlt: string; category: Category; priceCents: number; variants: string[]; highlights: string[]; stock: number };

const USE_HINT: Record<Use, string> = {
  gaming: "Competitive, story games, a bit of everything",
  work: "Coding, office work, study, lots of calls",
  creative: "Photo, video, music, design",
  streaming: "Twitch, podcasts, YouTube",
};
const BUDGETS = [600_00, 1200_00, 2500_00, 4000_00];

type Step = "use" | "budget" | "have" | "words";
const STEPS: Step[] = ["use", "budget", "have", "words"];
const TITLE: Record<Step, string> = {
  use: "What will you mostly do at this desk?",
  budget: "How much do you want to spend?",
  have: "What do you already have?",
  words: "Anything else we should know?",
};

function Tile({ active, onClick, title, hint }: { active: boolean; onClick: () => void; title: string; hint?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      data-magnetic
      className={`group relative -skew-x-[10deg] border p-5 text-left transition ${active ? "border-aqua bg-volt/15" : "border-line bg-white/[0.02] hover:border-frost/40"}`}
    >
      <span className="block skew-x-[10deg]">
        <span className="font-display text-xl font-bold">{title}</span>
        {hint && <span className="mt-1 block text-sm text-frost-soft">{hint}</span>}
      </span>
      <span className={`absolute top-3 right-4 size-2.5 skew-x-[10deg] transition ${active ? "bg-aqua shadow-[0_0_12px_#2ee6d0]" : "bg-white/10"}`} />
    </button>
  );
}

const OWN_LABEL: Record<Slot, string> = { COMPUTER: "A computer", MONITORS: "A monitor", KEYBOARDS: "A keyboard", MICE: "A mouse", HEADPHONES: "Headphones", STREAMING: "A microphone" };

export function SetupBuilder({ products, aiOn }: { products: SetupCard[]; aiOn: boolean }) {
  const [step, setStep] = useState(0);
  const [input, setInput] = useState<SetupInput>({ use: "gaming", budgetCents: 1200_00, have: [], prefs: [], text: "" });
  const [picked, setPicked] = useState(false);
  const [result, setResult] = useState<SetupAnswer | null>(null);
  const [pending, start] = useTransition();
  const [added, setAdded] = useState<Set<string>>(new Set());

  const s = STEPS[step];
  const next = () => setStep((x) => Math.min(x + 1, STEPS.length - 1));
  const submit = () => start(async () => setResult(await buildMySetup(input)));
  const restart = () => {
    setResult(null);
    setAdded(new Set());
    setStep(0);
  };
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const add = (p: SetupCard) => {
    const variant = parseVariants(p.variants)[0];
    const unit = p.priceCents + (variant?.extraCents ?? 0);
    cart.add({ productId: p.id, slug: p.slug, name: p.name, image: p.image, category: p.category, variant: variant?.name ?? "", plan: "none", unitCents: unit, careCents: careCents(unit), qty: 1 });
    setAdded((a) => new Set(a).add(p.slug));
  };

  if (pending) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center gap-8 text-center" role="status">
        <div className="relative size-40">
          <div className="spin-slow absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent,rgb(46_230_208/0.9)_60deg,transparent_120deg)] [mask:radial-gradient(farthest-side,transparent_calc(100%-3px),#000_calc(100%-2px))]" style={{ animationDuration: "1.4s" }} />
          <div className="absolute inset-[18%] rounded-full bg-volt/30 blur-2xl" />
          <span className="absolute inset-0 grid place-items-center font-mono text-sm text-aqua">{money(input.budgetCents)}</span>
        </div>
        <div>
          <p className="font-display text-3xl font-bold">Going through {products.filter((p) => p.stock > 0).length} products…</p>
          <LoadingLine aiOn={aiOn} />
        </div>
      </div>
    );
  }

  if (result) {
    if ("error" in result) {
      return (
        <div className="py-16 text-center">
          <p className="font-display text-3xl font-bold">{result.error}</p>
          <div className="mt-8"><SkewButton onClick={restart} variant="ghost">Start again</SkewButton></div>
        </div>
      );
    }
    const cards = result.picks.flatMap((pick) => {
      const p = products.find((x) => x.slug === pick.slug);
      return p ? [{ pick, p }] : [];
    });
    const share = Math.min(100, (result.totalCents / input.budgetCents) * 100);
    return (
      <div>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="inline-flex -skew-x-[14deg] border border-aqua/50 bg-volt/10 px-3 py-1">
              <span className="skew-x-[14deg] font-mono text-[10px] tracking-[0.2em] text-aqua uppercase">{result.source === "ai" ? "✦ Built by Gemini AI" : "✦ Built by our matcher"}</span>
            </span>
            <h2 className="mt-4 max-w-3xl font-display text-4xl leading-tight font-extrabold md:text-5xl">{result.summary}</h2>
          </div>
          <SkewButton onClick={restart} variant="ghost" size="sm" arrow={false}>↺ Start again</SkewButton>
        </div>

        {cards.length > 0 && (
          <>
            <div className="mt-10 max-w-xl">
              <div className="flex justify-between font-mono text-[11px] tracking-[0.16em] text-frost-soft uppercase">
                <span>Total <b className="text-frost">{money(result.totalCents)}</b></span>
                <span>Budget {money(input.budgetCents)}</span>
              </div>
              <div className="mt-2 h-1.5 -skew-x-[30deg] bg-white/10">
                <div className="h-full bg-gradient-to-r from-volt to-aqua transition-all duration-700" style={{ width: `${share}%` }} />
              </div>
            </div>

            <ol className="mt-10 space-y-4">
              {cards.map(({ pick, p }, n) => (
                <li key={p.slug} data-spot className="rise-in relative grid gap-5 border border-line bg-coal p-4 sm:grid-cols-[180px_1fr_auto] sm:items-center" style={{ "--d": `${n * 110}ms` } as React.CSSProperties}>
                  <div className="relative aspect-[4/3] overflow-hidden bg-night">
                    <Image src={p.image} alt={p.imageAlt || p.name} fill sizes="180px" className="object-cover" />
                  </div>
                  <div className="relative z-[2] min-w-0">
                    <p className="font-mono text-[10px] tracking-[0.2em] text-aqua uppercase">0{n + 1} · {SLOT_LABEL[pick.slot]}</p>
                    <h3 className="mt-1 font-display text-2xl font-bold">
                      <Link href={`/shop/${p.slug}`} className="hover:text-aqua">{p.name}</Link>
                    </h3>
                    <p className="mt-2 text-frost/90">{pick.reason}</p>
                    <p className="mt-2 truncate font-mono text-[11px] text-frost-soft">{p.highlights.slice(0, 3).join(" · ")}</p>
                  </div>
                  <div className="relative z-[2] flex items-center gap-4 sm:flex-col sm:items-end">
                    <span className="font-display text-2xl font-bold">{money(p.priceCents)}</span>
                    <SkewButton size="sm" variant={added.has(p.slug) ? "ghost" : "volt"} onClick={() => add(p)} disabled={added.has(p.slug)}>
                      {added.has(p.slug) ? "Added ✓" : "Add"}
                    </SkewButton>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <SkewButton size="lg" arrow onClick={() => cards.forEach(({ p }) => !added.has(p.slug) && add(p))} disabled={cards.every(({ p }) => added.has(p.slug))}>
                Add the whole setup · {money(result.totalCents)}
              </SkewButton>
              <span className="font-mono text-[11px] tracking-[0.16em] text-frost-soft uppercase">Options like colour or switches can be changed on each product page</span>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-4">
        <span className="font-mono text-sm"><b>{String(step + 1).padStart(2, "0")}</b><span className="text-frost-soft"> / {String(STEPS.length).padStart(2, "0")}</span></span>
        <div className="flex flex-1 gap-1.5">
          {STEPS.map((x, n) => (
            <button key={x} type="button" onClick={() => setStep(n)} className={`h-1.5 flex-1 -skew-x-[30deg] transition ${n <= step ? "bg-gradient-to-r from-volt to-aqua" : "bg-white/10 hover:bg-white/20"}`} aria-label={`Question ${n + 1}`} />
          ))}
        </div>
      </div>

      <div key={s} className="rise-in mt-10">
        <h2 className="font-display text-[clamp(32px,4vw,56px)] leading-tight font-extrabold tracking-tight">{TITLE[s]}</h2>

        {s === "use" && (
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {USES.map((u) => (
              <Tile
                key={u}
                active={picked && input.use === u}
                onClick={() => {
                  setInput((i) => ({ ...i, use: u }));
                  setPicked(true);
                  setTimeout(next, 220);
                }}
                title={TAG_LABEL[u]}
                hint={USE_HINT[u]}
              />
            ))}
          </div>
        )}

        {s === "budget" && (
          <div className="mt-8 max-w-3xl">
            <p className="font-display text-6xl font-extrabold tabular-nums">{money(input.budgetCents)}</p>
            <input
              type="range"
              min={MIN_BUDGET}
              max={MAX_BUDGET}
              step={50_00}
              value={input.budgetCents}
              onChange={(e) => setInput((i) => ({ ...i, budgetCents: Number(e.target.value) }))}
              aria-label="Budget in euros"
              className="mt-6 w-full accent-[#7c5cff]"
            />
            <div className="mt-5 flex flex-wrap gap-2">
              {BUDGETS.map((b) => (
                <button key={b} type="button" onClick={() => setInput((i) => ({ ...i, budgetCents: b }))} className={`-skew-x-[14deg] border px-4 py-2 transition ${input.budgetCents === b ? "border-aqua bg-volt/15" : "border-line hover:border-frost/40"}`}>
                  <span className="block skew-x-[14deg] font-mono text-sm">{money(b)}</span>
                </button>
              ))}
            </div>
            <div className="mt-10"><SkewButton onClick={next} arrow>Next</SkewButton></div>
          </div>
        )}

        {s === "have" && (
          <>
            <p className="mt-3 text-frost-soft">Tick what you want to keep. We will not suggest those.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {OWNABLE.map((slot: Slot) => (
                <Tile key={slot} active={input.have.includes(slot)} onClick={() => setInput((i) => ({ ...i, have: toggle(i.have, slot) }))} title={OWN_LABEL[slot]} hint={slot === "COMPUTER" ? "Laptop or desktop" : undefined} />
              ))}
            </div>
            <div className="mt-8"><SkewButton onClick={next} arrow>{input.have.length ? "Next" : "Nothing, start from scratch"}</SkewButton></div>
          </>
        )}

        {s === "words" && (
          <div className="mt-8 max-w-3xl">
            <div className="flex flex-wrap gap-2">
              {PREFS.map((p) => {
                const on = input.prefs.includes(p);
                return (
                  <button key={p} type="button" aria-pressed={on} onClick={() => setInput((i) => ({ ...i, prefs: toggle(i.prefs, p) }))} className={`-skew-x-[14deg] border px-4 py-2 transition ${on ? "border-aqua bg-volt/15 text-frost" : "border-line text-frost-soft hover:border-frost/40 hover:text-frost"}`}>
                    <span className="block skew-x-[14deg] text-sm">{on ? "✓ " : ""}{TAG_LABEL[p]}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-6 -skew-x-[6deg] border border-line bg-white/[0.02] focus-within:border-aqua">
              <textarea
                value={input.text}
                onChange={(e) => setInput((i) => ({ ...i, text: e.target.value.slice(0, 300) }))}
                rows={4}
                placeholder="e.g. I share a flat, so it has to be quiet. Mostly coding, some Valorant at night."
                className="block w-full skew-x-[6deg] resize-none bg-transparent px-6 py-5 text-lg outline-none placeholder:text-frost-soft/70"
                aria-label="Describe your needs"
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {["I need a laptop for uni", "Small desk, no cables please", "Quiet, I work at night"].map((t) => (
                <button key={t} type="button" onClick={() => setInput((i) => ({ ...i, text: t }))} className="-skew-x-[14deg] border border-line px-3 py-1.5 text-sm text-frost-soft hover:border-frost/40 hover:text-frost">
                  <span className="block skew-x-[14deg]">{t}</span>
                </button>
              ))}
            </div>
            <div className="mt-10 flex items-center gap-5">
              <SkewButton size="lg" onClick={submit} arrow>Build my setup</SkewButton>
              <span className="font-mono text-[10px] tracking-[0.2em] text-frost-soft uppercase">{input.text.length}/300</span>
            </div>
          </div>
        )}
      </div>

      {step > 0 && (
        <button type="button" onClick={() => setStep(step - 1)} className="mt-10 font-mono text-[11px] tracking-[0.2em] text-frost-soft uppercase hover:text-frost">
          ← Back
        </button>
      )}
    </div>
  );
}

const LINES = ["Reading every spec sheet", "Matching it to what you do", "Fitting it to your budget", "Checking what goes together", "Writing down the reasons"];

function LoadingLine({ aiOn }: { aiOn: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setN((x) => (x + 1) % LINES.length), 2400);
    return () => clearInterval(id);
  }, []);
  return (
    <p className="mt-2 font-mono text-[11px] tracking-[0.2em] text-frost-soft uppercase" aria-live="polite">
      {aiOn ? "Gemini AI · " : ""}
      <span key={n} className="rise-in inline-block">{LINES[n]}…</span>
    </p>
  );
}

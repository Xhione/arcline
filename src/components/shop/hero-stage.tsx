"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

const depth = (d: number) => ({ "--depth": d }) as React.CSSProperties;

/**
 * Layered photo stage. Every layer moves with the cursor by its own depth (negative = behind, moves the
 * other way), so the headphones seem to hang in front of the scene. Off on touch screens and for reduced motion.
 */
export function HeroStage({ chips }: { chips: string[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = 0;
    let visible = true;
    const tick = () => {
      x += (tx - x) * 0.07;
      y += (ty - y) * 0.07;
      el.style.setProperty("--px", x.toFixed(4));
      el.style.setProperty("--py", y.toFixed(4));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)));
      ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)));
      if (!raf && visible) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(el);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className="relative mx-auto aspect-square w-full max-w-[640px] select-none">
      {/* back: outline word, rings and light */}
      <p aria-hidden className="layer absolute inset-x-0 top-[9%] text-center font-display text-[clamp(90px,15vw,210px)] leading-none font-extrabold tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgb(226_232_245/0.12)]" style={depth(-22)}>
        HALO
      </p>
      <div aria-hidden className="layer absolute inset-[12%]" style={depth(-10)}>
        <div className="absolute inset-0 rounded-full border border-volt/25 shadow-[0_0_90px_-10px_rgb(124_92_255/0.5),inset_0_0_70px_-25px_rgb(46_230_208/0.45)]" />
        <div className="spin-slow absolute inset-0 rounded-full bg-[conic-gradient(from_200deg,transparent_0deg,rgb(46_230_208/0.9)_40deg,rgb(124_92_255/0.9)_80deg,transparent_130deg)] [mask:radial-gradient(farthest-side,transparent_calc(100%-2px),#000_calc(100%-1px))]" />
      </div>
      <div aria-hidden className="layer absolute inset-[22%] rounded-full bg-volt/40 blur-[90px]" style={depth(-6)} />

      {/* floor shadow stays behind while the headphones move */}
      <div aria-hidden className="layer absolute inset-x-[26%] bottom-[9%] h-[7%]" style={depth(-14)}>
        <div className="floor-shadow size-full rounded-[50%] bg-black/80 blur-[18px]" />
      </div>

      {/* the product */}
      <div className="layer absolute inset-x-[16%] top-[7%] bottom-[11%]" style={depth(26)}>
        <div className="tilt-3d size-full">
          <div className="hover-float relative size-full">
            <Image
              src="/hero/headphones.webp"
              alt="Black over-ear headphones floating above the stage"
              fill
              priority
              sizes="(min-width: 1024px) 460px, 70vw"
              className="object-contain drop-shadow-[0_0_1px_rgb(220_225_255/0.55)] drop-shadow-[0_0_28px_rgb(124_92_255/0.35)]"
            />
          </div>
        </div>
      </div>

      {/* front: spec chips sit closest to the viewer */}
      {chips[0] && (
        <span className="layer glass absolute top-[30%] left-[-2%] hidden -skew-x-[12deg] px-3 py-2 md:block" style={depth(44)}>
          <span className="block skew-x-[12deg] font-mono text-[11px] tracking-wider text-frost">
            <span className="mr-2 text-aqua">◆</span>
            {chips[0]}
          </span>
        </span>
      )}
      {chips[1] && (
        <span className="layer glass absolute right-[-2%] bottom-[30%] hidden -skew-x-[12deg] px-3 py-2 md:block" style={depth(52)}>
          <span className="block skew-x-[12deg] font-mono text-[11px] tracking-wider text-frost">
            <span className="mr-2 text-volt">◆</span>
            {chips[1]}
          </span>
        </span>
      )}
    </div>
  );
}

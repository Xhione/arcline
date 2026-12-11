"use client";

import { useOptimistic, useTransition } from "react";
import { togglePublished } from "@/app/(admin)/admin/product-actions";

export function PublishToggle({ id, published, name }: { id: string; published: boolean; name: string }) {
  const [on, setOn] = useOptimistic(published);
  const [, start] = useTransition();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={`${name} visible in the shop`}
      onClick={() =>
        start(async () => {
          setOn(!on);
          await togglePublished(id, !on);
        })
      }
      className={`relative h-6 w-11 shrink-0 -skew-x-[14deg] border transition ${on ? "border-aqua bg-volt/30" : "border-line bg-white/5"}`}
    >
      <span className={`absolute top-0.5 size-4 transition-all ${on ? "left-[22px] bg-aqua" : "left-0.5 bg-frost-soft"}`} />
    </button>
  );
}

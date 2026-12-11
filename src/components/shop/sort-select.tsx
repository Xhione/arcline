"use client";

import { useRouter, useSearchParams } from "next/navigation";

export function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const params = useSearchParams();
  return (
    <label className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-frost-soft uppercase">
      Sort
      <select
        value={value}
        onChange={(e) => {
          const next = new URLSearchParams(params);
          if (e.target.value === "featured") next.delete("sort");
          else next.set("sort", e.target.value);
          router.replace(`/shop?${next}`, { scroll: false });
        }}
        className="cursor-pointer border border-line bg-coal px-3 py-2 text-frost normal-case outline-none focus:border-aqua"
      >
        <option value="featured">Featured</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
        <option value="deals">Biggest discount</option>
      </select>
    </label>
  );
}

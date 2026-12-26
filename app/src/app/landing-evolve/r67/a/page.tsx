"use client";

import { useMemo, useState } from "react";
import { Hero } from "./_components/Hero";
import { ProductPreview } from "./_components/ProductPreview";
import { ValueSection } from "./_components/ValueSection";
import { SocialProof } from "./_components/SocialProof";
import { ClosingCta } from "./_components/ClosingCta";
import {
  DEFAULT_RANGE,
  RANGE_MIN,
  RANGE_MAX,
  buildBuckets,
  listingsInRange,
  midpoint,
} from "./data";

/**
 * repick — a dual-handle price-band slider is the only piece of interactive state on this route.
 * Everything else (the filtered listing array, the histogram buckets, the midpoint price, the
 * match count) is a pure derivation of `range`, computed once here with `useMemo` and threaded
 * down as props — so the hero's rail, the product-preview grid, the value section's stats and the
 * closing CTA's heading and button label are always reading the same numbers, never five separate
 * recomputations that could drift apart.
 */
export default function Page() {
  const [range, setRange] = useState<[number, number]>(DEFAULT_RANGE);

  const filtered = useMemo(() => listingsInRange(range[0], range[1]), [range]);
  const buckets = useMemo(() => buildBuckets(range[0], range[1], filtered), [range, filtered]);
  const count = filtered.length;
  const mid = useMemo(() => midpoint(range[0], range[1]), [range]);

  function handleRangeChange(next: [number, number]) {
    const clamped: [number, number] = [
      Math.max(RANGE_MIN, next[0]),
      Math.min(RANGE_MAX, next[1]),
    ];
    setRange(clamped);
  }

  return (
    <main id="top" className="bg-[#0B0B0F]">
      <Hero range={range} onRangeChange={handleRangeChange} filtered={filtered} buckets={buckets} />
      <ProductPreview filtered={filtered} />
      <ValueSection filtered={filtered} buckets={buckets} count={count} />
      <SocialProof />
      <ClosingCta count={count} range={range} mid={mid} />
      <footer className="bg-[#0B0B0F] px-4 py-8 text-center sm:px-6">
        <p className="text-[12px] font-normal text-[#A1A1AA]">
          repick keeps one small pool of listings and lets everyone filter it differently.
        </p>
      </footer>
    </main>
  );
}

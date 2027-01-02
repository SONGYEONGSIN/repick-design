"use client";

import { useCallback, useMemo, useState } from "react";
import { Hero } from "./_components/Hero";
import { ProductPreview } from "./_components/ProductPreview";
import { ValueSplit } from "./_components/ValueSplit";
import { SocialProof } from "./_components/SocialProof";
import { ClosingCta } from "./_components/ClosingCta";
import { aggregate, CONDITION_TIERS, DEFAULT_TIER_INDEX, listingsAtFloor } from "./data";

/**
 * repick — a vertical condition-floor stepper is the only piece of interactive state on this
 * route. `filtered` and `aggregate` are pure derivations of `tierIndex`, computed once here with
 * `useMemo` and threaded down as props, so the hero's radar, the product grid, the value-split
 * sentences and the closing CTA are always reading the same two numbers — never five separate
 * recomputations that could quietly drift apart.
 */
export default function Page() {
  const [tierIndex, setTierIndex] = useState<number>(DEFAULT_TIER_INDEX);
  const tier = CONDITION_TIERS[tierIndex];

  const filtered = useMemo(() => listingsAtFloor(tier.threshold), [tier.threshold]);
  const agg = useMemo(() => aggregate(filtered), [filtered]);

  const handleTierChange = useCallback((next: number) => {
    setTierIndex(Math.max(0, Math.min(CONDITION_TIERS.length - 1, next)));
  }, []);

  const handleReset = useCallback(() => setTierIndex(0), []);

  return (
    <main id="top" className="bg-[#0B0B0F]">
      <a
        href="#main-content"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-50 focus-visible:rounded-full focus-visible:px-4 focus-visible:py-2 focus-visible:text-[14px] focus-visible:font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        style={{ backgroundColor: "#059669", color: "#0B0B0F" }}
      >
        Skip to main content
      </a>
      <div id="main-content">
        <Hero tierIndex={tierIndex} onTierChange={handleTierChange} filtered={filtered} aggregate={agg} />
        <ProductPreview filtered={filtered} tierLabel={tier.label} />
        <ValueSplit aggregate={agg} tierLabel={tier.label} />
        <SocialProof />
        <ClosingCta aggregate={agg} tierLabel={tier.label} onReset={handleReset} />
      </div>
      <footer className="bg-[#0B0B0F] px-4 py-8 text-center sm:px-6">
        <p className="text-[12px] font-normal text-zinc-400">
          repick keeps one small, fixed pool of bikes and lets everyone set their own condition floor over it.
        </p>
      </footer>
    </main>
  );
}

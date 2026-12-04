"use client";

import { useMemo, useState } from "react";
import { ClosingCta } from "./ClosingCta";
import { ExploreSection } from "./ExploreSection";
import { Hero } from "./Hero";
import { DEFAULT_BATTERY_RANGE, DEFAULT_PRICE_RANGE } from "./listings";
import { deriveMatchState } from "./model";
import { SocialProof } from "./SocialProof";
import { TopNav } from "./TopNav";

export default function Client() {
  const [priceRange, setPriceRange] = useState<[number, number]>(DEFAULT_PRICE_RANGE);
  const [batteryRange, setBatteryRange] = useState<[number, number]>(DEFAULT_BATTERY_RANGE);

  // The one shared derivation. Every brush-dependent number on the page -- the hero caption, the
  // histogram, the 2-card strip, the explore grid and the closing CTA -- is read from this same
  // object, recomputed whenever either range changes.
  const state = useMemo(() => deriveMatchState(priceRange, batteryRange), [priceRange, batteryRange]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#BE123C] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#881337]"
      >
        Skip to main content
      </a>
      <TopNav />
      <main id="main-content">
        <Hero
          priceRange={priceRange}
          batteryRange={batteryRange}
          onPriceChange={setPriceRange}
          onBatteryChange={setBatteryRange}
          state={state}
        />
        <ExploreSection state={state} />
        <SocialProof />
        <ClosingCta state={state} />
      </main>
    </>
  );
}

"use client";

import { useCallback, useState } from "react";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { ValueSection } from "./ValueSection";
import { SocialProof } from "./SocialProof";
import { ClosingCta } from "./ClosingCta";
import { DEFAULT_WEIGHTS, reallocate, type TraitKey, type Weights } from "./data";
import { ACCENT_TEXT, BG, BORDER, FG, FOCUS_RING, MUTED, PROSE_FOOTER } from "./tokens";

export function Client() {
  // The one piece of state the whole page reads after the hero: the visitor's current 100-point
  // allocation across the four traits. Every downstream number -- the radar, the stacked bar, the
  // contribution breakdown, every listing card's fit %, and the Closing CTA's sentence -- is
  // derived from this live, via the pure functions in data.ts, never tracked as a second,
  // separately-updated copy anywhere.
  const [weights, setWeights] = useState<Weights>(DEFAULT_WEIGHTS);

  const handleSliderChange = useCallback((key: TraitKey, rawValue: number) => {
    setWeights((prev) => reallocate(prev, key, rawValue));
  }, []);

  return (
    <div id="top" className="min-h-screen" style={{ backgroundColor: BG, color: FG }}>
      <a
        href="#main-content"
        className={`sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-4 focus-visible:left-4 focus-visible:z-50 focus-visible:rounded-full focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-semibold ${FOCUS_RING}`}
        style={{ backgroundColor: FG, color: "#FFFFFF" }}
      >
        Skip to main content
      </a>

      <Header />
      <main id="main-content">
        <Hero weights={weights} onSliderChange={handleSliderChange} />
        <ProductPreview weights={weights} />
        <ValueSection weights={weights} onSliderChange={handleSliderChange} />
        <SocialProof />
        <ClosingCta weights={weights} />
      </main>

      <footer className="px-6 py-10 sm:px-10 lg:px-16" style={{ borderTop: `1px solid ${BORDER}` }}>
        <p className={`${PROSE_FOOTER} text-xs font-normal leading-[1.6]`} style={{ color: MUTED }}>
          Trait scores, prices and grades above are fixed example data for this preview --
          <span style={{ color: ACCENT_TEXT }}> real listings on repick carry their own, live-verified scores.</span>
        </p>
      </footer>
    </div>
  );
}

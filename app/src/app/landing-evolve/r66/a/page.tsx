"use client";

import { useState } from "react";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { ValueSection } from "./ValueSection";
import { SocialProof } from "./SocialProof";
import { ClosingCta } from "./ClosingCta";
import { DEFAULT_WEIGHTS, type Weights } from "./data";

/**
 * repick — "Signal" landing page.
 *
 * Priority-weight state (`weights`) is lifted here and read by four sections — the hero's
 * sliders+radar+ranked list, the preview cards' breakdown, the value section's three pillars,
 * and the closing CTA — so every one of them is a live view of the same weighting rather than a
 * separate hardcoded figure. There is exactly one piece of interactive state driving the fit
 * score on this route; everything downstream is a pure function of it (see data.ts).
 */
export default function Page() {
  const [weights, setWeights] = useState<Weights>(DEFAULT_WEIGHTS);

  return (
    <main id="top" className="bg-[#0B0B0F]">
      <Hero weights={weights} onChange={setWeights} />
      <ProductPreview weights={weights} />
      <ValueSection weights={weights} />
      <SocialProof />
      <ClosingCta weights={weights} />
      <footer className="border-t border-zinc-800 bg-[#0B0B0F] px-4 py-6 text-center sm:px-6">
        <p className="text-[12px] font-normal text-zinc-400">
          repick — resale, weighted your way.
        </p>
      </footer>
    </main>
  );
}

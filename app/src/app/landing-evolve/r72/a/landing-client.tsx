"use client";

import { useMemo, useState } from "react";
import { ClosingCta } from "./closing-cta";
import {
  DEFAULT_BOUNDARIES,
  boundariesToBudgets,
  computeFitByCategory,
  computeStats,
} from "./data";
import { Hero } from "./hero";
import { ProductPreview } from "./product-preview";
import { SocialProof } from "./social-proof";
import { ValueSection } from "./value-section";

export function LandingClient() {
  const [boundaries, setBoundaries] = useState<[number, number]>(DEFAULT_BOUNDARIES);

  const budgets = useMemo(() => boundariesToBudgets(boundaries), [boundaries]);
  const fitByCategory = useMemo(() => computeFitByCategory(budgets), [budgets]);
  const stats = useMemo(() => computeStats(fitByCategory), [fitByCategory]);

  return (
    <main className="min-h-screen bg-[#0B0B0F]">
      {/* Framer Motion bakes its `initial` style into the server-rendered HTML. Without this,
          a visitor with JavaScript disabled would be stuck looking at the pre-animation state
          forever, since the effect that plays the entrance never gets to run. */}
      <noscript>
        <style>{`.fm-reveal{opacity:1!important;transform:none!important;}`}</style>
      </noscript>
      <Hero />
      <ProductPreview />
      <ValueSection
        boundaries={boundaries}
        budgets={budgets}
        fitByCategory={fitByCategory}
        stats={stats}
        onChange={setBoundaries}
      />
      <SocialProof />
      <ClosingCta stats={stats} />
    </main>
  );
}

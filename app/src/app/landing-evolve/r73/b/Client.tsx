"use client";

import { useMemo, useState } from "react";
import Hero from "./Hero";
import ProductPreview from "./ProductPreview";
import ValueCompare from "./ValueCompare";
import SocialProof from "./SocialProof";
import ClosingCTA from "./ClosingCTA";
import { DIVIDER_DEFAULT, LISTING_A, LISTING_B, compareListings } from "./data";

/**
 * Single state owner for the whole route: `divider` is the one number the drag panel in section 3
 * writes to, and `result` (derived, not stored) is what every downstream reader — the panel itself
 * and the closing CTA's summary paragraph — reads back. There's deliberately no second place that
 * recomputes this independently.
 */
export default function Client() {
  const [divider, setDivider] = useState(DIVIDER_DEFAULT);
  const result = useMemo(() => compareListings(divider), [divider]);

  return (
    <div id="top" className="min-h-screen bg-[#0B0B0F] text-white">
      <a
        href="#main-content"
        className="sr-only outline-[#A78BFA] outline-offset-2 focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#7C3AED] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus-visible:outline-2"
      >
        Skip to main content
      </a>

      <header className="border-b border-white/5 px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <span className="text-sm font-extrabold tracking-[-0.02em] text-white">repick</span>
          <span className="hidden text-[11px] font-semibold uppercase tracking-[0.28em] text-zinc-400 sm:inline">
            Graded resale, matched by AI
          </span>
        </div>
      </header>

      <main id="main-content">
        <Hero />

        <ProductPreview />

        <section
          id="value-compare"
          className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-28"
          aria-labelledby="value-heading"
        >
          <div className="max-w-[560px]">
            <h2 id="value-heading" className="text-3xl font-extrabold tracking-[-0.02em] text-white lg:text-4xl">
              Give each listing room to make its case.
            </h2>
            <p className="mt-4 text-base leading-[1.6] text-zinc-400 lg:text-[18px]">
              Drag the divider between {LISTING_A.name} and {LISTING_B.name}. Whichever side you
              widen unlocks more of its own spec rows, condition breakdown, and verification
              history — and the verdict below recomputes from whatever is actually visible, not
              from the full picture you have not earned yet.
            </p>
          </div>

          <div className="mt-8">
            <ValueCompare divider={divider} onDividerChange={setDivider} result={result} />
          </div>
        </section>

        <SocialProof />

        <ClosingCTA result={result} />
      </main>
    </div>
  );
}

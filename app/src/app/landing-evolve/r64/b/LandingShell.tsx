"use client";

import { useState } from "react";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { ValueSplit } from "./ValueSplit";
import { SocialProof } from "./SocialProof";
import { ClosingCTA } from "./ClosingCTA";
import { getConditionMatch } from "./conditionMatch";

const INITIAL_T = 50;

/**
 * The only piece of state this page needs: the drag divider's position,
 * lifted here so both the Hero (where it's set) and the ClosingCTA (where
 * the result is summarized) read the exact same derived `match` object —
 * computed once, by the single pure function in conditionMatch.ts.
 */
export default function LandingShell() {
  const [t, setT] = useState(INITIAL_T);
  const match = getConditionMatch(t);

  return (
    <>
      <a
        href="#condition-compare"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-50 focus-visible:rounded-md focus-visible:bg-[#6E56CF] focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-semibold focus-visible:text-white focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#B6A6F0]"
      >
        Skip to the condition compare divider
      </a>
      <main>
        <Hero t={t} onChange={setT} match={match} />
        <ProductPreview />
        <ValueSplit />
        <SocialProof />
        <ClosingCTA match={match} />
      </main>
    </>
  );
}

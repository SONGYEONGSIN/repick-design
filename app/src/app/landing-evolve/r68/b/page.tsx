"use client";

import { useMemo, useState } from "react";
import { Hero } from "./_components/Hero";
import { ProductPreview } from "./_components/ProductPreview";
import { ValueSection } from "./_components/ValueSection";
import { SocialProof } from "./_components/SocialProof";
import { ClosingCta } from "./_components/ClosingCta";
import { DEFAULT_WEIGHT, LISTING_COUNT, enrichListings, rollup as computeRollup } from "./data";

/**
 * repick — "Two Signatures". One continuous trust dial (0 = only the seller's own description,
 * 100 = only repick's inspection) is the entire interactive state this route owns. Everything else
 * — each listing's blended score and grade, the ranked table's order, the balance beam's tilt, the
 * rollup counts, and the closing heading's numbers — is a pure derivation of that single number,
 * computed once here with `useMemo` and threaded down as props. No section recomputes the blend
 * itself; they all read the same `enriched` array and the same `rollup`, so they can never disagree
 * with each other about what the dial currently means.
 */
export default function Page() {
  const [weight, setWeight] = useState<number>(DEFAULT_WEIGHT);

  const enriched = useMemo(() => enrichListings(weight), [weight]);
  const rollup = useMemo(() => computeRollup(enriched), [enriched]);

  return (
    <main id="top" className="bg-[#0B0B0F]">
      <Hero enriched={enriched} rollup={rollup} count={LISTING_COUNT} />
      <ProductPreview enriched={enriched} />
      <ValueSection weight={weight} onWeightChange={setWeight} enriched={enriched} rollup={rollup} count={LISTING_COUNT} />
      <SocialProof />
      <ClosingCta weight={weight} rollup={rollup} count={LISTING_COUNT} />
      <footer className="bg-[#0B0B0F] px-4 py-8 text-center sm:px-6">
        <p className="text-[12px] font-normal text-[#A1A1AA]">
          repick shows one small, fixed pool of listings here so the trust dial has something real to move.
        </p>
      </footer>
    </main>
  );
}

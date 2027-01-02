"use client";

import { useCallback, useMemo, useState } from "react";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { ValueSection } from "./ValueSection";
import { SocialProof } from "./SocialProof";
import { ClosingCTA } from "./ClosingCTA";
import { buildComparison, listings } from "./data";

export function Client() {
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);

  const togglePin = useCallback((id: string) => {
    setPinnedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((pinnedId) => pinnedId !== id);
      }
      if (prev.length < 2) {
        return [...prev, id];
      }
      // Exactly 2 pinned already: deterministic eviction of the oldest
      // insertion (index 0), never random / time-based.
      return [prev[1], id];
    });
  }, []);

  // Single source of truth: every section below reads this same computed
  // object, so the pinned-comparison winner survives, live and unmutated,
  // all the way to the closing CTA.
  const comparison = useMemo(() => buildComparison(pinnedIds), [pinnedIds]);

  return (
    <>
      <Header />
      <main>
        <Hero
          listings={listings}
          pinnedIds={pinnedIds}
          comparison={comparison}
          onTogglePin={togglePin}
        />
        <ProductPreview
          listings={listings}
          pinnedIds={pinnedIds}
          onTogglePin={togglePin}
        />
        <ValueSection comparison={comparison} />
        <SocialProof />
        <ClosingCTA comparison={comparison} />
      </main>
    </>
  );
}

"use client";

import { useCallback, useMemo, useState } from "react";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { ValueSplit } from "./ValueSplit";
import { SocialProof } from "./SocialProof";
import { ClosingCTA } from "./ClosingCTA";
import { LiveRecapBar } from "./LiveRecapBar";
import { MAX_TAGS_PER_GROUP, DEFAULT_SELECTED_A, DEFAULT_SELECTED_B, computeVenn } from "./data";
import { SKIP_LINK } from "./ui";

/**
 * Top-level client shell. Holds the two chip selections as the single source of truth for the
 * whole page — the hero's device, the value section's three live counts, and the closing CTA's
 * referenced number are all derived from this one `computeVenn(selectedA, selectedB)` call, so
 * there is exactly one place where "the live state" lives.
 */
export default function LandingClient() {
  const [selectedA, setSelectedA] = useState<string[]>(DEFAULT_SELECTED_A);
  const [selectedB, setSelectedB] = useState<string[]>(DEFAULT_SELECTED_B);

  const venn = useMemo(() => computeVenn(selectedA, selectedB), [selectedA, selectedB]);

  const toggle = useCallback((group: "a" | "b", tagId: string) => {
    const setFn = group === "a" ? setSelectedA : setSelectedB;
    setFn((prev) => {
      if (prev.includes(tagId)) return prev.filter((id) => id !== tagId);
      if (prev.length >= MAX_TAGS_PER_GROUP) return prev;
      return [...prev, tagId];
    });
  }, []);

  const onToggleA = useCallback((tagId: string) => toggle("a", tagId), [toggle]);
  const onToggleB = useCallback((tagId: string) => toggle("b", tagId), [toggle]);

  const overlapPreview = venn.overlap[0] ?? null;

  return (
    <div className="min-h-screen bg-white">
      <a href="#main" className={SKIP_LINK}>
        Skip to content
      </a>
      <main id="main">
        <div id="top" />
        <Hero selectedA={selectedA} selectedB={selectedB} onToggleA={onToggleA} onToggleB={onToggleB} venn={venn} />
        <ProductPreview />
        <ValueSplit venn={venn} />
        <SocialProof />
        <ClosingCTA overlapCount={venn.overlap.length} previewListing={overlapPreview} />
      </main>
      <LiveRecapBar overlapCount={venn.overlap.length} />
    </div>
  );
}

"use client";

// Holds the one piece of state this whole page cares about -- the current priority order -- in
// a single `useState` call, and hands the handful of props each section actually needs down to
// it directly. Nothing here is duplicated: the hero, the full catalog and the closing summary
// all call the same `rankListings` with the same `order` on every render, so there is exactly
// one place a reorder could fail to reach, and none of the sections below hold a stale copy.

import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { ValueSplit } from "./ValueSplit";
import { SocialProof } from "./SocialProof";
import { ClosingCta } from "./ClosingCta";
import { LISTINGS } from "./data";
import { rankListings, type CriterionKey } from "./scoring";

const INITIAL_ORDER: CriterionKey[] = ["price", "condition", "trust", "shipping"];

export default function LandingClient() {
  const [order, setOrder] = useState<CriterionKey[]>(INITIAL_ORDER);

  const ranked = rankListings(LISTINGS, order);
  const top = ranked[0];
  const topLabel = `${top.listing.name} (${Math.round(top.score)})`;

  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-[#0B0B0F] text-white">
        <Hero order={order} onReorder={setOrder} ranked={ranked} topLabel={topLabel} />
        <ProductPreview ranked={ranked} />
        <ValueSplit />
        <SocialProof />
        <ClosingCta order={order} top={top} />
      </main>
    </MotionConfig>
  );
}

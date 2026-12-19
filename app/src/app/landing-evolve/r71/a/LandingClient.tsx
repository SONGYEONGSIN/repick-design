"use client";

import { useState } from "react";
import Hero from "./Hero";
import ProductShowcase from "./ProductShowcase";
import ValueSplit from "./ValueSplit";
import SocialProof from "./SocialProof";
import ClosingCta from "./ClosingCta";

/**
 * Two pieces of state live here because two different sections need to read
 * them: the hero's drag position and the Value section's inspection toggle
 * both reappear in the closing section's summary line, so neither can live
 * only inside the component that first produces it.
 */
export default function LandingClient() {
  const [heroDepth, setHeroDepth] = useState(50);
  const [inspectionIncluded, setInspectionIncluded] = useState(true);

  return (
    <>
      <Hero depth={heroDepth} onDepthChange={setHeroDepth} />
      <ProductShowcase />
      <ValueSplit inspectionIncluded={inspectionIncluded} onToggle={setInspectionIncluded} />
      <SocialProof />
      <ClosingCta heroDepth={heroDepth} inspectionIncluded={inspectionIncluded} />
    </>
  );
}

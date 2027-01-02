"use client";

import { useMemo, useState } from "react";
import { Hero } from "./hero";
import { ProductPreview } from "./product-preview";
import { ValueSection } from "./value-section";
import { SocialProof } from "./social-proof";
import { ClosingCta } from "./closing-cta";
import { computeTimeline } from "./lib/timeline";

const DEFAULT_URGENCY = 35; // "Priority" tier at rest — the proof is visible before any interaction
const DEFAULT_INSURED = false;

export function LandingClient() {
  const [urgency, setUrgency] = useState(DEFAULT_URGENCY);
  const [insured, setInsured] = useState(DEFAULT_INSURED);

  const timeline = useMemo(() => computeTimeline(urgency, insured), [urgency, insured]);

  return (
    <main className="min-h-screen bg-[#0b0b0f] text-zinc-50">
      <Hero
        urgency={urgency}
        insured={insured}
        onUrgencyChange={setUrgency}
        onInsuredChange={setInsured}
        timeline={timeline}
      />
      <ProductPreview />
      <ValueSection urgency={urgency} insured={insured} timeline={timeline} />
      <SocialProof />
      <ClosingCta timeline={timeline} />
    </main>
  );
}

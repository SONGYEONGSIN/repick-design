"use client";

import { useMemo, useState } from "react";
import Hero from "./hero";
import ProductPreview from "./product-preview";
import DealbreakerPanel from "./dealbreaker-panel";
import SocialProof from "./social-proof";
import ClosingCta from "./closing-cta";
import { LISTINGS, evaluatePool } from "./data";

export default function LandingClient() {
  const [activeIds, setActiveIds] = useState<string[]>([]);

  const toggleRule = (id: string) => {
    setActiveIds((current) =>
      current.includes(id) ? current.filter((v) => v !== id) : [...current, id]
    );
  };

  const poolResult = useMemo(() => evaluatePool(LISTINGS, activeIds), [activeIds]);

  return (
    <main className="bg-white">
      <Hero />
      <ProductPreview />
      <DealbreakerPanel
        activeIds={activeIds}
        onToggle={toggleRule}
        poolResult={poolResult}
        totalCount={LISTINGS.length}
      />
      <SocialProof />
      <ClosingCta poolResult={poolResult} totalCount={LISTINGS.length} />
    </main>
  );
}

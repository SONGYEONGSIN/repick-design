"use client";

import { useMemo, useState } from "react";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { ValueSection } from "./ValueSection";
import { SocialProof } from "./SocialProof";
import { ClosingCTA } from "./ClosingCTA";
import { computeLedger } from "./data";

const SKIP_LINK =
  "sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-50 focus-visible:rounded-full focus-visible:bg-[#A3E635] focus-visible:px-4 focus-visible:py-2 focus-visible:text-[13px] focus-visible:font-semibold focus-visible:text-[#0B0B0F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export default function LandingClient() {
  const [tradeInCount, setTradeInCount] = useState(1);
  const [buyCount, setBuyCount] = useState(1);

  // Computed once, passed down as props -- Hero, ValueSection and ClosingCTA all read this
  // same object and never recompute it from the counts themselves.
  const ledger = useMemo(() => computeLedger(tradeInCount, buyCount), [tradeInCount, buyCount]);

  return (
    <div className="bg-[#0B0B0F] font-sans text-white">
      <a href="#main-content" className={SKIP_LINK}>
        Skip to main content
      </a>
      <main id="main-content">
        <Hero
          tradeInCount={tradeInCount}
          buyCount={buyCount}
          onTradeInChange={setTradeInCount}
          onBuyChange={setBuyCount}
          ledger={ledger}
        />
        <ProductPreview />
        <ValueSection ledger={ledger} />
        <SocialProof />
        <ClosingCTA ledger={ledger} />
      </main>
    </div>
  );
}

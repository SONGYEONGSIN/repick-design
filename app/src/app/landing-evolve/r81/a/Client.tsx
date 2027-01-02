"use client";

import { useState } from "react";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { ValueSection } from "./ValueSection";
import { SocialProof } from "./SocialProof";
import { ClosingCTA } from "./ClosingCTA";
import type { PairId } from "./data";
import { FOCUS_RING_ON_ACCENT, ACCENT_FILL, ON_ACCENT_TEXT } from "./tokens";

const SKIP_LINK =
  "sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-50 focus-visible:rounded-full focus-visible:px-4 focus-visible:py-2 focus-visible:text-[13px] focus-visible:font-semibold";

export function Client() {
  // Single source of truth for the whole page's comparison mechanism: which two columns
  // (seller claim / AI-verified / market average) are being diffed right now. The hero's compact
  // control, the value section's full ledger, and the closing CTA's quoted sentence all read this
  // same state — nothing downstream is a frozen copy.
  const [pair, setPair] = useState<PairId>("integrity");

  return (
    <div className="min-h-dvh bg-[#FAF8F4] text-[#15140F]">
      <a
        href="#main-content"
        className={`${SKIP_LINK} ${ACCENT_FILL} ${ON_ACCENT_TEXT} ${FOCUS_RING_ON_ACCENT}`}
      >
        Skip to main content
      </a>
      <Header />
      <main id="main-content">
        <Hero pair={pair} onChange={setPair} />
        <ProductPreview />
        <ValueSection pair={pair} onChange={setPair} />
        <SocialProof />
        <ClosingCTA pair={pair} />
      </main>
    </div>
  );
}

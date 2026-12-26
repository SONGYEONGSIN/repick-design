"use client";

import { useState } from "react";
import { DEFAULT_LISTING_ID } from "./data";
import Hero from "./hero";
import ProductPreview from "./product-preview";
import TrustLedger from "./trust-ledger";
import SocialProof from "./social-proof";
import ClosingCTA from "./closing-cta";
import { SiteFooter, SiteHeader } from "./site-chrome";

/** Which listing is selected. The graph and the ledger table both write here; the hero's detail
 * panel and the closing section both read from here — one value, two doors in. */
export default function LandingClient() {
  const [selectedId, setSelectedId] = useState(DEFAULT_LISTING_ID);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#4338CA] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]"
      >
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main-content" className="bg-white">
        <Hero selectedId={selectedId} onSelect={setSelectedId} />
        <ProductPreview />
        <TrustLedger selectedId={selectedId} onSelect={setSelectedId} />
        <SocialProof />
        <ClosingCTA selectedId={selectedId} />
      </main>
      <SiteFooter />
    </>
  );
}

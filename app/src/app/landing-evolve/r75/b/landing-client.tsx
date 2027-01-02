"use client";

import { useState } from "react";
import { DEFAULT_REGION_ID } from "./data";
import Hero from "./hero";
import ProductPreview from "./product-preview";
import RegionTable from "./region-table";
import SocialProof from "./social-proof";
import ClosingCTA from "./closing-cta";
import { SiteFooter, SiteHeader } from "./site-chrome";

/** Which region is selected. The map and the table both write here; the hero panel and the
 * closing section both read from here — one value, several doors in. */
export default function LandingClient() {
  const [selectedId, setSelectedId] = useState(DEFAULT_REGION_ID);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-rose-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
      >
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main-content" className="bg-white">
        <Hero selectedId={selectedId} onSelect={setSelectedId} />
        <ProductPreview />
        <RegionTable selectedId={selectedId} onSelect={setSelectedId} />
        <SocialProof />
        <ClosingCTA selectedId={selectedId} />
      </main>
      <SiteFooter />
    </>
  );
}

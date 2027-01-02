"use client";

import { useState } from "react";
import { DECAY_TIERS } from "./data";
import Hero from "./hero";
import ProductPreview from "./product-preview";
import ValueDecay from "./value-decay";
import SocialProof from "./social-proof";
import ClosingCTA from "./closing-cta";

/**
 * The only state this route needs: which of the five decay tiers is selected. It lives here,
 * one level above every section that reads or writes it, so the closing summary can never drift
 * from what the decay control actually says — there is only ever one tier object in play.
 */
export default function LandingClient() {
  const [tierIndex, setTierIndex] = useState(0);
  const tier = DECAY_TIERS[tierIndex];

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-amber-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
      >
        Skip to main content
      </a>
      <main id="main-content" className="bg-[#0B0B0F]">
        <Hero />
        <ProductPreview />
        <ValueDecay tierIndex={tierIndex} tier={tier} onChange={setTierIndex} />
        <SocialProof />
        <ClosingCTA tier={tier} />
      </main>
    </>
  );
}

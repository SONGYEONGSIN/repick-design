"use client";

import { useMemo, useState } from "react";
import { MotionConfig } from "framer-motion";
import { Hero } from "./hero";
import { ProductGrid } from "./product-grid";
import { ValueSplit } from "./value-split";
import { SocialProof } from "./social-proof";
import { ClosingCta } from "./closing-cta";
import { DEFAULT_HUB_ID, PRODUCTS, findHub, hubTotals } from "./data";
import { FOCUS_RING, MUTED_TEXT, PROSE_WIDTH_FOOTER } from "./tokens";

export function LandingClient() {
  // Rendered server-side and on a fully static first paint with this exact default, so the page
  // never has an empty or unselected state to fall back to — Millhaven's numbers are what shows
  // with no JS and with `prefers-reduced-motion` both.
  const [selectedHubId, setSelectedHubId] = useState(DEFAULT_HUB_ID);
  const selectedHub = useMemo(() => findHub(selectedHubId), [selectedHubId]);

  // Computed once here and passed down, so the hero's proof card, the value pillars and the
  // closing line all read the exact same totals for whichever hub is active.
  const totals = useMemo(() => hubTotals(selectedHub, PRODUCTS), [selectedHub]);

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main"
        className={`sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[#111827] focus:px-4 focus:py-2 focus:text-sm focus:font-extrabold focus:text-white ${FOCUS_RING}`}
      >
        Skip to content
      </a>

      <div className="min-h-[100dvh] bg-white">
        <main id="main">
          <Hero selectedHub={selectedHub} onSelectHub={setSelectedHubId} />
          <ProductGrid selectedHub={selectedHub} />
          <ValueSplit totals={totals} />
          <SocialProof />
          <ClosingCta totals={totals} />
        </main>

        <footer className="border-t border-zinc-200">
          <p className={`mx-auto max-w-6xl px-4 py-8 text-xs font-normal ${MUTED_TEXT} ${PROSE_WIDTH_FOOTER} sm:px-8 lg:px-14`}>
            © 2026 repick. Hub inventory and discounts shown here are illustrative examples, not
            live listings.
          </p>
        </footer>

        <p aria-live="polite" className="sr-only">
          {`Showing ${selectedHub.name}: ${totals.totalStock} verified units in stock, ${totals.avgDiscountPct} percent average local pickup discount, ${selectedHub.distanceMiles} miles away.`}
        </p>
      </div>
    </MotionConfig>
  );
}

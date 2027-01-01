"use client";

import { useCallback, useMemo, useState } from "react";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { CoverageRadar } from "./CoverageRadar";
import { SocialProof } from "./SocialProof";
import { ClosingCta } from "./ClosingCta";
import { RADIUS_STEPS, buildRadarAggregate } from "./data";
import { ACCENT, BG, BORDER, FG, FOCUS_RING, MUTED, ON_ACCENT_TEXT, PROSE_FOOTER } from "./tokens";

export function Client() {
  // The one piece of state the whole page reads after the hero: which radius step the visitor
  // has chosen on the Coverage Radar. Everything downstream -- the map's circle, the 3-way stat
  // split, the closest-match line, and the Closing CTA sentence -- is derived from this index
  // live, via buildRadarAggregate, rather than tracked as a separate number anywhere.
  const [radiusIndex, setRadiusIndex] = useState(2);
  const radiusKm = RADIUS_STEPS[radiusIndex];

  const handleRadiusIndexChange = useCallback((index: number) => {
    setRadiusIndex(Math.min(Math.max(index, 0), RADIUS_STEPS.length - 1));
  }, []);

  const aggregate = useMemo(() => buildRadarAggregate(radiusKm), [radiusKm]);

  return (
    <div id="top" className="min-h-screen" style={{ backgroundColor: BG, color: FG }}>
      <a
        href="#main-content"
        className={`sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-4 focus-visible:left-4 focus-visible:z-50 focus-visible:rounded-full focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-semibold ${FOCUS_RING}`}
        style={{ backgroundColor: ACCENT, color: ON_ACCENT_TEXT }}
      >
        Skip to main content
      </a>

      <Header />
      <main id="main-content">
        <Hero
          radiusKm={radiusKm}
          radiusIndex={radiusIndex}
          onRadiusIndexChange={handleRadiusIndexChange}
          aggregate={aggregate}
        />
        <ProductPreview />
        <CoverageRadar
          radiusKm={radiusKm}
          radiusIndex={radiusIndex}
          onRadiusIndexChange={handleRadiusIndexChange}
          aggregate={aggregate}
        />
        <SocialProof />
        <ClosingCta aggregate={aggregate} />
      </main>

      <footer className="px-6 py-10 sm:px-10 lg:px-16" style={{ borderTop: `1px solid ${BORDER}` }}>
        <p className={`${PROSE_FOOTER} text-xs font-normal leading-[1.6]`} style={{ color: MUTED }}>
          Coverage radar distances and seller counts are fixed example data for this preview —
          your real radius, once you search, reads from your actual saved location.
        </p>
      </footer>
    </div>
  );
}

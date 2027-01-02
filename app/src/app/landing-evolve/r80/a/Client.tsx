"use client";

import { useCallback, useMemo, useState } from "react";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { ValueSection } from "./ValueSection";
import { SocialProof } from "./SocialProof";
import { ClosingCTA } from "./ClosingCTA";
import {
  DEFAULT_POSITION,
  SNAP_ZONES,
  estimateFromPad,
  type ZoneId,
} from "./data";

const SKIP_LINK =
  "sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-50 focus-visible:rounded-full focus-visible:bg-[#A3E635] focus-visible:px-4 focus-visible:py-2 focus-visible:text-[13px] focus-visible:font-semibold focus-visible:text-[#0B0B0F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

const ZONE_MATCH_EPSILON = 0.001;

function matchedZone(x: number, y: number): ZoneId | null {
  for (const zone of SNAP_ZONES) {
    if (
      Math.abs(zone.x - x) < ZONE_MATCH_EPSILON &&
      Math.abs(zone.y - y) < ZONE_MATCH_EPSILON
    ) {
      return zone.id;
    }
  }
  return null;
}

export function Client() {
  const [position, setPosition] = useState(DEFAULT_POSITION);

  // Live, uncommitted position while actively dragging / using arrow keys —
  // the panel recomputes on every one of these, not just on release.
  const handleMove = useCallback((x: number, y: number) => {
    setPosition({ x, y });
  }, []);

  // Drag released (or a preset button / Enter-to-snap pressed): same
  // setter, optionally pre-snapped by the caller.
  const handleSettle = useCallback((x: number, y: number) => {
    setPosition({ x, y });
  }, []);

  // Single source of truth: every section below reads this same derived
  // object, so the live estimate survives, unmutated, all the way from the
  // drag-pad in the Hero to the closing CTA's echo sentence.
  const estimate = useMemo(
    () => estimateFromPad(position.x, position.y),
    [position.x, position.y]
  );
  const activeZone = useMemo(
    () => matchedZone(position.x, position.y),
    [position.x, position.y]
  );

  return (
    <div className="min-h-dvh bg-[#0B0B0F] text-white">
      <a href="#main-content" className={SKIP_LINK}>
        Skip to main content
      </a>
      <Header />
      <main id="main-content">
        <Hero
          x={position.x}
          y={position.y}
          estimate={estimate}
          activeZone={activeZone}
          onMove={handleMove}
          onSettle={handleSettle}
        />
        <ProductPreview estimate={estimate} />
        <ValueSection estimate={estimate} />
        <SocialProof />
        <ClosingCTA estimate={estimate} />
      </main>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { MotionConfig } from "framer-motion";
import { ClosingCTA } from "./ClosingCTA";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { SocialProof } from "./SocialProof";
import { ValueSection } from "./ValueSection";
import { COLOR } from "./theme";
import { DEFAULT_TOGGLES, deriveHeatmap, type ToggleId, type ToggleState } from "./data";

const DEFAULT_SELECTED_DAY = 17;

export default function LandingShell() {
  const [toggles, setToggles] = useState<ToggleState>(DEFAULT_TOGGLES);
  const [selectedDay, setSelectedDay] = useState<number>(DEFAULT_SELECTED_DAY);

  // The ONE call site for the shared derivation. The hero's stat line, every cell's colour, the
  // day-detail readout, and the closing CTA's figures all flow down from here as props — nothing
  // downstream recomputes a pass/fail or a percentage a different way.
  const derived = useMemo(() => deriveHeatmap(toggles), [toggles]);

  function handleToggle(id: ToggleId) {
    setToggles((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <MotionConfig reducedMotion="user">
      <div style={{ backgroundColor: COLOR.bg, color: COLOR.fg }} className="min-h-screen">
        <a
          href="#criteria"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:outline focus:outline-2 focus:outline-offset-2"
          style={{ backgroundColor: COLOR.accent, color: COLOR.ink, outlineColor: COLOR.accentBright }}
        >
          Skip to your criteria
        </a>

        <main>
          <Hero
            toggles={toggles}
            derived={derived}
            selectedDay={selectedDay}
            onToggle={handleToggle}
            onSelectDay={setSelectedDay}
          />
          <ProductPreview />
          <ValueSection />
          <SocialProof />
          <ClosingCTA derived={derived} />
        </main>
      </div>
    </MotionConfig>
  );
}

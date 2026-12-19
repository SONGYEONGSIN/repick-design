"use client";

import { useCallback, useMemo, useState } from "react";
import { MotionConfig } from "framer-motion";
import { ClosingCTA } from "./ClosingCTA";
import { Hero } from "./Hero";
import { ProductPreview } from "./ProductPreview";
import { SocialProof } from "./SocialProof";
import { ValueSection } from "./ValueSection";
import { COLOR } from "./theme";
import {
  DEFAULT_TOLERANCE,
  DEFAULT_TURNAROUND,
  deriveFlow,
  type Preset,
  type ToleranceId,
  type TurnaroundId,
} from "./data";

export default function LandingShell() {
  const [tolerance, setTolerance] = useState<ToleranceId[]>(DEFAULT_TOLERANCE);
  const [turnaround, setTurnaround] = useState<TurnaroundId[]>(DEFAULT_TURNAROUND);

  // The ONE call site for the shared derivation. `flow` flows down as a prop
  // to Hero and ClosingCTA — nothing downstream recomputes a count a
  // different way.
  const flow = useMemo(() => deriveFlow(tolerance, turnaround), [tolerance, turnaround]);

  const toggleTolerance = useCallback((id: ToleranceId) => {
    setTolerance((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const toggleTurnaround = useCallback((id: TurnaroundId) => {
    setTurnaround((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const applyPreset = useCallback((preset: Preset) => {
    setTolerance(preset.tolerance);
    setTurnaround(preset.turnaround);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div style={{ backgroundColor: COLOR.bg, color: COLOR.ink }} className="min-h-screen">
        <a
          href="#eligibility-flow"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:outline focus:outline-2 focus:outline-offset-2"
          style={{ backgroundColor: COLOR.accentStrong, color: "#FFFFFF", outlineColor: COLOR.accentStrong }}
        >
          Skip to the eligibility flow
        </a>

        <main>
          <Hero
            tolerance={tolerance}
            turnaround={turnaround}
            flow={flow}
            onToggleTolerance={toggleTolerance}
            onToggleTurnaround={toggleTurnaround}
            onApplyPreset={applyPreset}
          />
          <ProductPreview />
          <ValueSection />
          <SocialProof />
          <ClosingCTA flow={flow} />
        </main>
      </div>
    </MotionConfig>
  );
}

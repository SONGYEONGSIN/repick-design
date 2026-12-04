"use client";

import { useMemo, useState } from "react";
import { MotionConfig } from "framer-motion";
import { ClosingCTA } from "./ClosingCTA";
import { Hero } from "./Hero";
import { Methodology } from "./Methodology";
import { Rankings } from "./Rankings";
import { COLOR } from "./theme";
import { DEFAULT_ORDER, deriveRanking, type FactorKey } from "./data";

export default function LandingShell() {
  const [order, setOrder] = useState<FactorKey[]>(DEFAULT_ORDER);

  // The ONE call site for the shared derivation. `weights`, `ranked`, and `winner` all flow down
  // from here as props — nothing downstream recomputes a number a different way.
  const derived = useMemo(() => deriveRanking(order), [order]);

  return (
    <MotionConfig reducedMotion="user">
      <div style={{ backgroundColor: COLOR.bg, color: COLOR.ink }} className="min-h-screen">
        <a
          href="#priority-stack"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:outline focus:outline-2 focus:outline-offset-2"
          style={{ backgroundColor: COLOR.accentStrong, color: "#FFFFFF", outlineColor: COLOR.accentStrong }}
        >
          Skip to the priority stack
        </a>

        <main>
          <Hero order={order} weights={derived.weights} winner={derived.winner} onReorder={setOrder} />
          <Methodology />
          <Rankings ranked={derived.ranked} />
          <ClosingCTA winner={derived.winner} />
        </main>
      </div>
    </MotionConfig>
  );
}

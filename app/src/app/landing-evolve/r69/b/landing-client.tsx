"use client";

import { useMemo, useState } from "react";
import { MotionConfig } from "framer-motion";
import { Hero } from "./hero";
import { ValueSplit } from "./value-split";
import { VerificationFeed } from "./verification-feed";
import { ClosingCTA } from "./closing-cta";
import { computeTotals } from "./data";
import { FOCUS_RING, MUTED_TEXT, PROSE_WIDTH_FOOTER } from "./tokens";

export function LandingClient() {
  const [isResale, setIsResale] = useState(false);

  // Lifted ONCE here and threaded as props to both ValueSplit and ClosingCTA — neither section
  // recomputes the totals independently.
  const totals = useMemo(() => computeTotals(isResale), [isResale]);

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main"
        className={`sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[#0E1412] focus:px-4 focus:py-2 focus:text-sm focus:font-extrabold focus:text-white ${FOCUS_RING}`}
      >
        Skip to content
      </a>

      <div id="top" className="min-h-[100dvh] bg-white">
        <main id="main">
          <Hero isResale={isResale} onToggle={setIsResale} />
          <ValueSplit isResale={isResale} totals={totals} />
          <VerificationFeed />
          <ClosingCTA isResale={isResale} totals={totals} />
        </main>

        <footer className="border-t border-zinc-200">
          <p className={`mx-auto max-w-6xl px-4 py-8 text-xs font-normal ${MUTED_TEXT} ${PROSE_WIDTH_FOOTER} sm:px-8 lg:px-14`}>
            © 2026 repick. Condition grades are assigned by repick&apos;s inspection team at intake
            and re-verified at sale.
          </p>
        </footer>

        <p aria-live="polite" className="sr-only">
          {isResale
            ? `Now showing verified resale pricing. Total ${totals.totalResale} dollars, saving ${totals.totalSaved} dollars against retail.`
            : `Now showing new retail pricing. Total ${totals.totalNew} dollars.`}
        </p>
      </div>
    </MotionConfig>
  );
}

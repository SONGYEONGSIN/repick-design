"use client";

import { useCallback, useMemo, useState } from "react";
import { MotionConfig } from "framer-motion";
import { Hero } from "./hero";
import { ValueSplit } from "./value-split";
import { SocialProof } from "./social-proof";
import { ClosingCta } from "./closing-cta";
import { LISTINGS, computeTrayTotals, type Decision } from "./data";
import { FOCUS_RING, MUTED_TEXT, PROSE_WIDTH_FOOTER } from "./tokens";

// This component is the one place that owns the deck's state — the cursor into the fixed
// `LISTINGS` array and the running list of ids someone's kept. Every number on the page that
// claims to be "live" (the hero's tray, the value section's third pillar, the closing headline)
// is a reader of this one state, passed down, never a second copy that could fall out of step.
export function LandingClient() {
  const [cursor, setCursor] = useState(0);
  const [keptIds, setKeptIds] = useState<string[]>([]);

  // Reads `cursor` straight from the closure rather than through a setCursor updater function,
  // on purpose: a setState updater can run twice under StrictMode's dev-only double-invoke check,
  // and the second setKeptIds call used to live inside exactly that kind of updater, which would
  // have quietly double-counted a kept card in development. Keeping the kept-id write as a plain
  // conditional call in the handler body means it only ever fires once per actual decision.
  const handleDecide = useCallback(
    (decision: Decision) => {
      if (cursor >= LISTINGS.length) return;
      if (decision === "kept") {
        const id = LISTINGS[cursor].id;
        setKeptIds((ids) => [...ids, id]);
      }
      setCursor((current) => current + 1);
    },
    [cursor],
  );

  const handleReset = useCallback(() => {
    setCursor(0);
    setKeptIds([]);
  }, []);

  const totals = useMemo(() => computeTrayTotals(keptIds), [keptIds]);
  const keptListings = useMemo(() => LISTINGS.filter((l) => keptIds.includes(l.id)), [keptIds]);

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
          <Hero cursor={cursor} totals={totals} keptListings={keptListings} onDecide={handleDecide} onReset={handleReset} />
          <ValueSplit totals={totals} />
          <SocialProof />
          <ClosingCta totals={totals} keptListings={keptListings} deckSize={LISTINGS.length} />
        </main>

        <footer className="border-t border-zinc-200">
          <p className={`mx-auto max-w-6xl px-4 py-8 text-xs font-normal ${MUTED_TEXT} ${PROSE_WIDTH_FOOTER} sm:px-8 lg:px-14`}>
            © 2026 repick. The deck and shortlist on this page are a demo with fixed listings, not
            live inventory.
          </p>
        </footer>
      </div>
    </MotionConfig>
  );
}

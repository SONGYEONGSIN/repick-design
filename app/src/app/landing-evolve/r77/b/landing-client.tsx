"use client";

import { useCallback, useMemo, useState } from "react";
import { MotionConfig } from "framer-motion";
import { Header } from "./header";
import { Hero } from "./hero";
import { Showcase } from "./showcase";
import { ValueProps } from "./value-props";
import { SocialProof } from "./social-proof";
import { Closing } from "./closing";
import { LISTINGS, computeTasteProfile, type Decision } from "./data";
import { FOCUS_RING, INK, MUTED_ON_WHITE, PROSE_FOOTER } from "./tokens";

// This component owns the deck's entire state — the cursor into the fixed `LISTINGS` array and
// the running list of accepted ids. Every number on the page that claims to be "live" (the hero's
// taste-profile panel, the showcase's default filter, the value section's third pillar, the
// closing headline and its email-capture copy) is a reader of the single `profile` object derived
// here, never a second copy that could quietly drift out of step with what was actually swiped.
export function LandingClient() {
  const [cursor, setCursor] = useState(0);
  const [likedIds, setLikedIds] = useState<string[]>([]);

  // Reads `cursor` from the closure rather than through a setState updater, on purpose: a
  // setState updater can run twice under StrictMode's dev-only double-invoke check, and placing
  // the setLikedIds write inside exactly that kind of updater would have double-counted an
  // accepted card in development. This conditional, single call in the handler body fires once
  // per actual decision, full stop.
  const handleDecide = useCallback(
    (decision: Decision) => {
      if (cursor >= LISTINGS.length) return;
      if (decision === "accepted") {
        const id = LISTINGS[cursor].id;
        setLikedIds((ids) => [...ids, id]);
      }
      setCursor((current) => current + 1);
    },
    [cursor],
  );

  const handleReset = useCallback(() => {
    setCursor(0);
    setLikedIds([]);
  }, []);

  const profile = useMemo(() => computeTasteProfile(cursor, likedIds), [cursor, likedIds]);
  const acceptedListings = useMemo(() => LISTINGS.filter((l) => likedIds.includes(l.id)), [likedIds]);

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main"
        style={{ backgroundColor: INK }}
        className={`sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:px-4 focus:py-2 focus:text-sm focus:font-extrabold focus:text-white ${FOCUS_RING}`}
      >
        Skip to content
      </a>

      <div className="min-h-[100dvh] bg-white">
        <Header />

        <main id="main">
          <Hero cursor={cursor} profile={profile} acceptedListings={acceptedListings} onDecide={handleDecide} onReset={handleReset} />
          <Showcase profile={profile} />
          <ValueProps profile={profile} />
          <SocialProof />
          <Closing profile={profile} acceptedListings={acceptedListings} deckSize={LISTINGS.length} />
        </main>

        <footer className="border-t border-zinc-200">
          <p className={`mx-auto max-w-6xl px-4 py-8 text-[12px] font-normal ${MUTED_ON_WHITE} ${PROSE_FOOTER} sm:px-8 lg:px-14`}>
            &copy; 2026 repick. The deck and taste profile on this page are a demo with fixed
            listings, not live inventory.
          </p>
        </footer>
      </div>
    </MotionConfig>
  );
}

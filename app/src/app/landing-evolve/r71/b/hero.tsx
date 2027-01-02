"use client";

import { useEffect, useId, useRef, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { SwipeCard } from "./swipe-card";
import { Tray } from "./tray";
import { LISTINGS, type Decision, type TrayTotals, type Listing } from "./data";
import { ACCENT, CAPTION, EYEBROW, FOCUS_RING, INK, ON_ACCENT_FILL_TEXT, ACCENT_FILL, PROSE_WIDTH_HERO } from "./tokens";

interface HeroProps {
  cursor: number;
  totals: TrayTotals;
  keptListings: Listing[];
  onDecide: (decision: Decision) => void;
  onReset: () => void;
}

// The swipe deck AND the running tray are both written directly into this component's own
// return — there is no sibling section underneath carrying either one. The current card's photo,
// grade, match%, verification and discount all render here, and so does the tray that totals up
// whatever's been kept so far, which is what the brief means by "proof inside the Hero's own JSX
// tree," not just visible in the same viewport.
export function Hero({ cursor, totals, keptListings, onDecide, onReset }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const deckRef = useRef<HTMLDivElement>(null);
  const reviewAgainRef = useRef<HTMLButtonElement>(null);
  const instructionsId = useId();
  const deckComplete = cursor >= LISTINGS.length;
  const currentListing = deckComplete ? null : LISTINGS[cursor];

  // The Keep/Pass buttons below unmount the moment the deck finishes, since there's no card left
  // to decide on. If whichever one the visitor last pressed had focus, losing that element would
  // otherwise drop focus onto the page body with nothing visibly focused — exactly the
  // "focus visibility after the swipe transition" failure the brief singles out. Moving focus to
  // the one new interactive element that DOES appear (Review again) keeps a visible focus ring
  // somewhere real instead of nowhere.
  useEffect(() => {
    if (deckComplete) reviewAgainRef.current?.focus();
  }, [deckComplete]);

  function focusDeck() {
    deckRef.current?.focus();
    deckRef.current?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "center" });
  }

  function handleDeckKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (deckComplete) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      onDecide("kept");
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      onDecide("passed");
    }
  }

  return (
    <section className="relative overflow-hidden bg-white px-4 pb-14 pt-10 sm:px-8 sm:pb-20 sm:pt-16 lg:px-14 lg:pb-28 lg:pt-24">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <p className={EYEBROW} style={{ color: ACCENT }}>
            repick · swipe to shortlist
          </p>

          <h1
            className="mt-3 text-[clamp(1.9rem,1.1rem+3.2vw,2.4rem)] sm:text-[clamp(2.3rem,1rem+4vw,3rem)] lg:text-[clamp(2.4rem,0.4rem+2.8vw,3.3rem)]"
            style={{
              fontFamily: "var(--font-display-mono)",
              fontWeight: 800,
              letterSpacing: "-0.02em",
              lineHeight: 1.05,
              color: INK,
            }}
          >
            One swipe is a decision. Seven swipes are a total.
          </h1>

          <p className={`mt-4 text-[16px] font-normal leading-[1.6] text-zinc-600 ${PROSE_WIDTH_HERO}`}>
            Every card already carries its grade, its match reasoning, and its verified discount.
            Swipe right to keep a piece, left to pass — the shortlist tray below adds it up live,
            not after you finish.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={focusDeck}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-extrabold ${FOCUS_RING}`}
              style={{ backgroundColor: ACCENT_FILL, color: ON_ACCENT_FILL_TEXT }}
            >
              Start reviewing
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="text-xs font-normal text-zinc-500">No account needed to try the deck.</span>
          </div>
        </div>

        <div className="lg:col-span-7">
          <p className={`${CAPTION} mb-2`}>Fig. 01 — your shortlist builds as you decide</p>

          <div
            ref={deckRef}
            id="deck"
            tabIndex={0}
            role="group"
            aria-roledescription="swipe deck"
            aria-describedby={instructionsId}
            onKeyDown={handleDeckKeyDown}
            className={`relative mx-auto max-w-[380px] rounded-2xl ${FOCUS_RING}`}
          >
            <p id={instructionsId} className="sr-only">
              Use the Keep and Pass buttons below the card, or the left and right arrow keys, to
              decide on the current listing. Dragging the card left or right does the same thing.
            </p>

            {/* A second, static card peeking out behind the live one — purely decorative depth,
                so it carries no text and is hidden from assistive tech rather than describing a
                listing that isn't actually next in a screen-reader-friendly order. */}
            {!deckComplete && LISTINGS[cursor + 1] && (
              <div
                aria-hidden="true"
                className="absolute inset-x-3 top-2 -z-10 h-[94%] rounded-2xl border border-zinc-200 bg-zinc-50"
              />
            )}

            <AnimatePresence mode="popLayout" initial={false}>
              {currentListing ? (
                <SwipeCard
                  key={currentListing.id}
                  listing={currentListing}
                  position={cursor + 1}
                  total={LISTINGS.length}
                  onDecide={onDecide}
                />
              ) : (
                <motion.div
                  key="deck-complete"
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="rounded-2xl border border-zinc-200 bg-white p-8 text-center"
                >
                  <p className="text-base font-extrabold" style={{ color: INK }}>
                    That&apos;s all seven, reviewed.
                  </p>
                  <p className="mt-1.5 text-sm font-normal leading-[1.6] text-zinc-600">
                    Your shortlist below is final for this run. Go again to try different calls.
                  </p>
                  <button
                    ref={reviewAgainRef}
                    type="button"
                    onClick={onReset}
                    className={`mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Review again
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {!deckComplete && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onDecide("passed")}
                  className={`inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl border border-zinc-300 text-sm font-extrabold text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  Pass
                </button>
                <button
                  type="button"
                  onClick={() => onDecide("kept")}
                  className={`inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl text-sm font-extrabold ${FOCUS_RING}`}
                  style={{ backgroundColor: ACCENT_FILL, color: ON_ACCENT_FILL_TEXT }}
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Keep
                </button>
              </div>
            )}
          </div>

          {/* One Tray, mounted once, at every breakpoint — right under the deck it belongs to.
              This is the copy that speaks updates out loud (`announce`); the one reused near the
              closing CTA further down the page stays silent so a single swipe isn't read twice. */}
          <div className="mt-6">
            <Tray totals={totals} keptListings={keptListings} deckSize={LISTINGS.length} announce />
          </div>
        </div>
      </div>
    </section>
  );
}

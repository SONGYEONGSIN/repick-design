"use client";

import { useEffect, useId, useRef, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { DeckCard } from "./deck-card";
import { Tally } from "./tally";
import { LISTINGS, type Decision, type Listing, type TasteProfile } from "./data";
import { ACCENT, CAPTION, EYEBROW, FOCUS_RING, INK, ON_ACCENT_TEXT, PROSE_HERO } from "./tokens";

interface HeroProps {
  cursor: number;
  profile: TasteProfile;
  acceptedListings: Listing[];
  onDecide: (decision: Decision) => void;
  onReset: () => void;
}

// Hard requirement from the brief: the proof device (the deck AND the live taste-profile panel
// it feeds) is written directly inside THIS component's own return — not a sibling section
// mounted after a separate <Hero/>. There is exactly one component here, and both the h1 and the
// deck sit one level deep inside its single grid.
export function Hero({ cursor, profile, acceptedListings, onDecide, onReset }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const deckRef = useRef<HTMLDivElement>(null);
  const reviewAgainRef = useRef<HTMLButtonElement>(null);
  const instructionsId = useId();
  const deckComplete = cursor >= LISTINGS.length;
  const currentListing = deckComplete ? null : LISTINGS[cursor];

  // The Reject/Accept buttons below unmount the instant the deck finishes — there's no card left
  // to decide on. If whichever button last had focus was one of those two, losing that element
  // would otherwise drop focus onto the document body with no visible focus ring anywhere — the
  // exact "focus vanishes into a removed node" failure the brief calls out by name. Moving focus
  // to the one new interactive element that DOES appear keeps a visible ring on something real.
  useEffect(() => {
    if (deckComplete) reviewAgainRef.current?.focus();
  }, [deckComplete]);

  function focusDeck() {
    deckRef.current?.focus();
    deckRef.current?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "center" });
  }

  // The fully keyboard-operable path, equal to dragging: focus the deck container, then arrow
  // keys commit the identical decision the Reject/Accept buttons and the drag gesture all funnel
  // into through the same `onDecide` callback.
  function handleDeckKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (deckComplete) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      onDecide("accepted");
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      onDecide("rejected");
    }
  }

  return (
    <section className="relative overflow-hidden bg-white px-4 pb-14 pt-10 sm:px-8 sm:pb-20 sm:pt-16 lg:px-14 lg:pb-28 lg:pt-24">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <p className={EYEBROW} style={{ color: ACCENT }}>
            repick &middot; taste calibration
          </p>

          <h1
            className="mt-4 text-[clamp(2rem,1.35rem+3vw,2.6rem)] lg:text-[clamp(2.6rem,0.6rem+3vw,3.9rem)]"
            style={{
              fontFamily: "var(--font-display-grotesk)",
              fontWeight: 800,
              letterSpacing: "-0.02em",
              lineHeight: 1.04,
              color: INK,
            }}
          >
            Six swipes teach
            <br className="hidden lg:block" /> the feed your taste.
          </h1>

          <p className={`mt-5 text-[16px] font-normal leading-[1.6] text-zinc-600 ${PROSE_HERO}`}>
            Every card already carries its match reasoning, condition grade, and verified
            discount. Accept the pieces you&rsquo;d actually buy, reject the rest — the taste
            profile beside the deck updates with every call, live, not after you finish.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={focusDeck}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-6 py-2.5 text-sm font-extrabold ${FOCUS_RING}`}
              style={{ backgroundColor: ACCENT, color: ON_ACCENT_TEXT }}
            >
              Start calibrating
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="text-[13px] font-normal text-zinc-500">
              {profile.likedCount === 0
                ? "No account needed to try the deck."
                : `${profile.likedCount} accepted so far \u2014 keep going.`}
            </span>
          </div>
        </div>

        <div className="lg:col-span-5">
          <p className={`mb-2 ${CAPTION}`}>01 / 05 &mdash; your taste profile builds as you decide</p>

          <div
            ref={deckRef}
            id="deck"
            tabIndex={0}
            role="group"
            aria-roledescription="swipe-decision deck"
            aria-label="Swipe-decision deck"
            aria-describedby={instructionsId}
            onKeyDown={handleDeckKeyDown}
            className={`relative mx-auto max-w-[380px] rounded-[20px] ${FOCUS_RING}`}
          >
            <p id={instructionsId} className="sr-only">
              Use the Reject and Accept buttons below the card, or the left and right arrow keys,
              to decide on the current listing. Dragging the card left or right does the same
              thing.
            </p>

            {/* A second, static card peeking out behind the live one — purely decorative depth,
                hidden from assistive tech rather than announcing a listing that isn't actually
                next in a screen-reader-friendly order. */}
            {!deckComplete && LISTINGS[cursor + 1] && (
              <div
                aria-hidden="true"
                className="absolute inset-x-3 top-2 -z-10 h-[94%] rounded-[20px] border border-zinc-200 bg-zinc-50"
              />
            )}

            <AnimatePresence mode="popLayout" initial={false}>
              {currentListing ? (
                <DeckCard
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
                  className="rounded-[20px] border border-zinc-200 bg-white p-8 text-center"
                >
                  <p className="text-[15px] font-extrabold" style={{ color: INK }}>
                    That&rsquo;s all six, decided.
                  </p>
                  <p className="mt-1.5 text-[14px] font-normal leading-[1.6] text-zinc-600">
                    Your taste profile below is final for this run. Go again to try different
                    calls and watch it shift.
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
                  onClick={() => onDecide("rejected")}
                  className={`inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl border border-zinc-300 text-sm font-extrabold text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => onDecide("accepted")}
                  className={`inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl text-sm font-extrabold ${FOCUS_RING}`}
                  style={{ backgroundColor: ACCENT, color: ON_ACCENT_TEXT }}
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Accept
                </button>
              </div>
            )}
          </div>

          {/* The taste-profile panel, mounted once, right under the deck it belongs to — nested
              one level inside THIS Hero component, same JSX tree as the h1 above. */}
          <div className="mt-6">
            <Tally profile={profile} deckSize={LISTINGS.length} acceptedListings={acceptedListings} announce />
          </div>
        </div>
      </div>
    </section>
  );
}

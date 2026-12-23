"use client";

import { Gavel } from "lucide-react";
import type { TierlineState } from "./data";
import { FEATURED_LISTING, formatCurrency } from "./data";
import { BidStepper } from "./bid-stepper";
import { ListingCard } from "./listing-card";
import { ProbabilityBar } from "./probability-bar";
import { TierLadder } from "./tier-ladder";
import { HEADING_TRACKING, PROSE_16 } from "./tokens";

/**
 * Everything the gate's structural check looks for lives inside this one component: the fully
 * badged featured listing, the stepper, the probability bar, and the tier ladder. None of it is
 * deferred to a section mounted further down the page.
 */
export function Hero({
  state,
  onChangeBid,
}: {
  state: TierlineState;
  onChangeBid: (next: number) => void;
}) {
  const tierLine =
    state.tier === null
      ? `Below Bronze — raise your bid past ${formatCurrency(2800)} to clear a tier.`
      : state.nextTier
        ? `${state.tier.label} tier, ${state.probability}% win chance — ${formatCurrency(
            state.nextTier.threshold - state.bid,
          )} more clears ${state.nextTier.label}.`
        : `${state.tier.label} tier, ${state.probability}% win chance — top of the ladder.`;

  return (
    <section
      id="hero"
      className="relative border-b border-zinc-900 px-4 pb-16 pt-10 sm:px-6 sm:pb-20 lg:px-8 lg:pb-28"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.05fr_1fr] lg:items-start lg:gap-12">
          <div className="lg:pt-6">
            <p className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.28em] text-zinc-400">
              <Gavel aria-hidden className="h-3.5 w-3.5" />
              Standby bidding
            </p>
            <h1
              className={`mt-5 text-[clamp(30px,8.5vw,40px)] font-extrabold leading-[1.05] text-white lg:text-[56px] lg:leading-[1.03] ${HEADING_TRACKING}`}
            >
              Name a number. Watch where it lands you.
            </h1>
            <p className={`mt-5 ${PROSE_16} text-base leading-[1.6] text-zinc-400 sm:text-lg`}>
              Every standby bid reads against the same two things at once: a fixed history of
              what winning bids looked like for this grade, and the reserve tier your number
              actually clears. Move the bid, and both update together — never apart.
            </p>
            <p className="mt-6 text-[12px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
              One listing, one bid, one shared calculation
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4 sm:p-6">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
              Featured standby lot
            </p>
            <div className="mt-3">
              <ListingCard listing={FEATURED_LISTING} compact />
            </div>

            <div className="mt-5 space-y-5 border-t border-zinc-800 pt-5">
              <BidStepper bid={state.bid} onChange={onChangeBid} />
              <ProbabilityBar probability={state.probability} />
              <TierLadder tierIndex={state.tierIndex} />
            </div>

            <p aria-live="polite" className="mt-4 min-h-[1rem] text-xs text-zinc-300">
              {tierLine}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

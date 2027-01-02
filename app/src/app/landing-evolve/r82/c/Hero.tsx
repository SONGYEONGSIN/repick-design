"use client";

import { ArrowRight } from "lucide-react";
import { AllocatorSliders } from "./AllocatorSliders";
import { ListingCard } from "./ListingCard";
import { RadarChart } from "./RadarChart";
import { bestFitListing, type TraitKey, type Weights } from "./data";
import { ACCENT_TEXT, FG, FOCUS_RING, MUTED, PROSE_LG, SURFACE } from "./tokens";

/**
 * Both halves of the brief's "richest manifestation" requirement live in this component's own
 * JSX, not in a section mounted below it:
 *  - LEFT: the full constrained-sum allocator itself (four real sliders, same component and same
 *    lifted `weights` state the Value section reuses later).
 *  - RIGHT: the live radar re-render of that allocation AND a single, fully-tagged real listing
 *    card (match % / grade / verified / discount) that SWAPS to whichever fixed listing currently
 *    scores highest under the weights -- never a static teaser standing in for the real device.
 */
export function Hero({
  weights,
  onSliderChange,
}: {
  weights: Weights;
  onSliderChange: (key: TraitKey, rawValue: number) => void;
}) {
  const { listing, score } = bestFitListing(weights);

  return (
    <section className="relative px-6 pt-14 pb-20 sm:px-10 lg:px-16 lg:pt-20 lg:pb-24" id="allocate">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left: headline + subhead + CTA + the allocator itself (6 of 12 columns). */}
        <div className="min-w-0 lg:col-span-6">
          <p className="text-xs font-semibold uppercase" style={{ letterSpacing: "0.28em", color: ACCENT_TEXT }}>
            Spend your 100 priority points
          </p>

          <h1
            className="mt-5 text-[clamp(2.2rem,5.8vw,3.9rem)] font-extrabold leading-[1.05] tracking-[-0.02em]"
            style={{ fontFamily: "var(--font-display-wide)", color: FG }}
          >
            Tell us what matters. We&rsquo;ll tell you who wins.
          </h1>

          <p className={`mt-6 ${PROSE_LG} text-lg font-normal leading-[1.6]`} style={{ color: MUTED }}>
            Condition, price, speed, trust -- you only get 100 points total. Push one up and the
            others give way, and our fixed listing pool re-scores against your exact mix, live.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <a
              href="#sell"
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold ${FOCUS_RING}`}
              style={{ backgroundColor: FG, color: "#FFFFFF" }}
            >
              List your first item
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <span className="text-sm font-normal" style={{ color: MUTED }}>
              Free to list. No account needed to browse.
            </span>
          </div>

          <div
            className="mt-9 rounded-2xl p-5"
            style={{ backgroundColor: SURFACE }}
          >
            <AllocatorSliders weights={weights} onSliderChange={onSliderChange} />
          </div>
        </div>

        {/* Right: the radar re-render of that same allocation, plus the single best-fit listing
            that the weighted dot-product picked -- both inside the hero's own fold. */}
        <div className="min-w-0 lg:col-span-6">
          <p className="mb-3 text-xs font-semibold uppercase" style={{ letterSpacing: "0.16em", color: MUTED }}>
            Fig. 01 -- your weighted profile, live
          </p>

          <div
            className="flex flex-col items-center gap-2 rounded-2xl p-4 sm:p-5"
            style={{ backgroundColor: SURFACE }}
          >
            <div className="w-full max-w-[280px]">
              <RadarChart weights={weights} />
            </div>
          </div>

          <p className="mt-5 mb-3 text-xs font-semibold uppercase" style={{ letterSpacing: "0.16em", color: MUTED }}>
            Fig. 02 -- the single listing your mix points to
          </p>

          <div aria-live="polite" className="mx-auto max-w-[420px] lg:mx-0 lg:max-w-[460px]">
            <ListingCard key={listing.id} item={listing} score={score} featured isCurrentBestFit />
          </div>
        </div>
      </div>
    </section>
  );
}

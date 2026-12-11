"use client";

import { ArrowRight } from "lucide-react";
import { Device } from "./Device";
import { ListingCard } from "./ListingCard";
import type { MatchState, RangeTuple } from "./model";
import { ACCENT, ACCENT_TEXT, CAPTION, DISPLAY_FACE, EYEBROW, FG, FOCUS_RING, MUTED, ON_ACCENT_WHITE, PROSE_WIDTH_HERO } from "./tokens";

interface HeroProps {
  priceRange: RangeTuple;
  batteryRange: RangeTuple;
  onPriceChange: (next: [number, number]) => void;
  onBatteryChange: (next: [number, number]) => void;
  state: MatchState;
}

/**
 * Hero: headline, subhead, CTA, the full Range Finder device (two brushes + histogram + live
 * count), AND the 2-card product-proof strip are all literal descendants of this one component —
 * never a sibling section rendered after it. On mobile this collapses to a single column in
 * source order (text block, then device, then preview strip); nothing is reordered with `order-*`.
 */
export function Hero({ priceRange, batteryRange, onPriceChange, onBatteryChange, state }: HeroProps) {
  return (
    <section id="hero" className="px-4 pb-10 pt-4 sm:px-8 sm:pb-14 sm:pt-6 lg:px-12 lg:pb-16 lg:pt-8">
      <div className="grid max-w-[1180px] gap-6 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
        <div className="min-w-0">
          <div className="relative min-w-0">
            {/* Ghost number: the fixed catalog size, purely decorative -- not tied to the brush
                state, so it never competes with the live counts as a second source of truth.
                Solid rose-500 (3.67:1 on white), which clears the >=3:1 large-text floor; `aria-hidden`
                does not exempt it from that check, so the color was picked to pass regardless. */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-2 z-0 select-none text-[56px] font-extrabold leading-none sm:text-[64px]"
              style={{ color: ACCENT }}
            >
              36
            </span>
            <p className={`relative z-10 ${EYEBROW}`} style={{ color: ACCENT_TEXT }}>
              AI-matched resale
            </p>
            <h1
              className="relative z-10 mt-2 text-[clamp(1.55rem,7.2vw+0.1rem,2.05rem)] font-extrabold leading-[1.1] tracking-[-0.02em] lg:text-[clamp(2.2rem,2.3vw+1.5rem,3.2rem)]"
              style={{ ...DISPLAY_FACE, color: FG }}
            >
              Set two ranges.
              <br />
              Get a real answer.
            </h1>
          </div>

          <p className={`mt-2.5 text-[15px] font-normal leading-[1.5] ${PROSE_WIDTH_HERO}`} style={{ color: MUTED }}>
            Drag a price ceiling and a battery-health floor &mdash; every listing clearing both
            updates instantly.
          </p>

          <a
            href="#explore"
            className={`mt-3.5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-semibold ${FOCUS_RING}`}
            style={{ backgroundColor: ACCENT_TEXT, color: ON_ACCENT_WHITE }}
          >
            <span className="tabular-nums">
              See {state.count} matching listing{state.count === 1 ? "" : "s"}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="min-w-0">
          <Device priceRange={priceRange} batteryRange={batteryRange} onPriceChange={onPriceChange} onBatteryChange={onBatteryChange} state={state} />

          <div className="mt-3 min-w-0">
            <p className={CAPTION} style={{ color: MUTED }}>
              Fig. 01 &mdash; top 2 matches in range, highest AI match first
            </p>
            <div className="mt-2 grid min-w-0 grid-cols-2 gap-2.5">
              {state.top.length > 0 ? (
                state.top.map((listing) => <ListingCard key={listing.id} listing={listing} compact />)
              ) : (
                <p className="col-span-2 text-[13px] font-normal" style={{ color: MUTED }}>
                  No listing clears both ranges yet &mdash; widen either brush.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

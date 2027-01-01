"use client";

import { ArrowRight } from "lucide-react";
import { ListingCard } from "./ListingCard";
import { PREVIEW_LISTINGS, RADIUS_STEPS, type RadarAggregate, type RadiusKm } from "./data";
import {
  ACCENT,
  ACCENT_SOFT_BG,
  ACCENT_TEXT,
  BORDER_STRONG,
  FG,
  FOCUS_RING,
  MUTED,
  ON_ACCENT_TEXT,
  PROSE_LG,
  SURFACE,
} from "./tokens";

/**
 * The hero's own proof surface: the single fully-tagged listing card (match% + condition grade +
 * verification badge + before/after discount) AND the manipulation control both live inside this
 * component, in the same grid as the headline -- not pushed into a separate component stacked
 * below it, so neither the proof nor the control ever drops below the fold in practice. This is a
 * compact twin of the full Coverage Radar section lower on the page (same shared radiusIndex
 * state, same buildRadarAggregate-derived numbers) -- same pattern candidate a's DiffControl uses
 * (compact copy in Hero, full copy in its own section further down).
 */
export function Hero({
  radiusKm,
  radiusIndex,
  onRadiusIndexChange,
  aggregate,
}: {
  radiusKm: RadiusKm;
  radiusIndex: number;
  onRadiusIndexChange: (index: number) => void;
  aggregate: RadarAggregate;
}) {
  const featured = PREVIEW_LISTINGS[0];

  return (
    <section className="relative px-6 pt-14 pb-20 sm:px-10 lg:px-16 lg:pt-20 lg:pb-28">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left: asymmetric headline block (5 of 12 columns) */}
        <div className="min-w-0 lg:col-span-5">
          <p className="text-xs font-semibold uppercase" style={{ letterSpacing: "0.28em", color: ACCENT_TEXT }}>
            AI-verified resale
          </p>

          <h1
            className="mt-5 text-[clamp(2.4rem,6.6vw,4.4rem)] font-extrabold leading-[1.04] tracking-[-0.02em]"
            style={{ fontFamily: "var(--font-display-grotesk)", color: FG }}
          >
            Proof it&rsquo;s worth buying, before you buy it.
          </h1>

          <p className={`mt-6 ${PROSE_LG} text-lg font-normal leading-[1.6]`} style={{ color: MUTED }}>
            Every listing on repick is graded, authenticated, and priced against new by our AI —
            and matched against what you&rsquo;re already searching for. Here&rsquo;s one, in full.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#sell"
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold transition-colors motion-reduce:transition-none ${FOCUS_RING}`}
              style={{ backgroundColor: ACCENT, color: ON_ACCENT_TEXT }}
            >
              List your first item
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <span className="text-sm font-normal" style={{ color: MUTED }}>
              Free to list. No account needed to browse.
            </span>
          </div>
        </div>

        {/* Right: the proof device -- a single featured, fully-tagged listing card, plus the
            manipulation control itself so both live inside the hero's own fold. */}
        <div className="min-w-0 lg:col-span-7">
          <p className="mb-3 text-xs font-semibold uppercase" style={{ letterSpacing: "0.16em", color: MUTED }}>
            Fig. 01 — a listing, fully checked
          </p>
          <div className="mx-auto max-w-[420px] lg:mx-0 lg:max-w-[460px]">
            <ListingCard item={featured} featured />

            <div className="mt-4 rounded-2xl p-4" style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER_STRONG}` }}>
              <label htmlFor="hero-radius-range" className="text-xs font-semibold" style={{ color: FG }}>
                How many sellers like this are near you?
              </label>
              <div className="mt-2.5 flex items-center gap-3">
                <input
                  id="hero-radius-range"
                  type="range"
                  min={0}
                  max={RADIUS_STEPS.length - 1}
                  step={1}
                  value={radiusIndex}
                  onChange={(event) => onRadiusIndexChange(Number(event.target.value))}
                  aria-valuetext={`${radiusKm} kilometers`}
                  className={`h-1.5 w-full cursor-pointer appearance-none rounded-full ${FOCUS_RING}`}
                  style={{ backgroundColor: BORDER_STRONG, accentColor: ACCENT }}
                />
                <span
                  className="min-w-[3.75rem] shrink-0 rounded-full px-2.5 py-1 text-center text-xs font-extrabold tabular-nums"
                  style={{ backgroundColor: ACCENT_SOFT_BG, color: ACCENT_TEXT }}
                >
                  {radiusKm} km
                </span>
              </div>
              <p className="mt-2.5 text-xs font-normal leading-[1.5]" style={{ color: MUTED }} aria-live="polite">
                <span className="font-extrabold tabular-nums" style={{ color: FG }}>
                  {aggregate.count}/{aggregate.total} sellers
                </span>{" "}
                in range{aggregate.avgMatch !== null ? `, avg. match ${aggregate.avgMatch}%` : ""} —
                full map below.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

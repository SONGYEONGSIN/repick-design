"use client";

import { ArrowRight } from "lucide-react";
import { HERO_SERIES, LISTINGS, MONTHS, NOW_INDEX } from "./data";
import { TimeScrubber } from "./TimeScrubber";
import { VerdictCard } from "./VerdictCard";
import { ListingCard } from "./ListingCard";
import { verdictAt, VERDICT_COPY, priceAt, compCountAt, formatUsd, clampIndex } from "./model";
import { MUTED_TEXT, FOCUS_RING, PROSE_18 } from "./theme";

const HERO_LISTING = LISTINGS[0];

/**
 * Hero fold: the headline, subhead, single CTA, the full time scrubber (with its own
 * horizontal axis and tick marks), the derived verdict card, AND a real fully-tagged listing
 * card all render inside THIS component's own JSX \u2014 none of them live in a separate section
 * mounted below. This is the richest version of the device on the page; there is no lesser
 * teaser standing in for it here.
 */
export function Hero({ index, onChange }: { index: number; onChange: (next: number) => void }) {
  const i = clampIndex(index);
  const verdict = verdictAt(HERO_SERIES, i);
  const valueText = `${MONTHS[i].date}: ${formatUsd(priceAt(HERO_SERIES, i))}, ${VERDICT_COPY[verdict].label}, ${compCountAt(HERO_SERIES, i)} comparable sales`;
  const isNow = i === NOW_INDEX;
  const scrubbedListing = { ...HERO_LISTING, priceNow: priceAt(HERO_SERIES, i) };

  return (
    <section className="px-4 pt-10 pb-14 sm:px-6 lg:px-10 lg:pt-16 lg:pb-20">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-7">
            <p className={`${MUTED_TEXT} text-[11px] font-semibold uppercase tracking-[0.28em]`}>Price has a memory</p>
            <h1
              className="mt-3 text-[clamp(2.25rem,5vw+1.1rem,4.25rem)] font-extrabold leading-[0.98] tracking-[-0.02em] text-white"
              style={{ fontFamily: "var(--font-display-mono)" }}
            >
              Drag back through a year of sales to see what it&apos;s really worth.
            </h1>
            <p className={`mt-5 ${PROSE_18} text-lg font-normal leading-[1.6] text-zinc-300`}>
              Every repick listing carries its own price-drop history. Scrub through it below and
              watch the fair-price verdict, its confidence range, and the comparable sales behind
              it recompute for that exact month{" \u2014 "}not just the price.
            </p>

            <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-semibold text-white">{HERO_SERIES.name}</p>
                <p className={`text-xs font-normal tabular-nums ${MUTED_TEXT}`}>{MONTHS[i].date}</p>
              </div>
              <div className="mt-4">
                <TimeScrubber series={HERO_SERIES} index={i} onChange={onChange} valueText={valueText} />
              </div>
            </div>

            <a
              href="#cta"
              className={`mt-8 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#0B0B0F] hover:bg-zinc-200 ${FOCUS_RING}`}
            >
              Check your item&apos;s fair price
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-5">
            <VerdictCard series={HERO_SERIES} index={i} />
            <div>
              <p className={`${MUTED_TEXT} mb-2 text-[11px] font-semibold uppercase tracking-[0.16em]`}>
                {isNow ? "This listing, right now" : `This listing, priced as of ${MONTHS[i].date}`}
              </p>
              <ListingCard listing={scrubbedListing} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

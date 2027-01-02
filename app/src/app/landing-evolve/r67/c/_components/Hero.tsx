"use client";

import { AnimatePresence } from "framer-motion";
import { PRICE_HISTORY, CURRENT_MONTH_INDEX } from "../data";
import type { MonthDerived } from "../lib/priceHistory";
import { formatUsd } from "../lib/priceHistory";
import PriceChart from "./PriceChart";
import ProductCard from "./ProductCard";

const LOWEST_INDEX = PRICE_HISTORY.reduce(
  (best, m, i) => (m.price < PRICE_HISTORY[best].price ? i : best),
  0
);

type HeroProps = {
  monthIndex: number;
  derived: MonthDerived;
  onScrub: (index: number) => void;
};

export default function Hero({ monthIndex, derived, onScrub }: HeroProps) {
  const current = PRICE_HISTORY[CURRENT_MONTH_INDEX];
  const magnitude = Math.abs(derived.vsCurrentPct);
  const direction = derived.vsCurrentPct < 0 ? "below" : "above";

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="relative mx-auto max-w-[1180px] px-4 pt-14 pb-16 sm:px-6 lg:px-8 lg:pt-20 lg:pb-24"
    >
      {/* Entrance keyframes, scoped to this route only (no shared CSS edited). The
          resting classes already carry opacity:1 — the keyframe only supplies the
          offset it animates FROM, so raw SSR HTML never ships opacity:0. */}
      <style>{`
        @keyframes r67c-rise { from { opacity: 0; transform: translateY(14px); } }
        .r67c-rise { animation: r67c-rise 0.65s cubic-bezier(.16,.84,.44,1) both; }
        .r67c-rise-1 { animation-delay: .04s; }
        .r67c-rise-2 { animation-delay: .14s; }
        .r67c-rise-3 { animation-delay: .24s; }
        @media (prefers-reduced-motion: reduce) {
          .r67c-rise, .r67c-rise-1, .r67c-rise-2, .r67c-rise-3 { animation: none; }
        }
      `}</style>

      <div className="grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-8">
          <p className="r67c-rise text-[11px] font-semibold uppercase tracking-[0.28em] text-teal-300">
            Twelve-month price history
          </p>
          <h1
            id="hero-heading"
            className="r67c-rise r67c-rise-1 mt-5 font-[family-name:var(--font-display-grotesk)] text-[clamp(2.4rem,9vw,3.5rem)] font-extrabold leading-[1.04] tracking-[-0.02em] text-white lg:text-[clamp(3.4rem,5.6vw,5.75rem)]"
          >
            A steel automatic hasn&rsquo;t cost one price this year — it&rsquo;s cost twelve.
          </h1>
          <p className="r67c-rise r67c-rise-2 mt-6 max-w-[35rem] text-[18px] font-normal leading-[1.6] text-zinc-400">
            Drag the handle through the last twelve months of the steel-automatic
            category below. The chart, the listings underneath it, and the
            percentage all move off the same twelve numbers — nothing here is
            pulled live, it&rsquo;s the record we kept.
          </p>
        </div>
      </div>

      {/* Scrubber module — chart, handle, stat readout, and the matched
          listings all live inside this Hero component, not a separate section. */}
      <div className="r67c-rise r67c-rise-3 mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-7 lg:mt-14 lg:p-9">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <p className="text-[11px] font-normal uppercase tracking-[0.16em] text-zinc-400">
            Steel automatic, 36–40mm case · category average
          </p>
          <p className="text-[11px] font-normal uppercase tracking-[0.16em] text-zinc-400">
            Fixed historical dataset, not a live feed
          </p>
        </div>

        {/* Fixed, real-pixel margin — not viewBox-scaled — so the price
            label's upward overflow at the top of the chart always has room,
            at any container width. */}
        <div className="mt-9">
          <PriceChart index={monthIndex} />
        </div>

        <div className="mt-2">
          <label htmlFor="month-scrub" className="sr-only">
            Scrub through the twelve-month price history
          </label>
          <input
            id="month-scrub"
            type="range"
            min={0}
            max={PRICE_HISTORY.length - 1}
            step={1}
            value={monthIndex}
            onChange={(e) => onScrub(Number(e.target.value))}
            aria-valuetext={`${derived.label}, average ${formatUsd(derived.price)}`}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-teal-400
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0B0F]
              [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2
              [&::-moz-range-thumb]:border-[#0B0B0F] [&::-moz-range-thumb]:bg-teal-400
              [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none
              [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#0B0B0F]
              [&::-webkit-slider-thumb]:bg-teal-400"
          />
        </div>

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] font-normal leading-[1.6] text-zinc-400">
            <span className="font-semibold tracking-[0.12em] text-white">
              {derived.label}
            </span>{" "}
            averaged{" "}
            <span className="font-semibold tracking-[0.12em] text-white">
              {formatUsd(derived.price)}
            </span>
            {derived.isCurrent ? (
              <> — this is today&rsquo;s average.</>
            ) : (
              <>
                {" "}
                —{" "}
                <span className="font-semibold tracking-[0.12em] text-teal-300">
                  {magnitude}% {direction}
                </span>{" "}
                what the category costs today ({formatUsd(current.price)}).
              </>
            )}
          </p>

          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => onScrub(LOWEST_INDEX)}
              className="rounded-full border border-white/15 px-3 py-1.5 text-[12px] font-normal text-zinc-400 transition-colors hover:border-teal-300/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0B0F]"
            >
              Jump to the low point
            </button>
            <button
              type="button"
              onClick={() => onScrub(CURRENT_MONTH_INDEX)}
              className="rounded-full border border-white/15 px-3 py-1.5 text-[12px] font-normal text-zinc-400 transition-colors hover:border-teal-300/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0B0F]"
            >
              Jump to today
            </button>
          </div>
        </div>
      </div>

      {/* Matched listings — inside Hero, per the brief's requirement that the
          product-proof cards live in the hero component itself. */}
      <div className="mt-10 lg:mt-12">
        <h2 className="font-[family-name:var(--font-display-grotesk)] text-[22px] font-extrabold tracking-[-0.02em] text-white lg:text-[26px]">
          If you&rsquo;d been shopping in {derived.label}
        </h2>
        <p className="mt-2 max-w-[31rem] text-[15px] font-normal leading-[1.6] text-zinc-400">
          Three listings whose price that month landed closest to the category
          average above — reconstructed from our fixed record, not a live
          search.
        </p>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <AnimatePresence initial={false} mode="popLayout">
            {derived.matches.map((listing) => (
              <ProductCard key={listing.id} listing={listing} />
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

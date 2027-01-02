"use client";

import { ArrowRight } from "lucide-react";
import RegionMap from "./region-map";
import { CATEGORY_LABEL, MAX_PRICE, MIN_PRICE } from "./data";

type HeroProps = {
  selectedId: string;
  onSelect: (id: string) => void;
};

/**
 * The route's single h1 and its proof device live together here, in the first fold — the map
 * and its stat panel are not a separate section further down the page.
 */
export default function Hero({ selectedId, onSelect }: HeroProps) {
  return (
    <section className="border-b border-zinc-200 bg-white pt-10 pb-12 sm:pt-14 sm:pb-14 lg:pt-12 lg:pb-16">
      <div className="mx-auto grid w-full max-w-[1180px] grid-cols-1 gap-10 px-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-start lg:gap-12 lg:px-10">
        <div className="min-w-0 lg:pt-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-rose-700">
            Price by region, not by guess
          </p>

          <h1
            style={{ fontFamily: "var(--font-display-wide)" }}
            className="mt-4 max-w-xl text-[clamp(2.3rem,5.6vw,3.9rem)] font-extrabold leading-[1.04] tracking-[-0.02em] text-zinc-900"
          >
            Tap a region.
            <br className="hidden lg:block" /> See what it&rsquo;s worth{" "}
            <span className="lg:hidden">there</span>
            <span className="hidden lg:inline">right there</span>.
          </h1>

          <p className="mt-5 max-w-[32rem] text-[17px] font-normal leading-[1.6] text-zinc-700">
            {CATEGORY_LABEL} doesn&rsquo;t sell for one price. It sells for seven, one per
            service region. Pick any hexagon and the panel beside it recomputes the real average
            price, days-to-sell, and demand for that exact area — no separate lookup, no waiting.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <a
              href="#estimate"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-rose-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-rose-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
            >
              Get my regional estimate
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <span className="text-sm font-normal text-zinc-500">
              Regions run{" "}
              <span className="tabular-nums font-semibold text-zinc-700">${MIN_PRICE}</span>&ndash;
              <span className="tabular-nums font-semibold text-zinc-700">${MAX_PRICE}</span> apart
              on this exact category.
            </span>
          </div>
        </div>

        <RegionMap selectedId={selectedId} onSelect={onSelect} />
      </div>
    </section>
  );
}

"use client";

import type { RankedListing } from "./data";
import { Reveal } from "./Reveal";
import { FOCUS_RING } from "./ui";

const DISPLAY_FONT = { fontFamily: "var(--font-display-mono)" } as const;

export function ClosingCta({
  query,
  isSearching,
  isFallback,
  top,
}: {
  query: string;
  isSearching: boolean;
  isFallback: boolean;
  top: RankedListing;
}) {
  return (
    <section className="border-t border-zinc-200 bg-[#FAF9F7]">
      <div className="mx-auto max-w-6xl px-6 py-24 sm:px-10">
        <Reveal>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h2
                className="text-4xl font-extrabold tracking-[-0.02em] text-zinc-900 sm:text-5xl"
                style={DISPLAY_FONT}
              >
                Your match is ready.
              </h2>
              <p className="mt-5 max-w-[520px] text-[17px] font-normal leading-[1.6] text-zinc-600">
                {isSearching && isFallback ? (
                  <>
                    Nothing matched &ldquo;{query.trim()}&rdquo; this time, so here&apos;s the
                    catalog&apos;s overall top pick:{" "}
                  </>
                ) : isSearching ? (
                  <>Based on &ldquo;{query.trim()}&rdquo;, your current top match is </>
                ) : (
                  "The overall top pick in the catalog right now is "
                )}
                <span className="font-extrabold text-zinc-900">{top.listing.name}</span> —{" "}
                <span className="tabular-nums font-extrabold text-zinc-900">
                  ${top.listing.price}
                </span>
                ,{" "}
                <span className="tabular-nums font-extrabold text-[#BE123C]">
                  {top.percent}% match
                </span>
                , grade {top.listing.grade}
                {top.listing.verified ? ", verified seller" : ""}.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href={`#listing-${top.listing.id}`}
                  className={`inline-flex items-center justify-center rounded-full bg-[#E11D48] px-6 py-3 text-sm font-semibold text-white hover:bg-[#BE123C] ${FOCUS_RING}`}
                >
                  View {top.listing.name}
                </a>
                <a
                  href="#keyword-search"
                  className={`inline-flex items-center justify-center rounded-full border border-zinc-300 px-6 py-3 text-sm font-semibold text-zinc-700 hover:border-zinc-500 ${FOCUS_RING}`}
                >
                  Start a new search
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-zinc-200 bg-white p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-600">
                  Live echo
                </p>
                <div className="mt-3 flex flex-wrap items-baseline gap-2">
                  <span
                    className="text-2xl font-extrabold tabular-nums text-zinc-900"
                    style={DISPLAY_FONT}
                  >
                    ${top.listing.price}
                  </span>
                  <span className="tabular-nums text-sm text-zinc-600 line-through">
                    ${top.listing.originalPrice}
                  </span>
                  <span className="rounded-full bg-[#E11D48] px-2 py-0.5 text-xs font-semibold tabular-nums text-white">
                    {top.discountPercent}% off
                  </span>
                </div>
                <p className="mt-3 text-sm text-zinc-600">
                  Saves{" "}
                  <span className="tabular-nums font-extrabold text-[#BE123C]">
                    ${top.listing.originalPrice - top.listing.price}
                  </span>{" "}
                  vs. retail.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

"use client";

import { Search, ShieldCheck, X } from "lucide-react";
import type { ChangeEvent } from "react";
import { CategoryArt } from "./CategoryArt";
import { EXAMPLE_TERMS, getMatchedTags, type RankedListing } from "./data";
import { FOCUS_RING } from "./ui";

const DISPLAY_FONT = { fontFamily: "var(--font-display-mono)" } as const;

export function Hero({
  query,
  onQueryChange,
  matchCount,
  total,
  isSearching,
  top,
  isFallback,
  words,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  matchCount: number;
  total: number;
  isSearching: boolean;
  top: RankedListing;
  isFallback: boolean;
  words: string[];
}) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => onQueryChange(e.target.value);
  const matchedTags = getMatchedTags(top.listing, words);
  const highlightTags = matchedTags.length > 0 ? matchedTags : top.listing.tags.slice(0, 3);

  return (
    <section id="top" className="mx-auto max-w-6xl px-6 pb-24 pt-14 sm:px-10 sm:pt-20">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
        {/* Left: headline + the hero device itself */}
        <div className="lg:col-span-7">
          <p className="text-[13px] font-semibold uppercase tracking-[0.28em] text-[#BE123C]">
            Live catalog search
          </p>
          <h1
            className="mt-5 text-[clamp(2.4rem,5.2vw,4.25rem)] font-extrabold leading-[0.98] tracking-[-0.02em] text-zinc-900"
            style={DISPLAY_FONT}
          >
            Type a word.
            <br />
            Watch the ranking move.
          </h1>
          <p className="mt-6 max-w-[540px] text-[17px] font-normal leading-[1.6] text-zinc-600">
            repick holds a fixed set of eight verified secondhand finds. Type any word — a
            brand, a material, a flaw like &ldquo;scuff&rdquo; — and every listing re-scores
            against your exact text, live, down to one best match.
          </p>

          <div className="mt-9">
            <label htmlFor="keyword-search" className="block text-sm font-semibold text-zinc-800">
              Search listings by keyword
            </label>
            <div className="relative mt-2 max-w-[460px]">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-600"
              />
              <input
                id="keyword-search"
                type="text"
                value={query}
                onChange={handleChange}
                placeholder="Try “waterproof”, a brand, a flaw…"
                autoComplete="off"
                spellCheck={false}
                className={`w-full rounded-full border border-zinc-300 bg-white py-3.5 pl-12 pr-12 text-[15px] text-zinc-900 placeholder:text-zinc-500 ${FOCUS_RING}`}
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => onQueryChange("")}
                  className={`absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 ${FOCUS_RING}`}
                >
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-600">
                Try:
              </span>
              {EXAMPLE_TERMS.map((term) => {
                const active = query.trim().toLowerCase() === term;
                return (
                  <button
                    key={term}
                    type="button"
                    onClick={() => onQueryChange(term)}
                    aria-pressed={active}
                    className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors ${
                      active
                        ? "border-[#E11D48] bg-[#E11D48] text-white"
                        : "border-zinc-300 bg-white text-zinc-700 hover:border-[#BE123C] hover:text-[#BE123C]"
                    } ${FOCUS_RING}`}
                  >
                    {term}
                  </button>
                );
              })}
            </div>

            <p className="mt-5 text-sm text-zinc-600" aria-live="polite">
              <span className="tabular-nums text-base font-extrabold text-zinc-900">
                {matchCount}
              </span>{" "}
              of{" "}
              <span className="tabular-nums text-base font-extrabold text-zinc-900">
                {total}
              </span>{" "}
              listings {isSearching ? (
                <>
                  match <span className="font-semibold text-zinc-900">&ldquo;{query.trim()}&rdquo;</span>
                </>
              ) : (
                "in the catalog, ready to search"
              )}
            </p>

            <a
              href="#preview"
              className={`mt-7 inline-flex items-center justify-center rounded-full bg-[#E11D48] px-6 py-3 text-sm font-semibold text-white hover:bg-[#BE123C] ${FOCUS_RING}`}
            >
              View full catalog
            </a>
          </div>
        </div>

        {/* Right: the proof card — lives inside Hero's own JSX tree, not a later section */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border-2 border-[#E11D48]/25 bg-white p-6 shadow-[0_1px_0_rgba(0,0,0,0.03)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#BE123C]">
                {isFallback ? "Overall top pick" : "Current top match"}
              </span>
              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                  top.listing.verified
                    ? "bg-rose-50 text-[#BE123C]"
                    : "bg-zinc-100 text-zinc-600"
                }`}
              >
                <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
                {top.listing.verified ? "Verified seller" : "Unverified seller"}
              </span>
            </div>

            <div className="mt-4">
              <CategoryArt listing={top.listing} accent />
            </div>

            <h2 className="mt-4 text-xl font-extrabold tracking-[-0.02em] text-zinc-900">
              {top.listing.name}
            </h2>
            <p className="text-sm text-zinc-600">{top.listing.brand}</p>

            <div className="mt-3 flex flex-wrap items-baseline gap-2">
              <span className="text-3xl font-extrabold tabular-nums text-zinc-900" style={DISPLAY_FONT}>
                ${top.listing.price}
              </span>
              <span className="tabular-nums text-sm text-zinc-600 line-through">
                ${top.listing.originalPrice}
              </span>
              <span className="rounded-full bg-[#E11D48] px-2 py-0.5 text-xs font-semibold tabular-nums text-white">
                {top.discountPercent}% off
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
              <span className="rounded-full border border-zinc-200 px-2.5 py-1 tabular-nums text-zinc-700">
                {top.percent}% match
              </span>
              <span className="rounded-full border border-zinc-200 px-2.5 py-1 text-zinc-700">
                Grade {top.listing.grade} · {top.listing.condition}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {highlightTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-rose-50 px-2 py-1 text-[11px] font-semibold text-[#BE123C]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { ShieldCheck } from "lucide-react";
import { CategoryArt } from "./CategoryArt";
import { getMatchedTags, type RankedListing } from "./data";
import { Reveal } from "./Reveal";
import { FOCUS_RING } from "./ui";

export function ProductPreview({
  query,
  isSearching,
  words,
  ranked,
  visible,
  verifiedOnly,
  setVerifiedOnly,
  onClearSearch,
  topId,
}: {
  query: string;
  isSearching: boolean;
  words: string[];
  ranked: RankedListing[];
  visible: RankedListing[];
  verifiedOnly: boolean;
  setVerifiedOnly: (v: boolean) => void;
  onClearSearch: () => void;
  topId: string;
}) {
  return (
    <section id="preview" className="mx-auto max-w-6xl px-6 py-24 sm:px-10">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.28em] text-[#BE123C]">
            Ranked live
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.02em] text-zinc-900 sm:text-4xl">
            Every listing, re-scored
          </h2>
        </div>

        <label className="flex items-center gap-2.5 text-sm font-semibold text-zinc-700">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className={`h-4 w-4 rounded border-zinc-400 accent-[#E11D48] ${FOCUS_RING}`}
          />
          Verified sellers only
        </label>
      </div>

      {ranked.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center">
          <p className="text-base font-semibold text-zinc-800">
            No listings match &ldquo;{query.trim()}&rdquo;.
          </p>
          <p className="mt-1 text-sm text-zinc-600">
            Try a shorter word, a brand name, or a material like &ldquo;canvas&rdquo;.
          </p>
          <button
            type="button"
            onClick={onClearSearch}
            className={`mt-5 inline-flex items-center rounded-full bg-[#E11D48] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#BE123C] ${FOCUS_RING}`}
          >
            Clear search
          </button>
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center">
          <p className="text-base font-semibold text-zinc-800">
            No verified-seller listings match &ldquo;{query.trim()}&rdquo;.
          </p>
          <p className="mt-1 text-sm text-zinc-600">
            {ranked.length} listing{ranked.length === 1 ? "" : "s"} match this search from
            unverified sellers.
          </p>
          <button
            type="button"
            onClick={() => setVerifiedOnly(false)}
            className={`mt-5 inline-flex items-center rounded-full bg-[#E11D48] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#BE123C] ${FOCUS_RING}`}
          >
            Show all sellers
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((entry, index) => {
            const isTop = entry.listing.id === topId;
            const reasoningTags = isSearching
              ? getMatchedTags(entry.listing, words)
              : entry.listing.tags.slice(0, 3);

            return (
              <Reveal key={entry.listing.id} delay={Math.min(index, 4) * 0.05}>
                <article
                  id={`listing-${entry.listing.id}`}
                  className={`flex h-full flex-col scroll-mt-28 rounded-2xl border bg-white p-5 ${
                    isTop ? "border-[#E11D48]" : "border-zinc-200"
                  }`}
                >
                  <CategoryArt listing={entry.listing} accent={isTop} />

                  <div className="mt-4 flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-extrabold leading-tight tracking-[-0.02em] text-zinc-900">
                        {entry.listing.name}
                      </h3>
                      <p className="text-sm text-zinc-600">{entry.listing.brand}</p>
                    </div>
                    {isTop && (
                      <span className="shrink-0 rounded-full bg-[#E11D48] px-2 py-1 text-[11px] font-semibold text-white">
                        Top match
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap items-baseline gap-2">
                    <span className="text-lg font-extrabold tabular-nums text-zinc-900">
                      ${entry.listing.price}
                    </span>
                    <span className="tabular-nums text-xs text-zinc-600 line-through">
                      ${entry.listing.originalPrice}
                    </span>
                    <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#BE123C]">
                      {entry.discountPercent}% off
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                    <span className="rounded-full border border-zinc-200 px-2 py-1 text-zinc-700">
                      Grade {entry.listing.grade} · {entry.listing.condition}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 ${
                        entry.listing.verified
                          ? "bg-rose-50 text-[#BE123C]"
                          : "bg-zinc-100 text-zinc-600"
                      }`}
                    >
                      <ShieldCheck aria-hidden="true" className="h-3 w-3" />
                      {entry.listing.verified ? "Verified" : "Unverified"}
                    </span>
                    <span className="rounded-full border border-zinc-200 px-2 py-1 tabular-nums text-zinc-700">
                      {entry.percent}% match
                    </span>
                  </div>

                  {reasoningTags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {reasoningTags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-zinc-100 px-2 py-1 text-[11px] font-semibold text-zinc-600"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      )}
    </section>
  );
}

"use client";

import { useId, useState } from "react";
import { Reveal } from "./Reveal";
import { ListingCard } from "./ListingCard";
import { CATEGORIES, LISTINGS, bestFitListing, fitScore, type Category, type Weights } from "./data";
import { ACCENT, ACCENT_TEXT, BORDER, FG, FOCUS_RING, MUTED, ON_ACCENT_TEXT, PROSE_MD, SURFACE } from "./tokens";

type Filter = "All" | Category;
const FILTERS: Filter[] = ["All", ...CATEGORIES];

/**
 * The product-preview interaction: a real category filter (changes which cards render, not just
 * a reveal/hide of a static set) layered on top of every card's LIVE fit-% badge, which reads off
 * the same `weights` state the Hero's allocator and the Value section both write to. Whichever
 * listing is the current argmax gets a highlighted border and a scrim label, so the grid visibly
 * agrees with the single card the Hero is showing.
 */
export function ProductPreview({ weights }: { weights: Weights }) {
  const [filter, setFilter] = useState<Filter>("All");
  const groupLabelId = useId();
  const bestFitId = bestFitListing(weights).listing.id;

  const visible = filter === "All" ? LISTINGS : LISTINGS.filter((item) => item.category === filter);

  return (
    <section id="match" className="px-6 py-24 sm:px-10 lg:px-16 lg:py-28" style={{ borderTop: `1px solid ${BORDER}` }}>
      <div className="mx-auto max-w-[1400px]">
        <Reveal>
          <p className="text-xs font-semibold uppercase" style={{ letterSpacing: "0.28em", color: ACCENT_TEXT }}>
            Every listing, rescored live
          </p>
          <h2
            className="mt-3 max-w-2xl text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl"
            style={{ fontFamily: "var(--font-display-wide)", color: FG }}
          >
            Five listings, one weighted formula.
          </h2>
          <p id={groupLabelId} className={`mt-4 ${PROSE_MD} text-base font-normal leading-[1.6]`} style={{ color: MUTED }}>
            Filter by category, then go change your priority mix above -- every fit % below
            recomputes from the exact same weights, nothing here is a hardcoded score.
          </p>
        </Reveal>

        <Reveal delay={0.06}>
          <div role="group" aria-labelledby={groupLabelId} className="mt-6 flex flex-wrap gap-2">
            {FILTERS.map((f) => {
              const selected = f === filter;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setFilter(f)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors motion-reduce:transition-none ${FOCUS_RING}`}
                  style={{
                    backgroundColor: selected ? ACCENT : SURFACE,
                    color: selected ? ON_ACCENT_TEXT : MUTED,
                    border: `1px solid ${selected ? ACCENT : BORDER}`,
                  }}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div aria-live="polite" className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {visible.map((item) => (
              <div key={item.id} className="min-w-0">
                <ListingCard item={item} score={fitScore(item, weights)} isCurrentBestFit={item.id === bestFitId} />
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

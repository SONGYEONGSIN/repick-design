"use client";

import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { LISTINGS } from "./data";
import { ListingCard } from "./ListingCard";
import { FOCUS_RING, MUTED_TEXT, STAT_LABEL } from "./theme";
import { useMounted } from "./useMounted";

type Filter = "all" | "verified" | "sale";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All listings" },
  { id: "verified", label: "Verified only" },
  { id: "sale", label: "30%+ off retail" },
];

function matchesFilter(listing: (typeof LISTINGS)[number], filter: Filter): boolean {
  if (filter === "verified") return listing.verified;
  if (filter === "sale") return (listing.retail - listing.priceNow) / listing.retail >= 0.3;
  return true;
}

/**
 * Section 2 \u2014 rich product cards with the full AI-match-reason/grade/verified/discount proof
 * set, plus a functional filter: the chips recompute which cards show in real time (the
 * product-preview interaction type, distinct from the Hero's drag scrubber).
 */
export function ProductPreview() {
  const [filter, setFilter] = useState<Filter>("all");
  const mounted = useMounted();
  const reduceMotion = useReducedMotion();
  const shouldAnimate = mounted && !reduceMotion;
  const visible = useMemo(() => LISTINGS.filter((listing) => matchesFilter(listing, filter)), [filter]);

  return (
    <section id="product-preview" className="border-t border-white/10 px-4 py-24 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={`${STAT_LABEL} ${MUTED_TEXT}`}>Live listings</p>
            <h2
              className="mt-2 text-[clamp(1.75rem,2.6vw+1rem,2.75rem)] font-extrabold tracking-[-0.02em] text-white"
              style={{ fontFamily: "var(--font-display-mono)" }}
            >
              Why the AI picked these
            </h2>
          </div>

          <div role="group" aria-label="Filter listings" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => {
              const active = f.id === filter;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(f.id)}
                  className={[
                    "rounded-full border px-3 py-2 text-[12px] font-semibold transition-colors",
                    active ? "border-transparent bg-rose-600 text-white" : "border-white/15 text-zinc-300 hover:border-white/30",
                    FOCUS_RING,
                  ].join(" ")}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <p aria-live="polite" className={`mt-2 text-xs font-normal ${MUTED_TEXT}`}>
          Showing {visible.length} of {LISTINGS.length} listings.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
          {visible.map((listing, idx) => (
            <motion.div
              key={listing.id}
              initial={shouldAnimate ? { opacity: 0, y: 10 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: Math.min(idx, 4) * 0.05, ease: "easeOut" }}
            >
              <ListingCard listing={listing} />
            </motion.div>
          ))}
        </div>

        {visible.length === 0 ? <p className={`mt-6 text-sm font-normal ${MUTED_TEXT}`}>No listings match this filter right now.</p> : null}
      </div>
    </section>
  );
}

"use client";

import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ProductCard } from "./ProductCard";
import { sortScored, type ScoredListing, type SortKey } from "../data";

interface ProductPreviewProps {
  scored: ScoredListing[];
}

const SORTS: { key: SortKey; label: string }[] = [
  { key: "match", label: "Best match" },
  { key: "discount", label: "Biggest discount" },
  { key: "price", label: "Lowest price" },
];

/**
 * The full pool, laid out as cards whose AI-match-reasoning tags, grade, verification badge and
 * discount all read the same `scored` array the hero already recomputed — a second sort control
 * reorders it three ways without ever touching the search string, so the sort and the search stay
 * two separate, composable handles on one source of truth.
 */
export function ProductPreview({ scored }: ProductPreviewProps) {
  const [sort, setSort] = useState<SortKey>("match");
  const reduceMotion = useReducedMotion();
  const sorted = useMemo(() => sortScored(scored, sort), [scored, sort]);

  return (
    <section className="border-b border-white/10 bg-[#0B0B0F] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 max-w-[516px] lg:mb-10">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#2DD4BF]">
            The full pool
          </p>
          <h2
            style={{ fontFamily: "var(--font-display-grotesk)" }}
            className="mt-3 text-[clamp(1.6rem,5vw,2rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-white lg:text-[clamp(1.9rem,2.6vw,2.4rem)]"
          >
            What the match score is actually counting.
          </h2>
          <p className="mt-4 text-[17px] font-normal leading-[1.6] text-[#A1A1AA]">
            Each tag below is live, not decorative — it brightens the moment
            your search hits it. Open a card to see exactly which words did
            the work and what the seller disclosed about its condition.
          </p>
        </div>

        <div role="group" aria-label="Sort the pool" className="mb-6 flex flex-wrap gap-2">
          {SORTS.map((s) => (
            <button
              key={s.key}
              type="button"
              aria-pressed={sort === s.key}
              onClick={() => setSort(s.key)}
              className={
                "rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold tracking-[0.02em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF] " +
                (sort === s.key
                  ? "border-[#0F766E] bg-[#0F766E] text-white"
                  : "border-white/15 text-[#D4D4D8] hover:border-white/30")
              }
            >
              {s.label}
            </button>
          ))}
        </div>

        <motion.div
          layout={!reduceMotion}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {sorted.map((l) => (
            <motion.div key={l.id} layout={!reduceMotion} className="min-w-0">
              <ProductCard listing={l} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

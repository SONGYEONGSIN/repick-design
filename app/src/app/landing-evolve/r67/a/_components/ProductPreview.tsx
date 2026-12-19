"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Card } from "./Card";
import { sortListings, type Listing, type SortKey } from "../data";

interface ProductPreviewProps {
  filtered: Listing[];
}

const SORTS: { key: SortKey; label: string }[] = [
  { key: "match", label: "Best match" },
  { key: "discount", label: "Biggest discount" },
  { key: "price", label: "Lowest price" },
];

/**
 * The deeper persuasion surface: the same filtered pool as the hero rail, laid out as full cards
 * with the complete AI-match-reason list available on hover/focus and a sort control that
 * reorders the same array three different ways. Nothing here is a second dataset — `filtered` is
 * the one array the whole route shares, just rendered at a size that makes the "why" legible.
 */
export function ProductPreview({ filtered }: ProductPreviewProps) {
  const [sort, setSort] = useState<SortKey>("match");
  const reduceMotion = useReducedMotion();
  const sorted = sortListings(filtered, sort);

  return (
    <section className="border-b border-white/10 bg-[#0B0B0F] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#FDA4AF]">
              Inside the band
            </p>
            <h2
              style={{ fontFamily: "var(--font-display-wide)" }}
              className="mt-3 text-[clamp(1.75rem,5vw,2rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-white lg:text-[clamp(2rem,3vw,2.5rem)]"
            >
              What the match score is actually counting.
            </h2>
            <p className="mt-4 max-w-[493px] text-[16px] font-normal leading-[1.6] text-[#A1A1AA]">
              Every card below carries its reasoning, not just a score. Open
              one to see the exact filters it satisfied — the grade, the
              verification, the discount are the same three signals on
              every listing in repick, in the same order, every time.
            </p>
          </div>

          <div className="lg:col-span-8">
            <div
              role="group"
              aria-label="Sort matching listings"
              className="mb-5 flex flex-wrap gap-2"
            >
              {SORTS.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  aria-pressed={sort === s.key}
                  onClick={() => setSort(s.key)}
                  className={
                    "rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold tracking-[0.02em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDA4AF] " +
                    (sort === s.key
                      ? "border-[#E11D48] bg-[#E11D48] text-white"
                      : "border-white/15 text-[#D4D4D8] hover:border-white/30")
                  }
                >
                  {s.label}
                </button>
              ))}
            </div>

            {sorted.length > 0 ? (
              <motion.div
                layout={!reduceMotion}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2"
              >
                {sorted.map((l) => (
                  <motion.div key={l.id} layout={!reduceMotion}>
                    <Card listing={l} variant="full" />
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <p className="rounded-2xl border border-dashed border-white/15 px-4 py-10 text-center text-[13px] font-normal text-[#A1A1AA]">
                No listings in this band right now. Widen it in the hero above.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

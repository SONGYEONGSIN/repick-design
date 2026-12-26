"use client";

import { motion } from "framer-motion";
import { LISTINGS, TOTAL_LISTINGS, type MatchSummary } from "./data";
import { ListingCard } from "./ListingCard";
import { EYEBROW, MUTED_TEXT, PROSE_WIDTH } from "./tokens";

interface ProductPreviewProps {
  summary: MatchSummary;
}

export function ProductPreview({ summary }: ProductPreviewProps) {
  const matchingIds = new Set(summary.matches.map((l) => l.id));

  return (
    <section
      id="catalog"
      aria-labelledby="preview-heading"
      className="border-t border-[#1C1C24] px-4 py-24 sm:px-6 sm:py-28 lg:px-10"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className={`${EYEBROW} text-[#9A95FF]`}>The full intake pool</p>
            <h2 id="preview-heading" className="mt-2 text-[28px] font-extrabold leading-[1.1] tracking-[-0.02em] text-white sm:text-[32px]">
              Every body your answers can still reach
            </h2>
          </div>
          <p className={`${PROSE_WIDTH} text-[15px] leading-[1.6] text-[#A1A1AA] lg:col-span-5 lg:self-end`}>
            These are the same {TOTAL_LISTINGS} fixed listings the intake above narrows. Dimmed
            photos sit outside at least one of your current answers; everything else still
            qualifies. Open any card for the reasoning behind its grade and its price.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LISTINGS.map((listing, i) => (
            <motion.div
              key={listing.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.32, delay: Math.min(i, 4) * 0.04, ease: "easeOut" }}
            >
              <ListingCard listing={listing} inRange={matchingIds.has(listing.id)} />
            </motion.div>
          ))}
        </div>

        <p className={`mt-6 text-[12.5px] ${MUTED_TEXT}`}>
          {summary.count} of {TOTAL_LISTINGS} currently match every answer you&apos;ve given above.
        </p>
      </div>
    </section>
  );
}

"use client";

import { motion, useReducedMotion } from "framer-motion";
import { criterionLabel, matchReason, type CriterionId, type RankedListing } from "./data";

interface LiveMatchesProps {
  ranked: RankedListing[];
  order: CriterionId[];
  compact?: boolean;
}

/**
 * The hero's live-recomputed proof: a fixed pool of four listings, re-scored and re-sorted on
 * every render from whatever `order` the ranker currently holds. This is rendered directly
 * inside the Hero component's own JSX (see hero.tsx) — never as a sibling section — and the
 * same `ranked`/`order` values are threaded down to the product preview, value section and
 * closing CTA so none of them can drift out of sync with what's shown here.
 */
export function LiveMatches({ ranked, order, compact = false }: LiveMatchesProps) {
  const prefersReducedMotion = useReducedMotion();
  const topLabel = criterionLabel(order[0]);

  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-[15px] font-semibold text-[#111113]">Live matches, for your order</h2>
        <span className="text-[12px] tracking-[0.12em] text-zinc-500">
          TOP PRIORITY&nbsp;·&nbsp;{topLabel.toUpperCase()}
        </span>
      </div>

      <ol className="flex flex-col gap-2">
        {ranked.map((listing) => {
          const reason = matchReason(listing, order);
          const isTop = listing.rank === 1;
          return (
            <motion.li
              key={listing.id}
              layout={!prefersReducedMotion}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 420, damping: 38 }
              }
              className={`rounded-[10px] border px-3 py-2.5 ${
                isTop ? "border-[#047857] bg-[#ECFDF5]" : "border-zinc-200 bg-white"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-semibold text-[#111113]">
                    {listing.name}
                  </p>
                  {!compact && (
                    <p className="truncate text-[12px] text-zinc-500">
                      {listing.type} · {listing.location}
                    </p>
                  )}
                </div>
                <p
                  className="shrink-0 text-[22px] font-extrabold leading-none"
                  style={{ color: isTop ? "#047857" : "#111113" }}
                >
                  {listing.score}
                  <span className="text-[13px] font-semibold text-zinc-500">%</span>
                </p>
              </div>

              <div
                className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100"
                role="img"
                aria-label={`${listing.score} percent match`}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${listing.score}%`,
                    background: isTop ? "#059669" : "#71717A",
                  }}
                />
              </div>

              <p
                className={`mt-1.5 max-w-[22rem] text-[12px] leading-[1.4] ${
                  isTop ? "text-zinc-600" : "text-zinc-500"
                }`}
              >
                <span className="font-semibold text-[#111113]">{listing.score}% match</span> —{" "}
                {reason}.
              </p>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}

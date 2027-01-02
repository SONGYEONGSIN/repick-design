"use client";

import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { sortListings, type Listing, type SortKey } from "../data";
import { ProductCard } from "./ProductCard";

export function ProductPreview({ filtered, tierLabel }: { filtered: Listing[]; tierLabel: string }) {
  const [sortKey, setSortKey] = useState<SortKey>("match");
  const reduceMotion = useReducedMotion();
  const sorted = useMemo(() => sortListings(filtered, sortKey), [filtered, sortKey]);

  return (
    <section className="border-b border-white/10 bg-[#0B0B0F] px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-[clamp(1.5rem,4vw,2.1rem)] font-extrabold tracking-[-0.02em] text-white">
              Every bike at &ldquo;{tierLabel}&rdquo;, the same four checks
            </h2>
            <p className="mt-2 max-w-[493px] text-[16px] font-normal leading-[1.6] text-zinc-300">
              Match score, condition grade, seller verification and the discount off retail —
              checked the same way whether a listing costs $1,350 or $8,190.
            </p>
          </div>

          <div role="group" aria-label="Sort matches" className="flex shrink-0 gap-2">
            {(
              [
                ["match", "Best match"],
                ["discount", "Biggest savings"],
              ] as [SortKey, string][]
            ).map(([key, label]) => {
              const active = sortKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSortKey(key)}
                  aria-pressed={active}
                  className="min-h-[36px] rounded-full border px-3.5 py-2 text-[13px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399]"
                  style={
                    active
                      ? { backgroundColor: "#059669", borderColor: "#059669", color: "#0B0B0F" }
                      : { borderColor: "rgba(255,255,255,0.15)", color: "#D4D4D8" }
                  }
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {sorted.length > 0 ? (
          <motion.div
            layout={!reduceMotion}
            className="mt-8 grid grid-cols-1 gap-4 min-[560px]:grid-cols-2 lg:grid-cols-3"
          >
            {sorted.map((listing) => (
              <motion.div key={listing.id} layout={!reduceMotion} className="min-w-0">
                <ProductCard listing={listing} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <p className="mt-8 rounded-xl border border-dashed border-white/15 px-4 py-8 text-[14px] font-normal text-zinc-400">
            No bikes clear this floor yet. Lower it in the hero above and this grid fills back in.
          </p>
        )}
      </div>
    </section>
  );
}

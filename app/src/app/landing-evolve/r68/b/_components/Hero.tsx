"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ProofRow } from "./ProofRow";
import { discountPercent, type EnrichedListing, type Rollup } from "../data";

interface HeroProps {
  enriched: EnrichedListing[];
  rollup: Rollup;
  count: number;
}

type ProofSort = "match" | "discount";

/**
 * Headline, subhead, the single primary CTA, AND a live proof column — all inside this one
 * component's JSX, nothing proof-bearing deferred to a sibling section. The proof column is built
 * from text rows, not a photo-topped device, specifically to keep the mobile vertical budget small:
 * three rows of inline chips cost far less height than one product photo would, let alone three.
 *
 * Its own interaction (the "Best match" / "Biggest discount" toggle below) is local and separate
 * from the trust dial in the value section further down — reordering which three of the nine
 * listings lead this column is a real `.sort()` over the same shared, dial-derived array, not a
 * swap between two fixed lists.
 */
export function Hero({ enriched, rollup, count }: HeroProps) {
  const reduceMotion = useReducedMotion();
  const [proofSort, setProofSort] = useState<ProofSort>("match");

  const top3 =
    proofSort === "match"
      ? [...enriched].sort((a, b) => b.blended - a.blended).slice(0, 3)
      : [...enriched].sort((a, b) => discountPercent(b) - discountPercent(a)).slice(0, 3);

  return (
    <section className="border-b border-white/10 bg-[#0B0B0F] px-4 pb-12 pt-7 sm:px-6 sm:pt-9 lg:px-10 lg:pb-16 lg:pt-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-9 flex items-center justify-between border-b border-white/10 pb-4 lg:mb-12">
          <span className="text-[14px] font-extrabold tracking-[-0.02em] text-white">repick</span>
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#A1A1AA]">
            Furniture, verified twice
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-7">
            <motion.p
              initial={reduceMotion ? false : { y: 8 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#FBBF24]"
            >
              Two signatures, one listing
            </motion.p>

            <motion.h1
              initial={reduceMotion ? false : { y: 10 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              style={{ fontFamily: "var(--font-display-mono)" }}
              className="mt-3 text-[clamp(2rem,7vw,2.75rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-white lg:text-[clamp(2.75rem,4.4vw,4.25rem)]"
            >
              The grade a seller writes isn&rsquo;t the one we ship.
            </motion.h1>

            <motion.p
              initial={reduceMotion ? false : { y: 10 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mt-4 max-w-[493px] text-[16px] font-normal leading-[1.6] text-[#D4D4D8]"
            >
              Every one of these nine pieces carries its seller&rsquo;s own
              description and a separate inspection from repick. Set how much
              each should count below, and the grade, the ranking and the
              count on this page all recompute from that one setting.
            </motion.p>

            <motion.div
              initial={reduceMotion ? false : { y: 10 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="mt-6 flex flex-wrap items-center gap-4"
            >
              <a
                href="#trust-dial"
                className="inline-flex items-center rounded-full bg-[#B45309] px-5 py-2.5 text-[14px] font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBBF24]"
              >
                Try the trust dial
              </a>
              <p aria-live="polite" className="text-[13px] font-normal text-[#A1A1AA]">
                <span className="font-mono text-[14px] font-extrabold tracking-[0.12em] text-white">
                  {rollup.flipCount}
                </span>{" "}
                of {count} grades move at the current setting
              </p>
            </motion.div>
          </div>

          <div className="min-w-0 lg:col-span-5 lg:border-l lg:border-white/10 lg:pl-10">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
                Three right now
              </h2>
              <div role="group" aria-label="Order the listings shown here" className="flex gap-1.5">
                {(
                  [
                    { key: "match" as const, label: "Best match" },
                    { key: "discount" as const, label: "Biggest discount" },
                  ]
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={proofSort === opt.key}
                    onClick={() => setProofSort(opt.key)}
                    className={
                      "min-h-6 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-[0.02em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBBF24] " +
                      (proofSort === opt.key
                        ? "border-[#B45309] bg-[#B45309] text-white"
                        : "border-white/15 text-[#D4D4D8] hover:border-white/30")
                    }
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-white/10 rounded-2xl border border-white/10 px-4">
              {top3.map((l) => (
                <ProofRow key={l.id} listing={l} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

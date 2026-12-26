"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { PoolResult } from "./data";

interface ClosingCtaProps {
  poolResult: PoolResult;
  totalCount: number;
}

export default function ClosingCta({ poolResult, totalCount }: ClosingCtaProps) {
  const reduceMotion = useReducedMotion();
  const { survivorCount, avgPrice, avgDiscountPct } = poolResult;
  const hasSurvivors = survivorCount > 0;

  return (
    <section className="bg-indigo-700 px-5 py-24 sm:px-8 sm:py-28 lg:px-12">
      <motion.div
        initial={reduceMotion ? { y: 0 } : { y: 16 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-5xl"
      >
        <h2
          className="max-w-2xl font-extrabold tracking-[-0.02em] text-white"
          style={{ fontFamily: "var(--font-display-wide)", fontSize: "clamp(2rem, 1.5rem + 2.4vw, 3.5rem)" }}
        >
          Your shortlist is already built.
        </h2>
        <p className="mt-4 max-w-[492px] font-sans text-base font-normal text-indigo-100" style={{ lineHeight: 1.6 }}>
          This is what&rsquo;s left under the exact rules you set above.
          Loosen one and the count below updates with it.
        </p>

        <div className="mt-10 flex flex-wrap items-end gap-x-10 gap-y-6 border-t border-indigo-500/40 pt-8">
          <div>
            <p className="font-sans text-xs font-bold uppercase tracking-[0.12em] text-indigo-200">
              Pairs ready
            </p>
            <p className="mt-1 font-sans text-4xl font-extrabold tabular-nums tracking-[-0.02em] text-white">
              {survivorCount}
              <span className="text-lg font-bold text-indigo-200"> / {totalCount}</span>
            </p>
          </div>
          <div>
            <p className="font-sans text-xs font-bold uppercase tracking-[0.12em] text-indigo-200">
              Avg. price
            </p>
            <p className="mt-1 font-sans text-4xl font-extrabold tabular-nums tracking-[-0.02em] text-white">
              {hasSurvivors ? `$${avgPrice}` : "—"}
            </p>
          </div>
          <div>
            <p className="font-sans text-xs font-bold uppercase tracking-[0.12em] text-indigo-200">
              Avg. discount
            </p>
            <p className="mt-1 font-sans text-4xl font-extrabold tabular-nums tracking-[-0.02em] text-white">
              {hasSurvivors ? `${avgDiscountPct}%` : "—"}
            </p>
          </div>
        </div>

        <p className="mt-6 font-sans text-sm font-normal text-indigo-100" style={{ lineHeight: 1.6 }}>
          {hasSurvivors
            ? "Everything above cleared every rule you have active right now."
            : "Every pair left the pool under this combination. Turn one rule back off to see what returns."}
        </p>

        <div className="mt-8">
          <a
            href="#dealbreakers"
            className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-sans text-sm font-bold text-indigo-700 transition-colors hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Rerun the rules
            <span aria-hidden="true">&uarr;</span>
          </a>
        </div>
      </motion.div>
    </section>
  );
}

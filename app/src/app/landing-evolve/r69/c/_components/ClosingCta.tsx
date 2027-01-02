"use client";

import { motion, useReducedMotion } from "framer-motion";
import { BATCH_ID } from "../lib/data";

const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34d399]";

export interface ClosingCtaProps {
  estimatedPrice: number;
  percentile: number;
  gradedCount: number;
}

export default function ClosingCta({ estimatedPrice, percentile, gradedCount }: ClosingCtaProps) {
  const reduceMotion = useReducedMotion();
  const complete = gradedCount >= 4;

  return (
    <section className="px-4 py-24 sm:px-6 lg:px-8">
      <motion.div
        initial={reduceMotion ? {} : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: reduceMotion ? 0 : 0.4 }}
        className="mx-auto grid max-w-6xl grid-cols-1 gap-8 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-6 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] sm:p-10"
      >
        <div className="min-w-0">
          <h2 className="max-w-md text-2xl font-extrabold tracking-[-0.02em] text-zinc-50 sm:text-3xl">
            Carry batch {BATCH_ID}&rsquo;s number into your own listing.
          </h2>
          <p className="mt-4 max-w-[31rem] text-base font-normal leading-relaxed text-zinc-400">
            {complete
              ? "All four checks are in. This is the number your unit clears at against this batch — take it straight into a listing."
              : "Finish the remaining checks above and this estimate keeps moving with you, not just while you're on this page."}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#grading"
              className={`min-w-0 rounded-lg bg-[#10b981] px-5 py-3 text-sm font-semibold text-zinc-950 transition-transform duration-200 hover:-translate-y-0.5 ${FOCUS_RING}`}
            >
              Grade your unit now
            </a>
            <a
              href="#ledger"
              className={`min-w-0 rounded-lg border border-zinc-700 px-5 py-3 text-sm font-semibold text-zinc-200 transition-colors duration-200 hover:border-zinc-500 ${FOCUS_RING}`}
            >
              View the live batch ledger
            </a>
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-[#10b981]/40 bg-[#10b981]/5 p-5">
          <p className="text-xs font-normal uppercase tracking-[0.16em] text-zinc-400">
            Your estimate right now
          </p>
          <p className="mt-2 truncate text-4xl font-extrabold tabular-nums tracking-[0.12em] text-zinc-50">
            ${estimatedPrice.toLocaleString("en-US")}
          </p>
          <p className="mt-1 text-sm font-semibold text-[#10b981]">{percentile}th percentile of batch {BATCH_ID}</p>
          <p className="mt-3 text-xs font-normal text-zinc-400">
            Based on {gradedCount} of 4 checks completed above.
          </p>
        </div>
      </motion.div>
    </section>
  );
}

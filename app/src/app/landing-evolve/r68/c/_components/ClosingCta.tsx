"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { BASELINE_AGGREGATE, type Aggregate } from "../data";

/**
 * The closing section restates the SAME `aggregate` object the hero's dial produced — never a
 * hardcoded number — so the derived state stays alive all the way to the final CTA.
 */
export function ClosingCta({
  aggregate,
  tierLabel,
  onReset,
}: {
  aggregate: Aggregate;
  tierLabel: string;
  onReset: () => void;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <section id="closing" className="scroll-mt-24 bg-[#0B0B0F] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
      <motion.div
        initial={reduceMotion ? false : { y: 14 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.45 }}
        className="mx-auto max-w-3xl text-left"
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#34D399]">
          Your floor, still set to &ldquo;{tierLabel}&rdquo;
        </p>
        {aggregate.count > 0 ? (
          <h2 className="mt-3 text-[clamp(1.8rem,5vw,3rem)] font-extrabold leading-[1.08] tracking-[-0.02em] text-white">
            {aggregate.count} of {BASELINE_AGGREGATE.count} bikes clear it right now.
          </h2>
        ) : (
          <h2 className="mt-3 text-[clamp(1.8rem,5vw,3rem)] font-extrabold leading-[1.08] tracking-[-0.02em] text-white">
            Nothing clears this floor yet.
          </h2>
        )}
        <p className="mt-4 max-w-[493px] text-[16px] font-normal leading-[1.6] text-zinc-300">
          Scroll back up and move the dial again — the count above, the radar, the grid and this
          sentence all recompute from the same ten listings. Nothing on this page is a snapshot.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-[14px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399]"
            style={{ backgroundColor: "#059669", color: "#0B0B0F" }}
          >
            Open the {aggregate.count} matches
            <ArrowUpRight aria-hidden className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={onReset}
            className="min-h-[36px] rounded-full border border-white/15 px-4 py-2 text-[13px] font-semibold text-zinc-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399]"
          >
            Reset to &ldquo;Any condition&rdquo;
          </button>
        </div>
      </motion.div>
    </section>
  );
}

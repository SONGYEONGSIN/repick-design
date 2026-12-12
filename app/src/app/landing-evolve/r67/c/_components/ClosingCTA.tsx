"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CURRENT_MONTH_INDEX, PRICE_HISTORY } from "../data";
import type { MonthDerived } from "../lib/priceHistory";
import { formatUsd } from "../lib/priceHistory";

export default function ClosingCTA({ derived }: { derived: MonthDerived }) {
  const reduceMotion = useReducedMotion();
  const current = PRICE_HISTORY[CURRENT_MONTH_INDEX];
  const magnitude = Math.abs(derived.vsCurrentPct);
  const direction = derived.vsCurrentPct < 0 ? "below" : "above";

  return (
    <section
      aria-labelledby="cta-heading"
      className="mx-auto max-w-[1180px] px-4 py-16 sm:px-6 lg:px-8 lg:py-28"
    >
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-7 sm:p-10 lg:p-14">
        <motion.p
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-[11px] font-semibold uppercase tracking-[0.28em] text-teal-300"
        >
          Still set to {derived.label}
        </motion.p>

        <motion.h2
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: "easeOut", delay: reduceMotion ? 0 : 0.05 }}
          id="cta-heading"
          className="mt-4 max-w-[40rem] font-[family-name:var(--font-display-grotesk)] text-[clamp(1.9rem,7vw,2.6rem)] font-extrabold leading-[1.08] tracking-[-0.02em] text-white lg:text-[clamp(2.4rem,4vw,3.4rem)]"
        >
          {derived.isCurrent ? (
            <>You left the handle on today&rsquo;s average — {formatUsd(derived.price)}.</>
          ) : (
            <>
              You left the handle on {derived.label}, {magnitude}% {direction} today&rsquo;s{" "}
              {formatUsd(current.price)} average.
            </>
          )}
        </motion.h2>

        <motion.p
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: "easeOut", delay: reduceMotion ? 0 : 0.1 }}
          className="mt-4 max-w-[31rem] text-[15px] font-normal leading-[1.6] text-zinc-400"
        >
          That position is still live above — scroll up and the same month,
          the same cards, and the same number are exactly where you left them.
        </motion.p>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: "easeOut", delay: reduceMotion ? 0 : 0.15 }}
          className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <motion.a
            href="#hero-heading"
            whileHover={reduceMotion ? undefined : { y: -2 }}
            whileTap={reduceMotion ? undefined : { y: 0, opacity: 0.9 }}
            className="inline-flex items-center justify-center rounded-full bg-teal-400 px-6 py-3 text-[14px] font-semibold text-[#0B0B0F] transition-colors hover:bg-teal-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0B0F]"
          >
            Take me to {derived.label}
          </motion.a>
          <a
            href="#value-heading"
            className="inline-flex items-center justify-center rounded-full border border-white/15 px-6 py-3 text-[14px] font-normal text-zinc-400 transition-colors hover:border-teal-300/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0B0F]"
          >
            See how grading works
          </a>
        </motion.div>
      </div>
    </section>
  );
}

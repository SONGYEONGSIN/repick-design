"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { LISTINGS, topMatch, discountPercent } from "./data";

/**
 * Section 5 — quotes the SAME live derived value the hero's table and the value section
 * compute, not a separate hardcoded number. Change the selection above and this headline
 * changes with it, because it reads from the identical `topMatch()` call over the identical
 * `selectedIds` state.
 */
export function ClosingCta({ selectedIds }: { selectedIds: string[] }) {
  const reduceMotion = useReducedMotion();
  const selected = LISTINGS.filter((l) => selectedIds.includes(l.id));
  const best = topMatch(selected);

  return (
    <section id="closing-cta" className="bg-white px-4 py-16 sm:px-6 lg:px-10">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.4 }}
        className="mx-auto max-w-3xl rounded-3xl border border-zinc-200 bg-zinc-50 px-6 py-10 text-center sm:px-10"
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-teal-700">
          Your comparison, carried forward
        </p>
        <h2
          style={{ fontFamily: "var(--font-display-grotesk)" }}
          className="mt-3 text-[clamp(1.7rem,4.6vw,2.6rem)] font-bold leading-[1.1] tracking-[-0.02em] text-zinc-900"
        >
          {best
            ? `${best.name} is leading your comparison at ${best.match}% match.`
            : "Pick two listings above to find your match."}
        </h2>
        <p className="mx-auto mt-3 max-w-[29rem] text-[15px] font-normal leading-[1.6] text-zinc-600">
          {best
            ? `It's ${discountPercent(best)}% below retail, graded ${best.grade}${
                best.verified ? ", from a verified seller" : ""
              }. Open the listing and bring the rest of your comparison with you.`
            : "Add listings to the hero table above and this section updates with whichever one is actually winning."}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 rounded-full bg-teal-700 px-6 py-3 text-[14px] font-bold text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B5B54]"
          >
            {best ? `Open ${best.name}` : "Back to the comparison"}
            <ArrowRight aria-hidden="true" className="size-4" />
          </a>
          <a
            href="#top"
            className="inline-flex items-center rounded-full border border-zinc-300 px-6 py-3 text-[14px] font-medium text-zinc-700 hover:border-teal-700 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B5B54]"
          >
            Adjust my picks
          </a>
        </div>
      </motion.div>
    </section>
  );
}

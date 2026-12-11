"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { receiptFor, discountPercent, type CheckId } from "./data";

/**
 * Section 5 — quotes the SAME live derived value the hero's receipt and the value section
 * compute. Tick a check above and this headline changes with it, because it reads from the
 * identical `receiptFor()` call over the identical `required` state.
 */
export function ClosingCta({ required }: { required: CheckId[] }) {
  const reduceMotion = useReducedMotion();
  const top = [...receiptFor(required)].sort(
    (a, b) => b.coverage - a.coverage || a.jacket.price - b.jacket.price,
  )[0];

  return (
    <section id="closing-cta" className="bg-white px-4 py-16 sm:px-6 lg:px-10">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.4 }}
        className="mx-auto max-w-3xl rounded-3xl border border-zinc-200 bg-zinc-50 px-6 py-10 text-center sm:px-10"
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-cyan-700">
          Your bar, carried forward
        </p>
        <h2
          style={{ fontFamily: "var(--font-display-mono)" }}
          className="mt-3 text-[clamp(1.7rem,4.6vw,2.6rem)] font-bold leading-[1.1] tracking-[-0.02em] text-zinc-900"
        >
          {top.jacket.name} covers {top.coverage}% of the bar you set.
        </h2>
        <p className="mx-auto mt-3 max-w-[29rem] text-[15px] font-normal leading-[1.6] text-zinc-600">
          It&rsquo;s {discountPercent(top.jacket)}% below retail, graded {top.jacket.grade}
          {top.jacket.verified ? ", from a verified seller" : ""}. Open the listing and
          bring your checklist with you.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 rounded-full bg-cyan-700 px-6 py-3 text-[14px] font-bold text-white hover:bg-cyan-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
          >
            Open {top.jacket.name}
            <ArrowRight aria-hidden="true" className="size-4" />
          </a>
          <a
            href="#top"
            className="inline-flex items-center rounded-full border border-zinc-300 px-6 py-3 text-[14px] font-medium text-zinc-700 hover:border-cyan-700 hover:text-cyan-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
          >
            Adjust my bar
          </a>
        </div>
      </motion.div>
    </section>
  );
}

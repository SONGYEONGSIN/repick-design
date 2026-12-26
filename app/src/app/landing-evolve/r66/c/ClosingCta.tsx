"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { reportFor, discountPercent, RISK_CATEGORIES, type RiskCategory } from "./data";

/**
 * Section 5 — quotes the SAME live derived value the hero's panel and the value section
 * compute. Switch the category above and this headline changes with it, because it reads from
 * the identical `reportFor()` call over the identical `category` state.
 */
export function ClosingCta({ category }: { category: RiskCategory }) {
  const reduceMotion = useReducedMotion();
  const report = reportFor(category);
  const top = report.find((r) => r.clear) ?? report[0];
  const meta = RISK_CATEGORIES.find((c) => c.id === category)!;

  return (
    <section id="closing-cta" className="bg-white px-4 py-16 sm:px-6 lg:px-10">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.4 }}
        className="mx-auto max-w-3xl rounded-3xl border border-zinc-200 bg-zinc-50 px-6 py-10 text-center sm:px-10"
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-sky-700">
          Your category, carried forward
        </p>
        <h2 className="mt-3 text-[clamp(1.7rem,4.6vw,2.6rem)] font-bold leading-[1.1] tracking-[-0.02em] text-zinc-900">
          {top.bag.name} is clear on {meta.label.toLowerCase()}.
        </h2>
        <p className="mx-auto mt-3 max-w-[29rem] text-[15px] font-normal leading-[1.6] text-zinc-600">
          It&rsquo;s {discountPercent(top.bag)}% below retail, graded {top.bag.grade}
          {top.bag.verified ? ", from a verified seller" : ""}. Open the listing and
          bring your selected category with you.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 rounded-full bg-sky-700 px-6 py-3 text-[14px] font-bold text-white hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          >
            Open {top.bag.name}
            <ArrowRight aria-hidden="true" className="size-4" />
          </a>
          <a
            href="#top"
            className="inline-flex items-center rounded-full border border-zinc-300 px-6 py-3 text-[14px] font-medium text-zinc-700 hover:border-sky-700 hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          >
            Try another category
          </a>
        </div>
      </motion.div>
    </section>
  );
}

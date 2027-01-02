"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { rankedSneakers, discountPercent, type Weights } from "./data";

/**
 * Section 5 — quotes the SAME live derived value the hero's sliders and the value section
 * compute, not a separate hardcoded number. Move a slider above and this headline changes with
 * it, because it reads from the identical `rankedSneakers()` call over the identical `weights`.
 */
export function ClosingCta({ weights }: { weights: Weights }) {
  const reduceMotion = useReducedMotion();
  const top = rankedSneakers(weights)[0];

  return (
    <section id="closing-cta" className="bg-[#0B0B0F] px-4 py-16 sm:px-6 lg:px-10">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.4 }}
        className="mx-auto max-w-3xl rounded-3xl border border-zinc-800 bg-zinc-900/60 px-6 py-10 text-center sm:px-10"
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#7ccf00]">
          Your weighting, carried forward
        </p>
        <h2
          style={{ fontFamily: "var(--font-display-grotesk)" }}
          className="mt-3 text-[clamp(1.7rem,4.6vw,2.6rem)] font-bold leading-[1.1] tracking-[-0.02em] text-white"
        >
          {top.sneaker.name} is leading your ranking at {top.score} fit.
        </h2>
        <p className="mx-auto mt-3 max-w-[29rem] text-[15px] font-normal leading-[1.6] text-zinc-400">
          It&rsquo;s {discountPercent(top.sneaker)}% below retail, graded {top.sneaker.grade}
          {top.sneaker.verified ? ", from a verified seller" : ""}. Open the listing and
          bring your weighting with you.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#5ea500] px-6 py-3 text-[14px] font-bold text-[#0B0B0F] hover:bg-[#497d00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7ccf00]"
          >
            Open {top.sneaker.name}
            <ArrowRight aria-hidden="true" className="size-4" />
          </a>
          <a
            href="#top"
            className="inline-flex items-center rounded-full border border-zinc-700 px-6 py-3 text-[14px] font-medium text-zinc-300 hover:border-[#7ccf00] hover:text-[#7ccf00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7ccf00]"
          >
            Adjust my weighting
          </a>
        </div>
      </motion.div>
    </section>
  );
}

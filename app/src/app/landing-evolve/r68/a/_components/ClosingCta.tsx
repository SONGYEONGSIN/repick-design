"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { PoolStats } from "../data";

interface ClosingCtaProps {
  query: string;
  stats: PoolStats;
}

/**
 * The closing line restates the exact `PoolStats` the hero opened with — if the visitor changed
 * the search, this sentence changed with it. Nothing here is a second, hardcoded number standing
 * in for what the rest of the page already computed.
 */
export function ClosingCta({ query, stats }: ClosingCtaProps) {
  const reduceMotion = useReducedMotion();
  const trimmedQuery = query.trim().length > 0 ? query.trim() : "an empty search";

  return (
    <section id="closing" className="scroll-mt-20 bg-[#0B0B0F] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
      <motion.div
        initial={reduceMotion ? false : { y: 14 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.45 }}
        className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-[#121218] p-8 text-center sm:p-12"
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#2DD4BF]">
          Your search, carried through
        </p>
        <h2
          style={{ fontFamily: "var(--font-display-grotesk)" }}
          className="mt-3 text-[clamp(1.75rem,6vw,2.1rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-white lg:text-[clamp(2rem,3vw,2.5rem)]"
        >
          Create your free account.
        </h2>
        <p className="mx-auto mt-4 max-w-[516px] text-[17px] font-normal leading-[1.6] text-[#A1A1AA]">
          “{trimmedQuery}” matched{" "}
          <span className="font-mono font-extrabold tracking-[0.12em] text-white">
            {stats.qualifiedCount} of {stats.total}
          </span>{" "}
          listings at a{" "}
          <span className="font-mono font-extrabold tracking-[0.12em] text-white">{stats.avgMatch}%</span>{" "}
          average fit across the whole pool
          {stats.qualifiedCount > 0 && (
            <>
              , averaging{" "}
              <span className="font-mono font-extrabold tracking-[0.12em] text-white">
                {stats.avgDiscountQualified}%
              </span>{" "}
              off retail with{" "}
              <span className="font-mono font-extrabold tracking-[0.12em] text-white">
                {stats.verifiedShareQualified}%
              </span>{" "}
              seller-verified
            </>
          )}
          . Save it and get the next match the moment it lists.
        </p>

        <a
          href="#top"
          className="mt-7 inline-flex items-center gap-1.5 rounded-full bg-[#0F766E] px-6 py-3 text-[14px] font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
        >
          Create a free account
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </a>
      </motion.div>
    </section>
  );
}

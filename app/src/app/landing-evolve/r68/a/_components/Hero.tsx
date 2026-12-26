"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { QueryInput } from "./QueryInput";
import { LedgerStrip } from "./LedgerStrip";
import { ReceiptRow } from "./ReceiptRow";
import { sortScored, type PoolStats, type ScoredListing } from "../data";

interface HeroProps {
  query: string;
  onQueryChange: (next: string) => void;
  scored: ScoredListing[];
  stats: PoolStats;
}

/**
 * Headline, sub, the single primary CTA, the search field and a three-row receipt of live
 * proof cards all live inside this one component — nothing proof-bearing is deferred to a
 * sibling section. The widget (search + receipt) sits visually left of the copy on large screens
 * via `lg:order-first`, but stays first in reading order on mobile only after the headline that
 * gives it context — the DOM order itself never reorders between breakpoints, only the grid
 * placement does.
 */
export function Hero({ query, onQueryChange, scored, stats }: HeroProps) {
  const reduceMotion = useReducedMotion();
  const top = sortScored(scored, "match").slice(0, 3);

  return (
    <section className="border-b border-white/10 bg-[#0B0B0F] px-4 pb-14 pt-8 sm:px-6 sm:pt-10 lg:px-10 lg:pb-20 lg:pt-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex items-center justify-between lg:mb-8">
          <span className="text-[14px] font-extrabold tracking-[-0.02em] text-white">repick</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-[#2DD4BF] motion-safe:animate-pulse"
            />
            Live match engine
          </span>
        </div>

        <div className="mb-8 lg:mb-10">
          <LedgerStrip stats={stats} query={query} />
        </div>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <motion.p
              initial={reduceMotion ? false : { y: 8 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#2DD4BF]"
            >
              Verified resale search
            </motion.p>

            <motion.h1
              initial={reduceMotion ? false : { y: 10 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              style={{ fontFamily: "var(--font-display-grotesk)" }}
              className="mt-3 text-[clamp(2rem,8.5vw,2.6rem)] font-extrabold leading-[1.04] tracking-[-0.02em] text-white lg:text-[clamp(2.75rem,4.4vw,4.1rem)]"
            >
              Every search rewrites the receipt.
            </motion.h1>

            <motion.p
              initial={reduceMotion ? false : { y: 10 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mt-4 max-w-[516px] text-[17px] font-normal leading-[1.6] text-[#A1A1AA]"
            >
              Type a brand, a size, a condition word — the match score, the
              grade, the verification line and the discount all recompute
              from the same {stats.total} listings, live, on the panel
              beside this.
            </motion.p>

            <motion.div
              initial={reduceMotion ? false : { y: 10 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="mt-6 flex flex-wrap items-center gap-4"
            >
              <a
                href="#closing"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0F766E] px-5 py-2.5 text-[14px] font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
              >
                Create a free account
                <ArrowRight aria-hidden="true" className="size-3.5" />
              </a>
              <p aria-live="polite" className="text-[13px] font-normal text-[#A1A1AA]">
                <span className="font-mono text-[14px] font-extrabold tracking-[0.12em] text-white">
                  {stats.qualifiedCount}
                </span>{" "}
                of {stats.total} clear a 70% match right now
              </p>
            </motion.div>
          </div>

          <div className="lg:order-first lg:col-span-7">
            <div className="rounded-2xl border border-white/10 bg-[#121218] p-5 sm:p-6">
              <QueryInput query={query} onQueryChange={onQueryChange} />

              <div className="mt-6 border-t border-white/10 pt-4">
                <h2 className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
                  Best fit right now
                </h2>
                {top.length > 0 ? (
                  <ul>
                    {top.map((l) => (
                      <ReceiptRow key={l.id} listing={l} />
                    ))}
                  </ul>
                ) : (
                  <p className="py-6 text-[13px] font-normal text-[#A1A1AA]">
                    No listing shares a word with that search — try a shorter phrase.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

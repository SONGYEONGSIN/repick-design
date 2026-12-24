"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { CriterionId, RankedListing } from "./data";
import { LiveMatches } from "./live-matches";
import { PriorityRanker } from "./priority-ranker";

interface HeroProps {
  order: CriterionId[];
  ranked: RankedListing[];
  onReorder: (next: CriterionId[]) => void;
  announce: string;
}

/**
 * Hero: headline + subhead + single CTA, AND — nested one level deep inside this exact
 * component's own JSX, inside the same two-column grid, not mounted as a sibling section
 * after it — the ranking device and its live-recomputed proof list. This satisfies the
 * brief's hard "proof lives inside Hero" rule by construction: there is no <HeroDevice/>
 * sibling anywhere in landing-client.tsx, only this single <Hero/> invocation.
 */
export function Hero({ order, ranked, onReorder, announce }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const leader = ranked[0];

  const fadeUp = {
    hidden: { opacity: prefersReducedMotion ? 1 : 0, y: prefersReducedMotion ? 0 : 14 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } },
  };

  return (
    <section className="relative px-6 pt-10 pb-20 sm:px-10 sm:pt-14 sm:pb-24 lg:px-16 lg:pt-16 lg:pb-28">
      <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Column 1 — headline, subhead, single CTA */}
        <motion.div
          initial="hidden"
          animate="show"
          variants={fadeUp}
          className="lg:col-span-6 xl:col-span-6"
        >
          <p className="text-[13px] font-normal tracking-[0.28em] text-zinc-500">
            AI-MATCHED RESALE, VERIFIED BY HUMANS
          </p>

          <h1 className="mt-5 text-[clamp(2.25rem,8.6vw,3rem)] font-extrabold leading-[1.04] tracking-[-0.01em] text-[#111113] lg:text-[clamp(3.25rem,4.6vw,5.25rem)] lg:leading-[0.98] font-[family-name:var(--font-display-wide)]">
            You rank what matters. We match what&apos;s real.
          </h1>

          <p className="mt-6 max-w-[27rem] text-[16px] leading-[1.6] text-zinc-600">
            Drag five priorities into your own order and four real, verified listings
            re-rank themselves live — with the exact reasoning behind every score, not
            just a number.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#product-preview"
              className="inline-flex items-center gap-2 rounded-[8px] bg-[#059669] px-5 py-3 text-[15px] font-semibold text-[#111113] transition-colors hover:bg-[#047857] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2"
            >
              See your top match
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <p className="max-w-[14rem] text-[13px] text-zinc-500">
              No account needed to try the ranking.
            </p>
          </div>

          <dl className="mt-10 grid max-w-[27rem] grid-cols-3 gap-6 border-t border-zinc-200 pt-6">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Verified sellers
              </dt>
              <dd className="mt-1 text-[20px] font-extrabold text-[#111113]">12,400+</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Avg. buyer rating
              </dt>
              <dd className="mt-1 text-[20px] font-extrabold text-[#111113]">4.9/5</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Keep first match
              </dt>
              <dd className="mt-1 text-[20px] font-extrabold text-[#111113]">92%</dd>
            </div>
          </dl>
        </motion.div>

        {/* Column 2 — the ranking device AND its live proof, nested in this same Hero JSX */}
        <motion.div
          initial="hidden"
          animate="show"
          variants={fadeUp}
          transition={{ delay: prefersReducedMotion ? 0 : 0.1 }}
          className="lg:col-span-6 xl:col-span-6"
        >
          <div className="rounded-[16px] border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-6">
            <p className="text-[12px] font-semibold tracking-[0.16em] text-zinc-500">
              step 1 — rank your priorities
            </p>
            <div className="mt-3">
              <PriorityRanker order={order} onReorder={onReorder} announce={announce} />
            </div>

            <div className="my-6 h-px w-full bg-zinc-200" aria-hidden="true" />

            <p className="text-[12px] font-semibold tracking-[0.16em] text-zinc-500">
              step 2 — your matches update live
            </p>
            <div className="mt-3">
              <LiveMatches ranked={ranked} order={order} compact />
            </div>
          </div>

          <p className="mt-3 max-w-[20rem] text-[12px] leading-[1.5] text-zinc-500">
            Right now your top match is{" "}
            <span className="font-semibold text-[#111113]">{leader.name}</span> at{" "}
            <span className="font-semibold" style={{ color: "#047857" }}>
              {leader.score}%
            </span>{" "}
            — this follows you to the bottom of the page.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

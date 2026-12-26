"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ConditionDial } from "./ConditionDial";
import { RadarChart } from "./RadarChart";
import { RadarLegend } from "./RadarLegend";
import { ProofCard } from "./ProofCard";
import { BASELINE_AGGREGATE, CONDITION_TIERS, sortListings, type Aggregate, type Listing } from "../data";

interface HeroProps {
  tierIndex: number;
  onTierChange: (next: number) => void;
  filtered: Listing[];
  aggregate: Aggregate;
}

/**
 * Headline, subhead, the single primary CTA, the condition-floor dial, its radar readout AND a
 * live rail of proof cards — all inside this one component's JSX, never deferred to a sibling
 * section. The dial is the page's only input; everything else here is `aggregate`/`filtered`,
 * computed once in `page.tsx` and threaded down as props.
 */
export function Hero({ tierIndex, onTierChange, filtered, aggregate }: HeroProps) {
  const reduceMotion = useReducedMotion();
  const tier = CONDITION_TIERS[tierIndex];
  const rail = sortListings(filtered, "match").slice(0, 3);

  return (
    <section className="relative border-b border-white/10 bg-[#0B0B0F] px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-10 lg:pb-16 lg:pt-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-center justify-between lg:mb-10">
          <span className="text-[14px] font-extrabold tracking-[-0.02em] text-white">repick</span>
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-zinc-400">Cycling resale</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 lg:gap-6">
          {/* Spine label — a vertical, rotated caption rather than a horizontal eyebrow line. */}
          <div aria-hidden className="hidden lg:col-span-1 lg:flex lg:items-start lg:justify-center">
            <span
              className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.28em] text-[#34D399]"
              style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
            >
              Verified resale
            </span>
          </div>

          <div className="lg:col-span-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#34D399] lg:hidden">
              Verified resale
            </p>

            <motion.h1
              initial={reduceMotion ? false : { y: 10 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5 }}
              className="mt-3 text-[clamp(2rem,8vw,2.6rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-white lg:text-[clamp(2.8rem,4.6vw,4.4rem)]"
            >
              Set the floor. Watch the whole fleet redraw.
            </motion.h1>

            <motion.p
              initial={reduceMotion ? false : { y: 10 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="mt-3 max-w-[493px] text-[16px] font-normal leading-[1.6] text-zinc-300"
            >
              Most resale sites filter by price. Raise the floor on the right instead, and every
              match score, grade and discount on this page recomputes live from the same ten bikes.
            </motion.p>

            <motion.div
              initial={reduceMotion ? false : { y: 10 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5, delay: 0.14 }}
              className="mt-5 flex flex-wrap items-center gap-4"
            >
              <a
                href="#closing"
                className="inline-flex items-center rounded-full px-5 py-2.5 text-[14px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399]"
                style={{ backgroundColor: "#059669", color: "#0B0B0F" }}
              >
                See what clears your floor
              </a>
              <p aria-live="polite" className="text-[13px] font-normal text-zinc-400">
                <span className="font-mono text-[14px] font-semibold tracking-[0.12em] text-white">
                  {aggregate.count}
                </span>{" "}
                of {BASELINE_AGGREGATE.count} bikes clear &ldquo;{tier.label}&rdquo;
              </p>
            </motion.div>
          </div>

          <div className="lg:col-span-6">
            {/* Dial and radar sit side by side at EVERY width, never stacked — stacking two
                already-tall blocks on mobile is exactly the vertical-budget failure the brief
                warns about, so this grid stays two columns down to 390px and only widens. */}
            <div className="rounded-2xl border border-white/10 bg-[#111117] p-4 sm:p-6">
              <div className="grid grid-cols-[128px_minmax(0,1fr)] gap-3 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-5">
                <div className="min-w-0">
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400 sm:mb-3 sm:text-[11px]">
                    Condition floor
                  </p>
                  <ConditionDial value={tierIndex} onChange={onTierChange} />
                </div>
                <div className="min-w-0 border-l border-white/10 pl-3 sm:pl-5">
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-400 sm:mb-3 sm:text-[11px]">
                    This floor vs. full fleet
                  </p>
                  <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                    <div className="aspect-square w-16 shrink-0 sm:w-[140px] lg:w-[160px]">
                      <RadarChart current={aggregate} baseline={BASELINE_AGGREGATE} />
                    </div>
                    <RadarLegend current={aggregate} baseline={BASELINE_AGGREGATE} />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                Best matches at this floor
              </h2>
              {rail.length > 0 ? (
                <div
                  role="group"
                  aria-label="Top matches at the selected condition floor"
                  className="flex flex-nowrap gap-3 overflow-x-auto overscroll-x-contain pb-1 lg:flex-wrap lg:overflow-x-visible lg:pb-0"
                >
                  {rail.map((l) => (
                    <ProofCard key={l.id} listing={l} />
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-white/15 px-4 py-6 text-[13px] font-normal text-zinc-400">
                  Nothing clears this floor yet — lower it and the rail fills back in.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { AxisId, GradeValue } from "../lib/data";
import RadarChart from "./RadarChart";
import RadarLegend from "./RadarLegend";
import Stepper from "./Stepper";

export interface HeroProps {
  grades: Partial<Record<AxisId, GradeValue>>;
  activeIndex: number;
  onActivate: (index: number) => void;
  onSelect: (axisId: AxisId, value: GradeValue) => void;
  yourValues: Record<AxisId, number>;
  baselineValues: Record<AxisId, number>;
  estimatedPrice: number;
  percentile: number;
  deltaPct: number;
  gradedCount: number;
}

export default function Hero({
  grades,
  activeIndex,
  onActivate,
  onSelect,
  yourValues,
  baselineValues,
  estimatedPrice,
  percentile,
  deltaPct,
  gradedCount,
}: HeroProps) {
  const reduceMotion = useReducedMotion();
  const fadeUp = {
    initial: reduceMotion ? {} : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
  };

  return (
    <section id="grading" className="relative overflow-hidden px-4 pb-24 pt-20 sm:px-6 sm:pt-28 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <motion.p
          {...fadeUp}
          transition={{ duration: reduceMotion ? 0 : 0.4 }}
          className="text-xs font-semibold uppercase tracking-[0.28em] text-[#10b981]"
        >
          Condition ledger — batch 014
        </motion.p>

        <motion.h1
          {...fadeUp}
          transition={{ duration: reduceMotion ? 0 : 0.4, delay: reduceMotion ? 0 : 0.05 }}
          className="mt-5 max-w-3xl text-balance text-[clamp(2rem,5.4vw,3.5rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-zinc-50"
        >
          The grade you set is the price the batch pays back.
        </motion.h1>

        <motion.p
          {...fadeUp}
          transition={{ duration: reduceMotion ? 0 : 0.4, delay: reduceMotion ? 0 : 0.1 }}
          className="mt-5 max-w-[34rem] text-lg font-normal leading-relaxed text-zinc-400"
        >
          Union runs every decommissioned CB-3 Cargo through the same four checks before it lists.
          Work through them below on a unit of your own, and watch where it lands against the
          batch it would actually sell into.
        </motion.p>

        {/* Device panel — THE fix: this outer grid is grid-cols-1 below sm, and only becomes a
            2-column [stepper | radar] layout at sm: and up. The dropped round's bug was this
            exact panel staying 2 columns at 390px; it does not here. */}
        <motion.div
          initial={reduceMotion ? {} : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.5, delay: reduceMotion ? 0 : 0.15 }}
          className="mt-12 grid grid-cols-1 gap-8 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-5 sm:grid-cols-2 sm:gap-10 sm:p-8"
        >
          <div className="min-w-0">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-300">
              Grade this unit
            </h2>
            <p className="mt-1 text-xs font-normal text-zinc-400">
              {gradedCount} of 4 checks complete
            </p>
            <div className="mt-4">
              <Stepper
                grades={grades}
                activeIndex={activeIndex}
                onActivate={onActivate}
                onSelect={onSelect}
              />
            </div>
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-300">
              Your unit vs. the batch
            </h2>
            <div className="mt-4">
              <RadarChart yourValues={yourValues} baselineValues={baselineValues} />
            </div>
            <div className="mt-4">
              <RadarLegend />
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="min-w-0 rounded-xl border border-zinc-800 px-3 py-3">
                <p className="text-xs font-normal uppercase tracking-[0.16em] text-zinc-400">
                  Estimated resale
                </p>
                <p className="mt-1 truncate text-2xl font-extrabold tabular-nums tracking-[0.12em] text-zinc-50">
                  ${estimatedPrice.toLocaleString("en-US")}
                </p>
              </div>
              <div className="min-w-0 rounded-xl border border-zinc-800 px-3 py-3">
                <p className="text-xs font-normal uppercase tracking-[0.16em] text-zinc-400">
                  Vs. batch average
                </p>
                <p className="mt-1 truncate text-2xl font-extrabold tabular-nums tracking-[0.12em] text-[#10b981]">
                  {deltaPct >= 0 ? "+" : ""}
                  {deltaPct}%
                </p>
                <p className="text-xs font-normal text-zinc-400">{percentile}th percentile</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

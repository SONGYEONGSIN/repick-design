"use client";

import { motion, useReducedMotion } from "framer-motion";
import { PiggyBank, ShieldCheck, Target } from "lucide-react";
import { BASELINE_AGGREGATE, type Aggregate } from "../data";

interface Column {
  Icon: typeof Target;
  label: string;
  value: number;
  suffix: string;
  sentence: string;
}

/**
 * The three-part split. Each column reads straight from the SAME `aggregate` object the hero's
 * dial produces and the radar draws — no column recomputes its own number from `filtered`, so
 * there is exactly one place a bug in this math could ever live.
 */
export function ValueSplit({ aggregate, tierLabel }: { aggregate: Aggregate; tierLabel: string }) {
  const reduceMotion = useReducedMotion();

  const columns: Column[] = [
    {
      Icon: Target,
      label: "Match quality",
      value: aggregate.avgMatch,
      suffix: "avg. match",
      sentence: `At "${tierLabel}", the ${aggregate.count} remaining bikes average ${aggregate.avgMatch}% match — versus ${BASELINE_AGGREGATE.avgMatch}% across the full, unfiltered fleet.`,
    },
    {
      Icon: PiggyBank,
      label: "Savings",
      value: aggregate.avgSavings,
      suffix: "off retail",
      sentence: `Raising the floor trades discount for certainty: ${aggregate.avgSavings}% off retail here, down from ${BASELINE_AGGREGATE.avgSavings}% when every condition is in play.`,
    },
    {
      Icon: ShieldCheck,
      label: "Verification",
      value: aggregate.verifiedPct,
      suffix: "seller-verified",
      sentence: `${aggregate.verifiedPct}% of listings at this floor carry a repick verification — the full fleet sits at ${BASELINE_AGGREGATE.verifiedPct}%.`,
    },
  ];

  return (
    <section className="border-b border-white/10 bg-[#0B0B0F] px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <h2 className="max-w-[493px] text-[clamp(1.5rem,4vw,2.1rem)] font-extrabold tracking-[-0.02em] text-white">
          Three numbers that move every time you do
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6">
          {columns.map((col, i) => (
            <motion.div
              key={col.label}
              initial={reduceMotion ? false : { y: 14 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              className="min-w-0 border-t border-white/10 pt-5"
            >
              <col.Icon aria-hidden className="h-5 w-5" style={{ color: "#34D399" }} />
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                {col.label}
              </p>
              <p className="mt-2 flex items-baseline gap-2 font-mono tracking-[0.12em] text-white">
                <span className="text-[2.75rem] font-extrabold leading-none">{col.value}%</span>
                <span className="text-[12px] font-semibold text-zinc-400">{col.suffix}</span>
              </p>
              <p className="mt-3 text-[14.5px] font-normal leading-[1.6] text-zinc-300">
                {col.sentence}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

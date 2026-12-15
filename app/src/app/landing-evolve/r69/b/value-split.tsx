"use client";

import type { ComponentType } from "react";
import { motion } from "framer-motion";
import { Leaf, PiggyBank, Wallet } from "lucide-react";
import { AnimatedNumber } from "./animated-number";
import { formatKg, formatUSD } from "./format";
import type { DerivedTotals } from "./data";
import {
  GHOST_NUMBER_TEXT,
  MUTED_TEXT,
  PROSE_WIDTH_VALUE_INTRO,
  STAT_LABEL,
} from "./tokens";

interface ValueSplitProps {
  isResale: boolean;
  totals: DerivedTotals;
}

interface PillarConfig {
  label: string;
  Icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  value: number;
  format: (n: number) => string;
  context: string;
}

// Three pillars, all fed by the SAME totals object computed once in the shared client wrapper
// (landing-client.tsx) — manipulating the toggle recomputes that object, and every pillar here
// re-renders from it. None of these numbers are hardcoded strings.
export function ValueSplit({ isResale, totals }: ValueSplitProps) {
  const pillars: PillarConfig[] = [
    {
      label: "What you'd pay",
      Icon: Wallet,
      value: totals.totalNow,
      format: formatUSD,
      context: isResale
        ? "The total for all three picks above, at their verified resale price."
        : "The total for all three picks above, at full retail.",
    },
    {
      label: "What you'd keep",
      Icon: PiggyBank,
      value: totals.totalSaved,
      format: formatUSD,
      context: isResale
        ? "The gap between retail and resale, back in your pocket today."
        : "Flip the switch above — this is what that gap is worth.",
    },
    {
      label: "What you'd avoid",
      Icon: Leaf,
      value: totals.co2Avoided,
      format: formatKg,
      context: isResale
        ? "Est. production footprint avoided by buying these three used instead of new."
        : "At retail, this pillar sits at zero — resale is what moves it.",
    },
  ];

  return (
    <section className="bg-white px-4 py-24 sm:px-8 lg:px-14">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <h2
            className="text-2xl text-[#0E1412] sm:text-3xl"
            style={{ fontFamily: "var(--font-display-wide)", fontWeight: 800, letterSpacing: "-0.02em" }}
          >
            One switch, three live numbers.
          </h2>
          <p className={`mt-2 text-[15px] font-normal leading-[1.6] ${MUTED_TEXT} ${PROSE_WIDTH_VALUE_INTRO}`}>
            {isResale
              ? "This is what three verified picks cost instead of retail — recalculated the moment you flipped the switch above."
              : "Flip the switch above. Every number below is live, not a preview."}
          </p>
        </motion.div>

        <div className="mt-10 grid divide-y divide-zinc-200 border-y border-zinc-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {pillars.map((pillar, index) => (
            <Pillar key={pillar.label} {...pillar} delay={index * 0.08} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Pillar({
  label,
  Icon,
  value,
  format,
  context,
  delay,
}: PillarConfig & { delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, ease: "easeOut", delay }}
      className="relative overflow-hidden px-1 py-8 first:pt-0 sm:px-8 sm:py-0 sm:first:pl-0 sm:last:pr-0"
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -right-1 -top-3 select-none text-[5rem] leading-none sm:text-[6rem] ${GHOST_NUMBER_TEXT}`}
        style={{ fontFamily: "var(--font-display-wide)", fontWeight: 800 }}
      >
        {Math.round(value)}
      </span>

      <div className="relative sm:py-10">
        <Icon className="h-5 w-5 text-[#0C7C72]" aria-hidden={true} />
        <p className={`mt-3 ${STAT_LABEL} text-zinc-600`}>{label}</p>
        <AnimatedNumber
          value={value}
          format={format}
          className="mt-1 block text-3xl font-extrabold tabular-nums text-[#0E1412]"
        />
        <p className="mt-2 max-w-[300px] text-[13px] font-normal leading-[1.6] text-zinc-600">
          {context}
        </p>
      </div>
    </motion.div>
  );
}

"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Gauge, ShieldCheck, Sparkles } from "lucide-react";
import { criterionLabel, type CriterionId, type RankedListing } from "./data";

interface ValueSectionProps {
  ranked: RankedListing[];
  order: CriterionId[];
}

const panelFade = (reduceMotion: boolean | null, delay: number) => ({
  initial: { opacity: reduceMotion ? 1 : 0, y: reduceMotion ? 0 : 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" } as const,
  transition: { duration: 0.5, delay: reduceMotion ? 0 : delay, ease: [0.16, 1, 0.3, 1] as const },
});

export function ValueSection({ ranked, order }: ValueSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const leader = ranked[0];
  const topLabel = criterionLabel(order[0]);

  return (
    <section
      id="how-it-works"
      className="bg-[#FAFAFA] px-6 py-24 sm:px-10 lg:px-16 lg:py-28"
    >
      <div className="mx-auto max-w-[1200px]">
        <p className="text-[13px] font-normal tracking-[0.28em] text-zinc-600">
          WHAT YOU GET
        </p>
        <h2 className="mt-4 max-w-[30rem] text-[clamp(1.75rem,5vw,2.5rem)] font-extrabold leading-[1.05] tracking-[-0.01em] text-[#111113] font-[family-name:var(--font-display-wide)]">
          Three reasons the ranking isn&apos;t decoration
        </h2>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <motion.div
            {...panelFade(prefersReducedMotion, 0)}
            className="rounded-[16px] border border-zinc-200 bg-white p-7"
          >
            <span
              className="flex h-10 w-10 items-center justify-center rounded-[10px]"
              style={{ background: "#ECFDF5" }}
            >
              <Gauge className="h-5 w-5" style={{ color: "#047857" }} aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-[17px] font-semibold text-[#111113]">
              Your ranking, your rules
            </h3>
            <p className="mt-2 max-w-[20rem] text-[14px] leading-[1.6] text-zinc-500">
              Every drag recomputes a real weighted score across four verified
              listings — nothing waits for a click, and nothing is precomputed
              for show.
            </p>
            {/* Live echo: reads the exact same ranked/order state as the hero —
                this is not a hardcoded restatement. */}
            <p className="mt-4 max-w-[20rem] rounded-[10px] bg-zinc-50 px-3 py-2.5 text-[13px] leading-[1.5] text-zinc-600">
              Right now:{" "}
              <span className="font-semibold text-[#111113]">{leader.name}</span> leads at{" "}
              <span className="font-semibold" style={{ color: "#047857" }}>
                {leader.score}%
              </span>{" "}
              because {topLabel} is your #1 priority.
            </p>
          </motion.div>

          <motion.div
            {...panelFade(prefersReducedMotion, 0.08)}
            className="rounded-[16px] border border-zinc-200 bg-white p-7"
          >
            <span
              className="flex h-10 w-10 items-center justify-center rounded-[10px]"
              style={{ background: "#ECFDF5" }}
            >
              <ShieldCheck className="h-5 w-5" style={{ color: "#047857" }} aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-[17px] font-semibold text-[#111113]">
              Every listing, graded by hand
            </h3>
            <p className="mt-2 max-w-[20rem] text-[14px] leading-[1.6] text-zinc-500">
              A repick inspector checks frame, drivetrain and brakes in person
              before a grade ships — A, B or C, never seller-assigned.
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {["A — like new", "B — light wear", "C — needs care"].map((grade) => (
                <li
                  key={grade}
                  className="rounded-full border border-zinc-200 px-2.5 py-1 text-[11px] font-semibold text-zinc-600"
                >
                  {grade}
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            {...panelFade(prefersReducedMotion, 0.16)}
            className="rounded-[16px] border border-zinc-200 bg-white p-7"
          >
            <span
              className="flex h-10 w-10 items-center justify-center rounded-[10px]"
              style={{ background: "#ECFDF5" }}
            >
              <Sparkles className="h-5 w-5" style={{ color: "#047857" }} aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-[17px] font-semibold text-[#111113]">
              Sellers verified before they list
            </h3>
            <p className="mt-2 max-w-[20rem] text-[14px] leading-[1.6] text-zinc-500">
              ID, payout history and prior sale ratings are checked before a
              listing goes live — the badge means something happened, not
              that someone claimed it did.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

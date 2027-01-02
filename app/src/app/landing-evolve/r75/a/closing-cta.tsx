"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { payout, totalDeduction, type SampleItem } from "./data";

export function ClosingCta({ selected }: { selected: SampleItem }) {
  const reduceMotion = useReducedMotion();
  const final = payout(selected);
  const deducted = totalDeduction(selected);

  return (
    <section className="px-6 py-24 sm:px-10 lg:px-16 lg:py-32" aria-labelledby="closing-heading">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="min-w-0 lg:col-span-7">
            <div className="flex items-baseline gap-3">
              <span aria-hidden className="font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#A78BFA]">
                05
              </span>
              <p className="text-xs font-semibold tracking-[0.28em] text-[#A78BFA] uppercase">
                Your turn
              </p>
            </div>
            <h2
              id="closing-heading"
              className="mt-4 font-[family-name:var(--font-display-grotesk)] text-[clamp(2rem,5vw,3.25rem)] leading-[1.05] font-extrabold tracking-[-0.02em] text-white"
            >
              Run the real version with your own photo.
            </h2>
            <p className="mt-5 max-w-[34rem] text-lg leading-[1.6] text-[#D4D4D8]">
              The sample above is still set to the {selected.name.toLowerCase()} you picked. A real
              intake photo gets the exact same read — grade, deductions, and a number you can trust
              before you ship anything.
            </p>
            <a
              href="#drop-zone-frame"
              className="mt-8 inline-flex items-center gap-2 rounded-[4px] bg-[#8B5CF6] px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-[#A78BFA] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA]"
            >
              Try a different sample
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          </div>

          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: reduceMotion ? 0.01 : 0.4, ease: "easeOut" }}
            className="min-w-0 rounded-[8px] border border-white/10 bg-[#16161C] p-6 lg:col-span-5"
          >
            <p className="text-xs tracking-[0.16em] text-[#A1A1AA] uppercase">Still on screen</p>
            <p className="mt-2 text-base font-semibold text-white">{selected.name}</p>
            <p className="text-sm text-[#A1A1AA]">{selected.kind}</p>
            <div className="mt-4 flex items-center gap-3">
              <span className="inline-flex size-10 items-center justify-center rounded-[4px] bg-[#8B5CF6] text-base font-extrabold text-black">
                {selected.grade}
              </span>
              <span className="text-sm text-[#D4D4D8]">{selected.gradeNote}</span>
            </div>
            <div className="mt-5 flex items-end justify-between border-t border-white/10 pt-4">
              <p className="text-xs tracking-[0.12em] text-[#A1A1AA] uppercase">
                After <span className="tabular-nums text-[#A78BFA]">−${deducted}</span>
              </p>
              <p className="tabular-nums text-3xl font-extrabold text-white">${final}</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

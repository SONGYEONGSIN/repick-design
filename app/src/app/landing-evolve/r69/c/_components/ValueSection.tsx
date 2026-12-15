"use client";

import { motion, useReducedMotion } from "framer-motion";
import { BATCH_ID } from "../lib/data";

export interface ValueSectionProps {
  estimatedPrice: number;
  percentile: number;
  deltaPct: number;
  gradedCount: number;
}

const CARDS = [
  {
    title: "Four checks, scored apart",
    body: "Battery, frame, drivetrain, electrical — each one gets its own grade. A unit with a tired pack but a clean frame doesn't get averaged into one misleading star rating.",
  },
  {
    title: "Weighed against the batch, live",
    body: "Your unit's shape on the radar sits on the same axes as the batch average the moment you pick a grade — not after you submit the form, and not as a separate report.",
  },
  {
    title: "The number moves before you commit",
    body: "The estimate above updates with every check you finish, and it is still the number waiting for you at the end — nothing here resets once you scroll past it.",
  },
];

export default function ValueSection({
  estimatedPrice,
  percentile,
  deltaPct,
  gradedCount,
}: ValueSectionProps) {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden px-4 py-24 sm:px-6 lg:px-8">
      <div className="relative mx-auto flex max-w-6xl items-start justify-between gap-6">
        <h2 className="max-w-xl text-2xl font-extrabold tracking-[-0.02em] text-zinc-50 sm:text-3xl">
          What moves when you move the stepper
        </h2>
        {/* Ghost figure number — editorial flourish, hidden below sm so it never has to share
            cramped vertical space with the headline on a 390px column. */}
        <p
          aria-hidden
          className="hidden shrink-0 select-none text-[6rem] font-extrabold leading-none tracking-[-0.02em] text-zinc-400 sm:block sm:text-[7rem]"
        >
          {BATCH_ID}
        </p>
      </div>

      <div className="relative mx-auto mt-10 max-w-6xl">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {CARDS.map((card, index) => (
            <motion.div
              key={card.title}
              initial={reduceMotion ? {} : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: reduceMotion ? 0 : 0.4, delay: reduceMotion ? 0 : index * 0.08 }}
              className="min-w-0 rounded-xl border border-zinc-800 bg-zinc-950/60 p-5"
            >
              <h3 className="text-base font-semibold text-zinc-50">{card.title}</h3>
              <p className="mt-2 text-sm font-normal leading-relaxed text-zinc-400">{card.body}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={reduceMotion ? {} : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: reduceMotion ? 0 : 0.4, delay: reduceMotion ? 0 : 0.26 }}
          className="mt-6 flex min-w-0 flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-[#10b981]/40 bg-[#10b981]/5 px-5 py-4"
        >
          <p className="text-sm font-normal text-zinc-300">
            Right now, with {gradedCount} of 4 checks in:
          </p>
          <p className="text-lg font-extrabold tabular-nums tracking-[0.12em] text-zinc-50">
            ${estimatedPrice.toLocaleString("en-US")}
          </p>
          <p className="text-sm font-semibold tabular-nums text-[#10b981]">
            {deltaPct >= 0 ? "+" : ""}
            {deltaPct}% vs. batch · {percentile}th percentile
          </p>
        </motion.div>
      </div>
    </section>
  );
}

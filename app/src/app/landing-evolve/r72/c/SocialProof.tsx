"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ACCENT_TEXT, EYEBROW, BORDER_CLASS, SURFACE_CLASS } from "./tokens";

const STORIES = [
  {
    id: "s1",
    quote:
      "Maya sent in two blazers she'd outgrown and walked out with a tailored coat — plus eleven dollars back.",
    meta: "Maya R. · Chicago",
  },
  {
    id: "s2",
    quote:
      "Devon's three-item trade covered a full pair of boots with six dollars to spare, no extra charge at checkout.",
    meta: "Devon K. · Austin",
  },
  {
    id: "s3",
    quote:
      "One wool coat from Priya's closet was enough to cover a scarf and a shirt, and she still came out ahead.",
    meta: "Priya S. · Seattle",
  },
] as const;

const STATS = [
  { id: "st1", value: "4,312", label: "trades logged this season" },
  { id: "st2", value: "$186", label: "average payout per trade-in" },
  { id: "st3", value: "58%", label: "average discount off retail" },
] as const;

export function SocialProof() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="bg-[#0B0B0F] px-4 py-16 sm:px-8 sm:py-24 lg:px-14 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <motion.p
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
          className={`${EYEBROW} ${ACCENT_TEXT}`}
        >
          From the trade window
        </motion.p>
        <motion.h2
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="mt-4 max-w-2xl text-[clamp(1.7rem,4vw,2.6rem)] font-bold leading-[1.1] tracking-[-0.02em] text-white"
          style={{ fontFamily: "var(--font-display-grotesk)" }}
        >
          Real trades, logged exactly like yours will be.
        </motion.h2>

        <ul className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {STORIES.map((story, index) => (
            <motion.li
              key={story.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.4, delay: prefersReducedMotion ? 0 : index * 0.08 }}
              className={`min-w-0 rounded-2xl border ${BORDER_CLASS} ${SURFACE_CLASS} p-6`}
            >
              <p className="text-[15px] leading-[1.6] text-white">{story.quote}</p>
              <p className="mt-4 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">{story.meta}</p>
            </motion.li>
          ))}
        </ul>

        <dl className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {STATS.map((stat) => (
            <div key={stat.id} className={`min-w-0 rounded-2xl border ${BORDER_CLASS} p-5`}>
              <dt className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">{stat.label}</dt>
              <dd className={`mt-2 text-[26px] font-bold tabular-nums ${ACCENT_TEXT}`}>{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

"use client";

import { motion } from "framer-motion";
import { COLOR } from "./theme";
import { TRACKED_DAYS, TOGGLE_IDS } from "./data";

type Part = { ghost: string; heading: string; body: string };

const PARTS: Part[] = [
  {
    ghost: String(TRACKED_DAYS),
    heading: "Thirty days of real history",
    body: "Each cell in the heatmap is one recorded day for this exact listing — a logged price and a logged inspection result, not a rolled-up average standing in for the month.",
  },
  {
    ghost: `0${TOGGLE_IDS.length}`,
    heading: "Three switches, one answer",
    body: "You decide which criteria are non-negotiable. Flip a switch and every day on the board is re-checked against your current combination, instantly.",
  },
  {
    ghost: "1:1",
    heading: "One rule, no exceptions",
    body: "A day passes only when every criterion you've switched on is met that day. No manual overrides, no separate score for a 'good enough' day.",
  },
];

/**
 * "Value, in 3 parts" — editorial texture via ghost numerals. Each numeral is coloured
 * `COLOR.muted` (#A1A1AA on #0B0B0F, 7.66:1), not dimmed with opacity, so axe's colour-contrast
 * check (which treats this as any other visible text node, `aria-hidden` or not) sees the same
 * number the eye does. Sized and weighted as a label (32px/500-ish via font-semibold at a modest
 * size) rather than a competing headline, per the brief's guidance on oversized decorative type.
 */
export function ValueSection() {
  return (
    <section className="px-4 py-14 sm:px-6 lg:px-10 lg:py-20" aria-labelledby="value-heading">
      <div className="mx-auto max-w-6xl">
        <p className="text-[11px] font-semibold" style={{ color: COLOR.muted, letterSpacing: "0.28em" }}>
          THE METHOD
        </p>
        <h2 id="value-heading" className="mt-2 max-w-[27rem] text-2xl font-extrabold lg:text-3xl" style={{ color: COLOR.fg, letterSpacing: "-0.02em" }}>
          Why a calendar, not a score
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6">
          {PARTS.map((part, i) => (
            <motion.div
              key={part.heading}
              className="min-w-0"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
            >
              <p
                aria-hidden="true"
                className="select-none text-[2rem] font-semibold tabular-nums"
                style={{ color: COLOR.muted, letterSpacing: "0.12em" }}
              >
                {part.ghost}
              </p>
              <h3 className="mt-2 text-base font-semibold" style={{ color: COLOR.fg }}>
                {part.heading}
              </h3>
              <p className="mt-2 max-w-[27rem] text-sm leading-relaxed" style={{ color: COLOR.fgSoft }}>
                {part.body}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

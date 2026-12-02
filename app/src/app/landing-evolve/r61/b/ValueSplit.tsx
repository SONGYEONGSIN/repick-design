"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Gauge, ShieldCheck, Store } from "lucide-react";
import { COLOR } from "./theme";

type ValueSplitProps = {
  earnedCount: number;
  confidenceScore: number;
  totalStages: number;
};

const COLUMNS = [
  {
    id: "buyers",
    Icon: Gauge,
    title: "For buyers",
    body: (p: ValueSplitProps) =>
      `You see the same scrub the seller dragged. Right now this listing has cleared ${p.earnedCount} of ${p.totalStages} stages — that's where its ${p.confidenceScore}% price confidence comes from, not a seller's word.`,
  },
  {
    id: "sellers",
    Icon: ShieldCheck,
    title: "For sellers",
    body: (p: ValueSplitProps) =>
      `Every stage you clear is locked in permanently for the session — pulling the scrub back to recheck an earlier step never erases a badge you already earned.`,
  },
  {
    id: "marketplace",
    Icon: Store,
    title: "For repick",
    body: (p: ValueSplitProps) =>
      `The ${p.confidenceScore}% price confidence shown above is computed the same way on every listing in the catalogue — a fixed pipeline, graded the same way twice.`,
  },
] as const;

export function ValueSplit({ earnedCount, confidenceScore, totalStages }: ValueSplitProps) {
  const reduce = useReducedMotion();
  const props: ValueSplitProps = { earnedCount, confidenceScore, totalStages };

  return (
    <section className="relative px-4 py-16 sm:px-6 lg:px-10 lg:py-28" style={{ backgroundColor: COLOR.surface }}>
      <div className="mx-auto max-w-6xl">
        <p className="text-xs font-semibold" style={{ color: COLOR.muted, letterSpacing: "0.28em" }}>
          WHY A RATCHET, NOT A SLIDER
        </p>
        <h2
          className="mt-2 max-w-[640px] text-3xl font-extrabold sm:text-4xl"
          style={{ color: COLOR.fg, letterSpacing: "-0.02em" }}
        >
          One scrub, three ways it pays off.
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:mt-14">
          {COLUMNS.map((col, i) => (
            <motion.div
              key={col.id}
              initial={reduce ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: reduce ? 0 : i * 0.08, ease: "easeOut" }}
              className="rounded-2xl p-6"
              style={{ backgroundColor: COLOR.surfaceAlt, border: `1px solid ${COLOR.border}` }}
            >
              <col.Icon size={20} aria-hidden="true" style={{ color: COLOR.accentTint }} />
              <h3 className="mt-4 text-lg font-semibold" style={{ color: COLOR.fg }}>
                {col.title}
              </h3>
              <p
                className="mt-2 max-w-[320px] text-sm leading-relaxed"
                style={{ color: COLOR.fgSoft, lineHeight: 1.6 }}
              >
                {col.body(props)}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

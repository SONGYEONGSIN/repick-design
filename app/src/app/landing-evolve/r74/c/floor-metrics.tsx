"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ClipboardCheck, Clock, Link2 } from "lucide-react";
import { ACCENT, EYEBROW, INK, MUTED_BODY, STAT_LABEL } from "./tokens";

const STATS = [
  {
    icon: ClipboardCheck,
    value: "6,114",
    label: "Pairs graded this quarter",
  },
  {
    icon: Clock,
    value: "48 hrs",
    label: "Average intake-to-listed time",
  },
  {
    icon: Link2,
    value: "5 steps",
    label: "Provenance chain per verified pair",
  },
];

export function FloorMetrics() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="border-t border-zinc-200 bg-zinc-50 px-4 py-16 sm:px-8 sm:py-20 lg:px-14">
      <div className="mx-auto max-w-6xl">
        <p className={EYEBROW} style={{ color: ACCENT }}>
          Floor metrics
        </p>
        <h2
          className="mt-3 max-w-xl text-[clamp(1.4rem,1.1rem+1vw,1.9rem)] font-extrabold tracking-[-0.02em]"
          style={{ color: INK }}
        >
          The rubric holds. The figures move every quarter.
        </h2>

        <motion.dl
          className="fm-reveal mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.4 }}
        >
          {STATS.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-zinc-200 bg-white p-5">
              <dt className={`${STAT_LABEL} flex items-center gap-2 ${MUTED_BODY}`}>
                <stat.icon className="h-3.5 w-3.5" style={{ color: ACCENT }} aria-hidden="true" />
                {stat.label}
              </dt>
              <dd className="mt-2 text-3xl font-extrabold" style={{ color: INK }}>
                {stat.value}
              </dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}

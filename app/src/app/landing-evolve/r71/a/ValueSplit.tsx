"use client";

import { motion, useReducedMotion } from "framer-motion";
import { catalogStats, items } from "./data";
import { CAPTION, EYEBROW, FOLIO, PROSE_MEASURE, TOGGLE_TRACK, WEIGHT_EMPHASIS } from "./styles";

type ValueSplitProps = {
  inspectionIncluded: boolean;
  onToggle: (next: boolean) => void;
};

export default function ValueSplit({ inspectionIncluded, onToggle }: ValueSplitProps) {
  const reduceMotion = useReducedMotion();
  const stats = catalogStats(inspectionIncluded);

  const tiles = [
    {
      label: "Avg. verified condition",
      value: Math.round(stats.avgScore),
      suffix: "/100",
    },
    {
      label: "Avg. price adjustment",
      value: stats.avgDiscount.toFixed(0),
      suffix: "%",
    },
    {
      label: "Certified listings today",
      value: stats.certifiedCount,
      suffix: ` / ${items.length}`,
    },
  ];

  return (
    <section id="value" className="border-t border-white/10 bg-white/[0.015]">
      <div className="mx-auto max-w-[1180px] px-4 py-24 sm:px-6 lg:px-8">
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className={EYEBROW}>Value</p>
            <h2 className="mt-3 font-[family-name:var(--font-display-wide)] text-[clamp(1.9rem,4.5vw,2.75rem)] font-extrabold tracking-[-0.02em] text-white">
              Flip the switch sellers don&apos;t.
            </h2>
            <p className={`mt-4 text-base leading-[1.6] text-zinc-400 ${PROSE_MEASURE}`}>
              Toggle inspection off and these three numbers show what a
              seller-only listing would tell you. Toggle it on and they show
              what repick actually found — the same switch every figure below
              answers to.
            </p>
          </div>
          <p className={FOLIO}>03</p>
        </div>

        <div className="mt-8 flex items-center gap-4">
          <button
            type="button"
            role="switch"
            aria-checked={inspectionIncluded}
            aria-label="Include repick's inspection in the figures below"
            onClick={() => onToggle(!inspectionIncluded)}
            className={`${TOGGLE_TRACK} ${inspectionIncluded ? "bg-[#E11D48]" : "bg-white/10"}`}
          >
            <span
              aria-hidden="true"
              className={`inline-block h-6 w-6 translate-x-1 rounded-full bg-white shadow transition-transform duration-150 ${
                inspectionIncluded ? "translate-x-[26px]" : "translate-x-1"
              }`}
            />
          </button>
          <span className={`text-sm ${WEIGHT_EMPHASIS} text-white`}>
            {inspectionIncluded ? "Showing repick-inspected figures" : "Showing seller-only figures"}
          </span>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {tiles.map((tile) => (
            <motion.div
              key={tile.label}
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.35 }}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
            >
              <p className={CAPTION}>{tile.label}</p>
              <p className="mt-2 flex items-baseline gap-1 tabular-nums tracking-[0.12em] text-4xl font-extrabold text-white">
                {tile.value}
                <span className="text-lg font-semibold text-zinc-400">{tile.suffix}</span>
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

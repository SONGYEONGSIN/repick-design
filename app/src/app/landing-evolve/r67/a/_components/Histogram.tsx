"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { Bucket } from "../data";

interface HistogramProps {
  buckets: Bucket[];
}

/**
 * The secondary readout next to the slider: how the already-filtered listings distribute across
 * six equal sub-ranges of the current band. It never drives anything — it only redraws when the
 * slider's own min/max change — so it can't be mistaken for the hero device itself. Bars animate
 * height via `scaleY` (a transform, not the `height` property) so reduced-motion users still see
 * the correct final bars with no animated property at all.
 */
export function Histogram({ buckets }: HistogramProps) {
  const maxCount = Math.max(1, ...buckets.map((b) => b.count));
  const reduceMotion = useReducedMotion();

  return (
    <div>
      <div
        role="img"
        aria-label={`Distribution of matching listings across the selected band: ${buckets
          .map((b) => `${b.label}, ${b.count} listing${b.count === 1 ? "" : "s"}`)
          .join("; ")}.`}
        className="flex h-24 items-end gap-1.5"
      >
        {buckets.map((b, i) => (
          <div key={i} aria-hidden="true" className="flex h-full flex-1 flex-col items-stretch justify-end">
            <div className="flex flex-1 items-end">
              <motion.div
                className="w-full origin-bottom rounded-t-[3px] bg-[#E11D48] motion-reduce:transition-none"
                initial={false}
                animate={{ scaleY: Math.max(b.count / maxCount, b.count > 0 ? 0.06 : 0.02) }}
                transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 26 }}
                style={{ height: "100%" }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-1.5">
        {buckets.map((b, i) => (
          <div key={i} className="flex-1 text-center">
            <span className="block font-mono text-[11px] font-semibold tracking-[0.12em] text-white">
              {b.count}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[10px] font-normal text-[#A1A1AA]">
        <span>{buckets[0]?.label.split("–")[0]}</span>
        <span>{buckets[buckets.length - 1]?.label.split("–")[1]}</span>
      </div>
    </div>
  );
}

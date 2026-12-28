"use client";

import { useState } from "react";
import { FOCUS_RING } from "./ui";

// Small, secondary trend indicator — NOT the page's dominant visualization (the timeline list
// below is). Deterministic bar heights from real per-day counts; crosshair-style tooltip on
// hover AND focus (keyboard-reachable, per the brief's a11y requirement for chart tooltips).
export function Sparkline({
  days,
  counts,
  dayLabels,
}: {
  days: readonly string[];
  counts: number[];
  dayLabels: string[];
}) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const max = Math.max(1, ...counts);

  return (
    <div className="relative">
      <div className="flex h-12 items-end gap-[3px]" role="img" aria-label={`Events per day, last ${days.length} days`}>
        {counts.map((count, idx) => {
          const heightPct = Math.max(6, Math.round((count / max) * 100));
          const isActive = activeIdx === idx;
          return (
            <button
              key={days[idx]}
              type="button"
              onMouseEnter={() => setActiveIdx(idx)}
              onMouseLeave={() => setActiveIdx((cur) => (cur === idx ? null : cur))}
              onFocus={() => setActiveIdx(idx)}
              onBlur={() => setActiveIdx((cur) => (cur === idx ? null : cur))}
              className={`group flex h-full flex-1 items-end rounded-sm ${FOCUS_RING}`}
              aria-label={`${dayLabels[idx]}: ${count} event${count === 1 ? "" : "s"}`}
            >
              <span
                className={`w-full rounded-[2px] transition-colors motion-reduce:transition-none ${
                  isActive ? "bg-blue-600" : "bg-zinc-200 group-hover:bg-blue-300"
                }`}
                style={{ height: `${heightPct}%` }}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
      <div className="mt-1.5 h-4 text-[11px] tabular-nums text-zinc-500" aria-hidden="true">
        {activeIdx !== null ? (
          <span>
            {dayLabels[activeIdx]} · {counts[activeIdx]} event{counts[activeIdx] === 1 ? "" : "s"}
          </span>
        ) : (
          <span className="text-zinc-500">Hover or focus a bar for its count</span>
        )}
      </div>
    </div>
  );
}

"use client";

import { useRef, useState } from "react";
import { LATENCY_SERIES } from "./data";
import { FOCUS_RING_INSET } from "./focus";

const MAX_MS = Math.max(...LATENCY_SERIES.map((d) => d.ms));
const MIN_MS = Math.min(...LATENCY_SERIES.map((d) => d.ms));
const AVG_MS = Math.round(LATENCY_SERIES.reduce((sum, d) => sum + d.ms, 0) / LATENCY_SERIES.length);
const DEFAULT_INDEX = LATENCY_SERIES.length - 1;

export function DeliverySparkline() {
  const [activeIndex, setActiveIndex] = useState(DEFAULT_INDEX);
  const barRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const active = LATENCY_SERIES[activeIndex];

  function focusBar(index: number) {
    const clamped = Math.max(0, Math.min(LATENCY_SERIES.length - 1, index));
    setActiveIndex(clamped);
    barRefs.current[clamped]?.focus();
  }

  return (
    <div className="min-w-0">
      <div className="mb-2.5 flex items-baseline justify-between gap-3">
        <p className="text-[12.5px] text-zinc-300">
          <span className="font-medium text-zinc-50">{active.day}</span>
          <span className="text-zinc-400"> · </span>
          <span className="tabular-nums font-medium text-zinc-50">{active.ms} ms</span>
          <span className="text-zinc-400"> median delivery latency</span>
        </p>
        <p className="shrink-0 text-[11px] tabular-nums text-zinc-400">
          14d avg <span className="text-zinc-200">{AVG_MS} ms</span>
        </p>
      </div>

      <div role="group" aria-label="Delivery latency, last 14 days, use arrow keys to inspect a day" className="flex h-16 items-end gap-[3px]">
        {LATENCY_SERIES.map((d, i) => {
          const heightPct = Math.max(8, ((d.ms - MIN_MS) / (MAX_MS - MIN_MS || 1)) * 100);
          const isActive = i === activeIndex;
          return (
            <button
              key={d.day}
              ref={(el) => {
                barRefs.current[i] = el;
              }}
              type="button"
              tabIndex={isActive ? 0 : -1}
              aria-label={`${d.day}, ${d.ms} milliseconds`}
              onFocus={() => setActiveIndex(i)}
              onMouseEnter={() => setActiveIndex(i)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  focusBar(i + 1);
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  focusBar(i - 1);
                }
              }}
              className={`${FOCUS_RING_INSET} min-w-0 flex-1 rounded-sm transition-colors motion-reduce:transition-none ${
                isActive ? "bg-rose-500" : "bg-white/15 hover:bg-white/25"
              }`}
              style={{ height: `${heightPct}%` }}
            />
          );
        })}
      </div>
      <div className="mt-1.5 flex justify-between text-[10.5px] text-zinc-400">
        <span>{LATENCY_SERIES[0].day}</span>
        <span>{LATENCY_SERIES[LATENCY_SERIES.length - 1].day}</span>
      </div>
    </div>
  );
}

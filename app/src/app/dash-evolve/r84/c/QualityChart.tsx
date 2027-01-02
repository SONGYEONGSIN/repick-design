"use client";

import { useRef, useState } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { Vendor } from "./data";
import { SegmentedControl } from "./ui";

type Period = "90d" | "1y";

/**
 * Lot-quality-history chart. Its hover/focus crosshair state is entirely local — it is never
 * driven by, nor does it drive, the rail's selection state or the detail pane's other widgets.
 */
export function QualityChart({ vendor }: { vendor: Vendor }) {
  const [period, setPeriod] = useState<Period>("90d");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const series = period === "90d" ? vendor.quality90d : vendor.quality1y;
  const latest = series[series.length - 1].score;
  const delta = latest - series[0].score;
  const TrendIcon = delta > 0 ? TrendingUp : delta < 0 ? TrendingDown : Minus;
  const trendTone = delta > 0 ? "text-emerald-300" : delta < 0 ? "text-rose-300" : "text-zinc-400";

  const min = 50;
  const max = 100;
  const toY = (score: number) => Number((100 - ((score - min) / (max - min)) * 100).toFixed(2));
  const toX = (index: number) => Number(((index / (series.length - 1)) * 100).toFixed(2));

  const linePath = series
    .map((point, index) => `${index === 0 ? "M" : "L"}${toX(index)},${toY(point.score)}`)
    .join(" ");

  const active = activeIndex !== null ? series[activeIndex] : null;
  const activeX = activeIndex !== null ? toX(activeIndex) : null;

  function focusIndex(index: number) {
    const clamped = Math.max(0, Math.min(series.length - 1, index));
    buttonRefs.current[clamped]?.focus();
    setActiveIndex(clamped);
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-zinc-400">Current quality score ({period === "90d" ? "90-day" : "1-year"} window)</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-semibold tracking-tight text-zinc-50">{latest}</span>
            <span className="text-sm text-zinc-400">/ 100</span>
            <span className={`flex items-center gap-1 text-sm font-medium ${trendTone}`}>
              <TrendIcon className="h-4 w-4" aria-hidden="true" />
              {delta === 0 ? "No change" : `${delta > 0 ? "+" : ""}${delta} vs ${series[0].label}`}
            </span>
          </div>
        </div>
        <SegmentedControl
          label="Quality history window"
          value={period}
          onChange={(value) => {
            setPeriod(value);
            setActiveIndex(null);
          }}
          options={[
            { value: "90d", label: "90d" },
            { value: "1y", label: "1y" },
          ]}
        />
      </div>

      <div className="relative mt-4 h-48 w-full">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
          {[25, 50, 75].map((y) => (
            <line key={y} x1="0" y1={y} x2="100" y2={y} stroke="white" strokeOpacity="0.07" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
          ))}
          <path d={linePath} fill="none" stroke="#818cf8" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
          {activeX !== null ? (
            <line x1={activeX} y1="0" x2={activeX} y2="100" stroke="#a5b4fc" strokeOpacity="0.5" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
          ) : null}
        </svg>

        {series.map((point, index) => (
          <button
            key={point.label}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            aria-label={`${point.label}: quality score ${point.score} of 100`}
            style={{ left: `${toX(index)}%`, top: `${toY(point.score)}%` }}
            className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
            onMouseEnter={() => setActiveIndex(index)}
            onMouseLeave={() => setActiveIndex(null)}
            onFocus={() => setActiveIndex(index)}
            onBlur={() => setActiveIndex(null)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") {
                event.preventDefault();
                focusIndex(index + 1);
              } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                focusIndex(index - 1);
              }
            }}
          >
            <span
              className={`block h-full w-full rounded-full border-2 border-zinc-900 transition-colors ${
                index === activeIndex ? "bg-indigo-300" : "bg-indigo-500"
              }`}
              aria-hidden="true"
            />
          </button>
        ))}

        {active && activeX !== null ? (
          <div
            role="status"
            style={{ left: `${activeX}%`, top: `${toY(active.score)}%` }}
            className={`pointer-events-none absolute z-10 -translate-y-[calc(100%+12px)] whitespace-nowrap rounded-lg border border-white/10 bg-zinc-950 px-2.5 py-1.5 text-xs shadow-lg shadow-black/40 ${
              activeX < 8 ? "translate-x-0" : activeX > 92 ? "-translate-x-full" : "-translate-x-1/2"
            }`}
          >
            <span className="block font-medium text-zinc-100">{active.label}</span>
            <span className="block text-zinc-400">Score {active.score} / 100</span>
          </div>
        ) : null}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-zinc-400">
        <span>{series[0].label}</span>
        <span>{series[series.length - 1].label}</span>
      </div>
    </div>
  );
}

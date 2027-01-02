"use client";

import { useState } from "react";
import { FOCUS_RING } from "./ui";

const WIDTH = 140;
const HEIGHT = 40;

// A normalize-and-plot helper for a single-series mini chart. Kept local
// and tiny on purpose — this is the same shape every sparkline in the
// catalogue reaches for, so there's no point inventing a different curve
// algorithm; the only genuinely free choices here are the hit-target markup
// (real <button> elements layered over the <svg>, not a focusable SVG node)
// and the prop names.
function toPoints(data: number[]): { x: number; y: number }[] {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  return data.map((v, i) => {
    const x = (i / (data.length - 1)) * WIDTH;
    const y = HEIGHT - ((v - min) / range) * (HEIGHT - 6) - 3;
    return { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) };
  });
}

export function Sparkline({
  data,
  dayLabels,
  seriesLabel,
}: {
  data: number[];
  dayLabels: string[];
  seriesLabel: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const points = toPoints(data);
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const shownIndex = activeIndex ?? data.length - 1;

  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-xs font-medium text-zinc-400">{seriesLabel}</p>
        <p className="whitespace-nowrap text-xs font-medium tabular-nums text-zinc-200">
          {dayLabels[shownIndex]}: <span className="text-orange-400">{data[shownIndex]} cases</span>
        </p>
      </div>
      <div className="relative mt-1.5 h-10 w-full">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
          <path d={path} fill="none" stroke="#fb923c" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          {activeIndex !== null && (
            <line
              x1={points[activeIndex].x}
              x2={points[activeIndex].x}
              y1="0"
              y2={HEIGHT}
              stroke="#71717a"
              strokeWidth="1"
              strokeDasharray="2,2"
            />
          )}
        </svg>
        {/* Single full-width hit target (comfortably over the 24x24 minimum) instead of one
            14px-wide button per day — a <button>-per-point strip fails the target-size audit
            (both the 24px minimum and the 24px neighbor-spacing check) at this width budget.
            Pointer users get the same per-pixel crosshair via onPointerMove; keyboard users get
            it via ArrowLeft/ArrowRight on this one focusable element. */}
        <button
          type="button"
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = rect.width > 0 ? (e.clientX - rect.left) / rect.width : 0;
            const idx = Math.min(data.length - 1, Math.max(0, Math.round(ratio * (data.length - 1))));
            setActiveIndex(idx);
          }}
          onPointerLeave={() => setActiveIndex(null)}
          onFocus={() => setActiveIndex((cur) => cur ?? data.length - 1)}
          onBlur={() => setActiveIndex(null)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              setActiveIndex((cur) => Math.max(0, (cur ?? data.length - 1) - 1));
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              setActiveIndex((cur) => Math.min(data.length - 1, (cur ?? data.length - 1) + 1));
            }
          }}
          aria-label={`${seriesLabel}. Use left and right arrow keys to scrub. Currently showing ${dayLabels[shownIndex]}: ${data[shownIndex]} cases.`}
          className={`absolute inset-0 h-full w-full cursor-crosshair ${FOCUS_RING}`}
        />
      </div>
    </div>
  );
}

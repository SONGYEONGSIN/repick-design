"use client";

import { useState } from "react";
import { WEEKLY_THROUGHPUT, WEEKLY_LABELS, formatNumber } from "../data";

const WIDTH = 300;
const HEIGHT = 84;
const PAD_X = 10;
const PAD_Y = 14;

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

const maxVal = Math.max(...WEEKLY_THROUGHPUT);
const minVal = Math.min(...WEEKLY_THROUGHPUT);
const span = Math.max(maxVal - minVal, 1);
const innerW = WIDTH - PAD_X * 2;
const innerH = HEIGHT - PAD_Y * 2;
const step = innerW / (WEEKLY_THROUGHPUT.length - 1);

const points = WEEKLY_THROUGHPUT.map((value, i) => {
  const x = round2(PAD_X + i * step);
  const y = round2(PAD_Y + innerH * (1 - (value - minVal) / span));
  return { x, y, value, label: WEEKLY_LABELS[i] };
});

const linePath = points
  .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`)
  .join(" ");

/**
 * A 7-day throughput sparkline with a keyboard-reachable crosshair tooltip. Each day is an
 * invisible, focusable hit-target the same width as its chart segment; hovering OR tabbing to a
 * target shows the same crosshair + tooltip, so the chart is operable without a mouse.
 */
export function ThroughputChart() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const active = activeIndex !== null ? points[activeIndex] : null;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-[84px] w-full overflow-visible"
        role="img"
        aria-label={`Run throughput for the last 7 days, from ${WEEKLY_LABELS[0]} ${minVal} runs to ${WEEKLY_LABELS[WEEKLY_LABELS.length - 1]} ${WEEKLY_THROUGHPUT[WEEKLY_THROUGHPUT.length - 1]} runs`}
      >
        <path d={linePath} fill="none" stroke="#2563EB" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {active ? (
          <line
            x1={active.x}
            x2={active.x}
            y1={PAD_Y - 4}
            y2={HEIGHT - PAD_Y + 4}
            stroke="#A1A1AA"
            strokeWidth={1}
            strokeDasharray="2,2"
          />
        ) : null}
        {points.map((p, i) => (
          <circle
            key={p.label}
            cx={p.x}
            cy={p.y}
            r={activeIndex === i ? 3.5 : 2.5}
            fill={activeIndex === i ? "#1D4ED8" : "#2563EB"}
          />
        ))}
        {points.map((p, i) => (
          <rect
            key={`hit-${p.label}`}
            x={round2(p.x - step / 2)}
            y={0}
            width={round2(step)}
            height={HEIGHT}
            fill="transparent"
            tabIndex={0}
            role="button"
            aria-label={`${p.label}: ${p.value} runs`}
            className="cursor-pointer fill-transparent focus-visible:fill-blue-100 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600"
            onMouseEnter={() => setActiveIndex(i)}
            onMouseLeave={() => setActiveIndex((cur) => (cur === i ? null : cur))}
            onFocus={() => setActiveIndex(i)}
            onBlur={() => setActiveIndex((cur) => (cur === i ? null : cur))}
          />
        ))}
      </svg>
      {active ? (
        <div
          className="pointer-events-none absolute -translate-x-1/2 rounded-md border border-zinc-200 bg-white px-2 py-1 text-xs shadow-md"
          style={{
            left: `${(active.x / WIDTH) * 100}%`,
            top: active.y > HEIGHT / 2 ? 0 : HEIGHT - 2,
          }}
        >
          <div className="font-semibold text-zinc-900 tabular-nums">{formatNumber(active.value)} runs</div>
          <div className="text-zinc-500">{active.label}</div>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import { useState } from "react";
import { WEEKS } from "./data";

const WIDTH = 220;
const HEIGHT = 56;
const PAD_X = 8;
const PAD_Y = 8;

function points(values: number[]): Array<[number, number]> {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const stepX = (WIDTH - PAD_X * 2) / (values.length - 1);
  return values.map((v, i) => {
    const x = PAD_X + stepX * i;
    const y = PAD_Y + (HEIGHT - PAD_Y * 2) * (1 - (v - min) / span);
    return [Number(x.toFixed(2)), Number(y.toFixed(2))];
  });
}

/**
 * Weekly scheduled-vs-target trend. The line itself is decorative (`aria-hidden`); the real,
 * keyboard-reachable interaction is the row of five buttons beneath it — each shows the same
 * crosshair + tooltip on both hover and focus, so the chart is fully usable without a mouse.
 */
export function Sparkline() {
  const [active, setActive] = useState<number | null>(null);
  const scheduled = WEEKS.map((w) => w.scheduled);
  const target = WEEKS.map((w) => w.target);
  const scheduledPts = points(scheduled);
  const targetPts = points(target);
  const linePath = scheduledPts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ");
  const targetPath = targetPts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ");
  const activePt = active !== null ? scheduledPts[active] : null;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" aria-hidden="true">
        <path d={targetPath} fill="none" stroke="currentColor" strokeWidth="1.25" strokeDasharray="3 3" className="text-zinc-400" />
        <path d={linePath} fill="none" stroke="currentColor" strokeWidth="2" className="text-rose-400" />
        {activePt ? (
          <line x1={activePt[0]} y1="0" x2={activePt[0]} y2={HEIGHT} stroke="currentColor" strokeWidth="1" className="text-white/20" />
        ) : null}
        {scheduledPts.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={active === i ? 3 : 2} fill="currentColor" className={active === i ? "text-rose-300" : "text-rose-500"} />
        ))}
      </svg>

      <div className="mt-1 grid grid-cols-5">
        {WEEKS.map((w, i) => (
          <button
            key={w.label}
            type="button"
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive((v) => (v === i ? null : v))}
            onFocus={() => setActive(i)}
            onBlur={() => setActive((v) => (v === i ? null : v))}
            className="rounded px-0.5 py-0.5 text-center text-[10px] text-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
            aria-label={`${w.label}, ${w.range}: ${w.scheduled} scheduled of ${w.target} target`}
          >
            {w.label}
          </button>
        ))}
      </div>

      {active !== null ? (
        <div
          role="tooltip"
          className="pointer-events-none absolute -top-2 z-10 w-36 -translate-x-1/2 -translate-y-full rounded-lg border border-white/10 bg-zinc-800 px-2.5 py-1.5 text-[11px] leading-tight text-zinc-200 shadow-xl"
          style={{ left: `${(activePt![0] / WIDTH) * 100}%` }}
        >
          <p className="font-medium text-zinc-100">{WEEKS[active].range}</p>
          <p className="text-zinc-400">
            {WEEKS[active].scheduled} scheduled · {WEEKS[active].target} target
          </p>
        </div>
      ) : null}
    </div>
  );
}

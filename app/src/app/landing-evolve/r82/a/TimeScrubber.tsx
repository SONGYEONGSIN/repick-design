"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MONTHS, type TimeSeries } from "./data";
import { formatUsd } from "./model";
import { COLOR, MUTED_TEXT, FOCUS_RING } from "./theme";

const VIEW_W = 640;
const VIEW_H = 160;
const PAD_X = 22;
const PAD_TOP = 22;
const PAD_BOTTOM = 14;
const PLOT_H = VIEW_H - PAD_TOP - PAD_BOTTOM;

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

const pct = (value: number, of: number) => `${(value / of) * 100}%`;

/**
 * The device itself: one continuously pointer-dragged handle over a fixed, 13-month price
 * history. The SVG line is purely decorative (aria-hidden, plain percentage geometry, no
 * trig) \u2014 the real control is the native range input below it, sharing the exact same index,
 * so dragging, clicking the track, or arrow-keying it all move the same one number and every
 * derived stat downstream moves with it in the same render.
 */
export function TimeScrubber({
  series,
  index,
  onChange,
  valueText,
}: {
  series: TimeSeries;
  index: number;
  onChange: (next: number) => void;
  valueText: string;
}) {
  const reduceMotion = useReducedMotion();
  const descId = useId();
  const sliderId = useId();
  const gradientId = useId();

  const prices = series.priceHistory;
  const n = prices.length;
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const range = maxPrice - minPrice || 1;

  const xFor = (i: number) => round2(PAD_X + (i / (n - 1)) * (VIEW_W - PAD_X * 2));
  const yFor = (price: number) => round2(PAD_TOP + (1 - (price - minPrice) / range) * PLOT_H);

  const linePath = prices.map((p, i) => `${i === 0 ? "M" : "L"}${xFor(i)},${yFor(p)}`).join(" ");
  const baseline = VIEW_H - PAD_BOTTOM;
  const areaPath = `${linePath} L${xFor(n - 1)},${baseline} L${xFor(0)},${baseline} Z`;

  const markerX = xFor(index);
  const markerY = yFor(prices[index]);
  const transition = reduceMotion ? { duration: 0 } : { type: "spring" as const, stiffness: 320, damping: 32 };
  const xPad = pct(PAD_X, VIEW_W);

  // The price label anchors outward at the two ends instead of centering, so it never pokes
  // past the card's real edge at narrow viewports \u2014 the default scrub position is the very
  // last month, so this is not just an edge case, it's the resting state most visitors see.
  const labelAnchorClass = index === 0 ? "translate-x-0" : index === n - 1 ? "-translate-x-full" : "-translate-x-1/2";

  return (
    <div className="w-full select-none">
      <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="h-36 w-full overflow-visible" aria-hidden="true" preserveAspectRatio="none">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLOR.accent} stopOpacity="0.22" />
            <stop offset="100%" stopColor={COLOR.accent} stopOpacity="0" />
          </linearGradient>
        </defs>

        <line x1={PAD_X} x2={VIEW_W - PAD_X} y1={baseline} y2={baseline} stroke="#FFFFFF" strokeOpacity={0.12} strokeWidth={1} />

        {/* Month tick marks on the axis \u2014 the "real horizontal axis with tick marks for dates". */}
        {MONTHS.map((m, i) => (
          <line
            key={m.date}
            x1={xFor(i)}
            x2={xFor(i)}
            y1={baseline}
            y2={baseline + 6}
            stroke="#FFFFFF"
            strokeOpacity={i === index ? 0.9 : 0.25}
            strokeWidth={i === index ? 2 : 1}
          />
        ))}

        <path d={areaPath} fill={`url(#${gradientId})`} stroke="none" />
        <path d={linePath} fill="none" stroke={COLOR.accent} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />

        <motion.g initial={false} animate={{ x: markerX, y: markerY }} transition={transition}>
          <circle r={11} fill={COLOR.accent} fillOpacity={0.2} />
          <circle r={6} fill={COLOR.accent} stroke={COLOR.bg} strokeWidth={2.5} />
        </motion.g>
      </svg>

      <div className="pointer-events-none relative h-6">
        <motion.div
          initial={false}
          animate={{ left: pct(markerX, VIEW_W) }}
          transition={transition}
          className={`absolute top-0 whitespace-nowrap ${labelAnchorClass}`}
        >
          <span className="text-[13px] font-semibold tabular-nums text-white">{formatUsd(prices[index])}</span>
        </motion.div>
      </div>

      <label htmlFor={sliderId} className="sr-only">
        Drag through {series.name}&apos;s price history
      </label>
      <p id={descId} className="sr-only">
        Drag, or use the arrow keys, Home and End, to move through a year of price history for{" "}
        {series.name}. The price, the fair-price verdict, its confidence range, and the
        comparable-sales count below update immediately to the selected month.
      </p>
      <input
        id={sliderId}
        type="range"
        min={0}
        max={n - 1}
        step={1}
        value={index}
        aria-describedby={descId}
        aria-valuetext={valueText}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ marginLeft: xPad, marginRight: xPad, width: `calc(100% - ${xPad} - ${xPad})` }}
        className={[
          "block h-7 cursor-pointer appearance-none bg-transparent",
          "[&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-white/10",
          "[&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-white/10",
          "[&::-webkit-slider-thumb]:mt-[-11px] [&::-webkit-slider-thumb]:h-7 [&::-webkit-slider-thumb]:w-7 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-[#E11D48]",
          "[&::-moz-range-thumb]:h-7 [&::-moz-range-thumb]:w-7 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-[#E11D48]",
          FOCUS_RING,
        ].join(" ")}
      />

      <div className="mt-2 flex justify-between gap-1" style={{ paddingLeft: xPad, paddingRight: xPad }}>
        {MONTHS.map((m, i) => {
          const isCurrent = i === index;
          const isEdge = i === 0 || i === n - 1;
          return (
            <span
              key={m.date}
              className={[
                "text-[10px] tabular-nums sm:text-[11px]",
                isCurrent ? "font-semibold text-rose-300" : `font-normal ${MUTED_TEXT}`,
                !isEdge && !isCurrent ? "hidden sm:inline" : "inline",
              ].join(" ")}
            >
              {m.short}
            </span>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { useId, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { PRICE_HISTORY, CURRENT_MONTH_INDEX } from "../data";
import { formatUsd } from "../lib/priceHistory";

const VIEW_W = 720;
const VIEW_H = 240;
const PAD_X = 46; // room for the month label's rendered width at the left/right extremes
const PAD_TOP = 38; // room for the value pill above the highest point
const PAD_BOTTOM = 26; // room for month labels below the baseline

const prices = PRICE_HISTORY.map((m) => m.price);
const MIN_PRICE = Math.min(...prices);
const MAX_PRICE = Math.max(...prices);
const RANGE = MAX_PRICE - MIN_PRICE || 1;

function xFor(i: number) {
  return PAD_X + (i / (PRICE_HISTORY.length - 1)) * (VIEW_W - PAD_X * 2);
}

function yFor(price: number) {
  const t = (price - MIN_PRICE) / RANGE;
  return PAD_TOP + (1 - t) * (VIEW_H - PAD_TOP - PAD_BOTTOM);
}

/** "start" for the first point, "end" for the last, "middle" otherwise — so a
 * label's own rendered width grows into the reserved padding on its side
 * instead of being clipped at the SVG edge. */
function anchorFor(i: number): "start" | "middle" | "end" {
  if (i === 0) return "start";
  if (i === PRICE_HISTORY.length - 1) return "end";
  return "middle";
}

export default function PriceChart({ index }: { index: number }) {
  const gradientId = useId();
  const reduceMotion = useReducedMotion();

  const linePath = useMemo(
    () =>
      PRICE_HISTORY.map((m, i) => `${i === 0 ? "M" : "L"}${xFor(i)},${yFor(m.price)}`).join(
        " "
      ),
    []
  );

  const areaPath = useMemo(() => {
    const baseline = VIEW_H - PAD_BOTTOM;
    const last = PRICE_HISTORY.length - 1;
    return `${linePath} L${xFor(last)},${baseline} L${xFor(0)},${baseline} Z`;
  }, [linePath]);

  const current = PRICE_HISTORY[CURRENT_MONTH_INDEX];
  const currentY = yFor(current.price);
  const point = PRICE_HISTORY[index];
  const markerX = xFor(index);
  const markerY = yFor(point.price);
  const anchor = anchorFor(index);
  const labelDx = anchor === "start" ? 0 : anchor === "end" ? 0 : 0;

  const transition = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 300, damping: 30 };

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label={`Twelve-month price history for the steel automatic category, currently showing ${point.label} at ${formatUsd(point.price)}`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Recessive gridlines */}
        {[0.25, 0.5, 0.75].map((t) => {
          const y = PAD_TOP + t * (VIEW_H - PAD_TOP - PAD_BOTTOM);
          return (
            <line
              key={t}
              x1={PAD_X}
              x2={VIEW_W - PAD_X}
              y1={y}
              y2={y}
              stroke="#FFFFFF"
              strokeOpacity={0.06}
              strokeWidth={1}
            />
          );
        })}

        {/* "today" reference line */}
        <line
          x1={PAD_X}
          x2={VIEW_W - PAD_X}
          y1={currentY}
          y2={currentY}
          stroke="#A1A1AA"
          strokeOpacity={0.4}
          strokeWidth={1}
          strokeDasharray="3 5"
        />
        <text
          x={VIEW_W - PAD_X}
          y={currentY - 8}
          textAnchor="end"
          className="fill-zinc-400 text-[11px] font-normal"
        >
          today
        </text>

        {/* Area + line */}
        <path d={areaPath} fill={`url(#${gradientId})`} stroke="none" />
        <path
          d={linePath}
          fill="none"
          stroke="#2DD4BF"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Month ticks */}
        {PRICE_HISTORY.map((m, i) => (
          <text
            key={m.label}
            x={xFor(i)}
            y={VIEW_H - 6}
            textAnchor={anchorFor(i)}
            className={
              i === index
                ? "fill-white text-[11px] font-semibold"
                : "fill-zinc-400 text-[11px] font-normal"
            }
          >
            {m.short}
          </text>
        ))}

        {/* Scrub guide + marker */}
        <motion.g
          initial={false}
          animate={{ x: markerX, y: markerY }}
          transition={transition}
        >
          <line
            x1={0}
            x2={0}
            y1={0}
            y2={VIEW_H - PAD_BOTTOM - markerY}
            stroke="#2DD4BF"
            strokeOpacity={0.35}
            strokeWidth={1}
          />
          <circle r={9} fill="#2DD4BF" fillOpacity={0.18} />
          <circle r={5} fill="#2DD4BF" stroke="#0B0B0F" strokeWidth={2} />
          <g transform={`translate(${anchor === "start" ? 4 : anchor === "end" ? -4 : 0}, -16)`}>
            <text
              textAnchor={anchor}
              dx={labelDx}
              className="fill-white text-[13px] font-semibold"
            >
              {formatUsd(point.price)}
            </text>
          </g>
        </motion.g>
      </svg>
    </div>
  );
}

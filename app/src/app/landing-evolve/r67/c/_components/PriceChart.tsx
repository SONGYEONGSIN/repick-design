"use client";

import { useId, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { PRICE_HISTORY, CURRENT_MONTH_INDEX } from "../data";
import { formatUsd } from "../lib/priceHistory";

const VIEW_W = 720;
const PAD_TOP = 16; // breathing room so the marker halo never clips at the top
const PAD_BOTTOM = 12;
const PLOT_H = 136;
const VIEW_H = PAD_TOP + PLOT_H + PAD_BOTTOM;
const PAD_X = 36; // horizontal inset so the first/last points sit off the edge

const prices = PRICE_HISTORY.map((m) => m.price);
const MIN_PRICE = Math.min(...prices);
const MAX_PRICE = Math.max(...prices);
const RANGE = MAX_PRICE - MIN_PRICE || 1;

function xFor(i: number) {
  return PAD_X + (i / (PRICE_HISTORY.length - 1)) * (VIEW_W - PAD_X * 2);
}

function yFor(price: number) {
  const t = (price - MIN_PRICE) / RANGE;
  return PAD_TOP + (1 - t) * PLOT_H;
}

const pct = (value: number, of: number) => `${(value / of) * 100}%`;

/**
 * All text here is real HTML, never inside the <svg>. A `viewBox`-scaled SVG
 * also scales any font-size given in its own user units — a label sized to
 * read fine on a wide desktop card can shrink to a few real pixels once the
 * identical markup renders inside a 390px-wide one. The month-tick row sits
 * in normal document flow below the chart (so it always gets its own real,
 * unsquashed line-height, at any width); the "today" and value labels are
 * absolutely positioned at the same percentage offsets as the geometry,
 * then translated outside the chart's own box — safe because nothing here
 * clips overflow, and the caller reserves real margin above the chart for
 * exactly this overflow to land in.
 */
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

  // Edge months anchor outward into the padding reserved on their side
  // instead of centering (and risking clipping at the card's true edge).
  const anchor: "left" | "center" | "right" =
    index === 0 ? "left" : index === PRICE_HISTORY.length - 1 ? "right" : "center";
  const translateX = anchor === "left" ? "0%" : anchor === "right" ? "-100%" : "-50%";

  const transition = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 300, damping: 30 };

  const xPad = pct(PAD_X, VIEW_W);

  return (
    <div className="w-full select-none">
      <div className="relative">
        {/* Pure geometry — decorative. The month, its price, and the
            vs-today comparison are all real text (here and in the stat
            readout below), so the shape itself is hidden from assistive
            tech rather than guessed at with an aria-label. */}
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="h-auto w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0.25, 0.5, 0.75].map((t) => (
            <line
              key={t}
              x1={PAD_X}
              x2={VIEW_W - PAD_X}
              y1={PAD_TOP + t * PLOT_H}
              y2={PAD_TOP + t * PLOT_H}
              stroke="#FFFFFF"
              strokeOpacity={0.06}
              strokeWidth={1}
            />
          ))}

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

          <path d={areaPath} fill={`url(#${gradientId})`} stroke="none" />
          <path
            d={linePath}
            fill="none"
            stroke="#2DD4BF"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <motion.g initial={false} animate={{ x: markerX, y: markerY }} transition={transition}>
            <circle r={12} fill="#2DD4BF" fillOpacity={0.18} />
            <circle r={7} fill="#2DD4BF" stroke="#0B0B0F" strokeWidth={2.5} />
          </motion.g>
        </svg>

        <div className="pointer-events-none absolute inset-0">
          <span
            className="absolute whitespace-nowrap text-[11px] font-normal text-zinc-400"
            style={{
              left: pct(VIEW_W - PAD_X, VIEW_W),
              top: pct(currentY, VIEW_H),
              transform: "translate(-100%, calc(-100% - 6px))",
            }}
          >
            today
          </span>

          <motion.div
            initial={false}
            animate={{ left: pct(markerX, VIEW_W), top: pct(markerY, VIEW_H) }}
            transition={transition}
            className="absolute whitespace-nowrap"
            style={{ transform: `translate(${translateX}, calc(-100% - 12px))` }}
          >
            <span className="text-[13px] font-semibold text-white">{formatUsd(point.price)}</span>
          </motion.div>
        </div>
      </div>

      {/* Month ticks, in normal flow below the chart box — a fixed, legible
          line-height at any width, never squeezed by the SVG's own scale. */}
      <div
        className="mt-2 flex justify-between text-[11px]"
        style={{ paddingLeft: xPad, paddingRight: xPad }}
      >
        {PRICE_HISTORY.map((m, i) => (
          <span
            key={m.label}
            className={i === index ? "font-semibold text-white" : "font-normal text-zinc-400"}
          >
            {m.short}
          </span>
        ))}
      </div>
    </div>
  );
}

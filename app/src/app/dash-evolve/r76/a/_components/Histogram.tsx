"use client";

import { useId, useState } from "react";
import { Circle, OctagonAlert, TriangleAlert } from "lucide-react";
import type { HourBucket } from "../lib/aggregate";
import { errorRatePct, formatHourLabel, formatHourRange } from "../lib/aggregate";

// --- Layout constants for the SVG viewBox (fixed, deterministic arithmetic only) ---
const VIEW_W = 960;
const VIEW_H = 240;
const BASELINE_Y = 200;
const PLOT_H = 180; // usable bar height from baseline up to y=20
const SLOT_W = VIEW_W / 24; // 40
const BAR_W = SLOT_W * 0.6; // 24
const BAR_INSET = (SLOT_W - BAR_W) / 2; // 8

export type HistogramView = "volume" | "errorRate";

/**
 * The dominant visualization: a 24-hour bucketed histogram of matching events.
 *
 * Interaction axis A — `hovered` is local state, read ONLY inside this component to drive the
 * crosshair tooltip (mouse hover and keyboard focus both set it). Nothing outside Histogram ever
 * reads `hovered`, so its blast radius is exactly one widget.
 *
 * Interaction axis B — clicking/pressing a bar calls `onPinHour`, a prop owned by the parent.
 * Histogram does not keep or read the pinned value itself (no highlight ring is drawn here for
 * it) — the pinned hour is only ever consumed by the separate BucketDetailCard widget. That keeps
 * the two axes' read-sites non-overlapping: {Histogram} for hover, {BucketDetailCard} for pin.
 */
export function Histogram({
  buckets,
  view,
  onPinHour,
}: {
  buckets: HourBucket[];
  view: HistogramView;
  onPinHour: (hour: number) => void;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const titleId = useId();
  const descId = useId();

  const maxTotal = Math.max(1, ...buckets.map((b) => b.total));
  const hoveredBucket = hovered !== null ? buckets[hovered] : null;

  return (
    <div className="relative">
      <div className="mb-3 flex items-center gap-4 text-xs font-medium text-zinc-600">
        <span className="inline-flex items-center gap-1.5">
          <Circle className="h-3 w-3 fill-blue-500 text-blue-500" aria-hidden="true" />
          Other events
        </span>
        <span className="inline-flex items-center gap-1.5">
          <OctagonAlert className="h-3 w-3 text-red-600" aria-hidden="true" />
          Errors
        </span>
        {view === "errorRate" && (
          <span className="inline-flex items-center gap-1.5">
            <TriangleAlert className="h-3 w-3 text-red-600" aria-hidden="true" />
            Error rate &ge; 25%
          </span>
        )}
      </div>

      <svg
        role="img"
        aria-labelledby={titleId}
        aria-describedby={descId}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="none"
        className="h-56 w-full"
      >
        <title id={titleId}>
          {view === "volume" ? "Matching events by hour" : "Error rate by hour"}
        </title>
        <desc id={descId}>
          A 24-bar histogram, one bar per hour of day, {view === "volume" ? "showing event volume split into errors and other events" : "showing the percent of events in that hour that were errors"}. Use Tab to move between bars; each announces its own value on focus.
        </desc>

        <line
          x1={0}
          y1={BASELINE_Y}
          x2={VIEW_W}
          y2={BASELINE_Y}
          stroke="var(--color-zinc-200, #e4e4e7)"
          strokeWidth={1}
        />

        {buckets.map((b, i) => {
          const x = Number((i * SLOT_W + BAR_INSET).toFixed(2));
          const isHovered = hovered === i;
          const rate = errorRatePct(b);

          if (view === "volume") {
            const totalH = Number(((b.total / maxTotal) * PLOT_H).toFixed(2));
            const errorH = Number(((b.errorCount / maxTotal) * PLOT_H).toFixed(2));
            const otherH = Number((totalH - errorH).toFixed(2));
            return (
              <g key={b.hour}>
                <rect
                  x={x}
                  y={Number((BASELINE_Y - otherH).toFixed(2))}
                  width={BAR_W}
                  height={otherH}
                  fill={isHovered ? "#2563eb" : "#60a5fa"}
                  rx={2}
                />
                <rect
                  x={x}
                  y={Number((BASELINE_Y - totalH).toFixed(2))}
                  width={BAR_W}
                  height={errorH}
                  fill={isHovered ? "#b91c1c" : "#ef4444"}
                  rx={2}
                />
                <rect
                  x={i * SLOT_W}
                  y={0}
                  width={SLOT_W}
                  height={VIEW_H}
                  fill="transparent"
                  tabIndex={0}
                  role="button"
                  aria-label={`${formatHourRange(b.hour)}: ${b.total} events, ${b.errorCount} errors`}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered((h) => (h === i ? null : h))}
                  onFocus={() => setHovered(i)}
                  onBlur={() => setHovered((h) => (h === i ? null : h))}
                  onClick={() => onPinHour(b.hour)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onPinHour(b.hour);
                    }
                  }}
                  className="cursor-pointer focus-visible:fill-blue-50/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:-outline-offset-2"
                />
              </g>
            );
          }

          const barH = Number(((rate / 100) * PLOT_H).toFixed(2));
          const hot = rate >= 25;
          return (
            <g key={b.hour}>
              <rect
                x={x}
                y={Number((BASELINE_Y - barH).toFixed(2))}
                width={BAR_W}
                height={barH}
                fill={isHovered ? "#b91c1c" : hot ? "#ef4444" : "#fca5a5"}
                rx={2}
              />
              {hot && (
                <polygon
                  points={`${x + BAR_W / 2 - 5},${BASELINE_Y - barH - 6} ${x + BAR_W / 2 + 5},${BASELINE_Y - barH - 6} ${x + BAR_W / 2},${BASELINE_Y - barH - 16}`}
                  fill="#b91c1c"
                />
              )}
              <rect
                x={i * SLOT_W}
                y={0}
                width={SLOT_W}
                height={VIEW_H}
                fill="transparent"
                tabIndex={0}
                role="button"
                aria-label={`${formatHourRange(b.hour)}: ${rate}% error rate`}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered((h) => (h === i ? null : h))}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered((h) => (h === i ? null : h))}
                onClick={() => onPinHour(b.hour)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onPinHour(b.hour);
                  }
                }}
                className="cursor-pointer focus-visible:fill-blue-50/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:-outline-offset-2"
              />
            </g>
          );
        })}

        {buckets.map((b, i) =>
          i % 3 === 0 ? (
            <text
              key={`label-${b.hour}`}
              x={Number((i * SLOT_W + SLOT_W / 2).toFixed(2))}
              y={VIEW_H - 6}
              textAnchor="middle"
              fontSize={11}
              fill="#71717a"
            >
              {formatHourLabel(b.hour)}
            </text>
          ) : null
        )}
      </svg>

      {hoveredBucket && (
        <div
          role="status"
          className="pointer-events-none absolute top-1 -translate-x-1/2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs shadow-lg"
          style={{
            left: `${((hovered as number) + 0.5) * (100 / 24)}%`,
          }}
        >
          <p className="font-medium text-zinc-900">{formatHourRange(hoveredBucket.hour)}</p>
          {view === "volume" ? (
            <p className="mt-0.5 font-normal tabular-nums text-zinc-600">
              {hoveredBucket.total} events &middot; {hoveredBucket.errorCount} errors
            </p>
          ) : (
            <p className="mt-0.5 font-normal tabular-nums text-zinc-600">
              {errorRatePct(hoveredBucket)}% error rate &middot; {hoveredBucket.total} events
            </p>
          )}
        </div>
      )}
    </div>
  );
}

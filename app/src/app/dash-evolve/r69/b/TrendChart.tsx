"use client";

import { useId, useState } from "react";
import { units } from "./data";
import { FOCUS_RING } from "./focus";

const WIDTH = 560;
const HEIGHT = 140;
const PAD_X = 8;
const PAD_Y = 14;

/**
 * Hover axis #1, fully independent of the pin.
 *
 * `hoveredIndex` is local `useState` owned entirely by this component. It is read only inside
 * this file, is never passed up to the parent, never written to `pinnedSkuId`, and is reset
 * whenever the pinned SKU changes (the parent mounts this component with `key={sku.id}`, which
 * remounts it fresh rather than carrying hover state across a new pin). Hovering or focusing a
 * point updates one shared, always-in-flow readout line above the chart, deliberately NOT an
 * absolutely-positioned floating tooltip: a bubble tracking the hovered x-position would
 * overhang its container at the first/last point and inflate the card's scrollWidth even while
 * "invisible" via opacity. An in-flow text node can never do that.
 */
export default function TrendChart({ values, weekLabels }: { values: number[]; weekLabels: string[] }) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const gradientId = useId();

  const max = Math.max(...values, 1);
  const min = 0;
  const span = max - min || 1;
  const innerW = WIDTH - PAD_X * 2;
  const innerH = HEIGHT - PAD_Y * 2;

  const points = values.map((v, i) => {
    const x = PAD_X + (values.length === 1 ? innerW / 2 : (i / (values.length - 1)) * innerW);
    const y = PAD_Y + innerH - ((v - min) / span) * innerH;
    return { x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, v, i };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const areaPath = `${linePath} L${points[points.length - 1].x},${PAD_Y + innerH} L${points[0].x},${PAD_Y + innerH} Z`;
  const lastIndex = points.length - 1;
  const readoutIndex = hoveredIndex ?? lastIndex;
  const readoutIsLive = hoveredIndex === null;

  return (
    <div className="min-w-0">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">
          {readoutIsLive ? "Latest week" : "Hovered week"}
        </p>
        <p className="whitespace-nowrap text-sm font-normal text-zinc-200">
          <span className="text-zinc-400">{weekLabels[readoutIndex]}, </span>
          <span className="font-semibold tabular-nums text-rose-300">{units(values[readoutIndex])} units</span>
        </p>
      </div>

      {/* No `role="img"` here: this SVG holds genuinely focusable, interactive children (one
         button per point), so it is a chart, not a flat image, and must not be flattened into
         one. Each point carries its own accessible name instead. */}
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true" className="h-32 w-full min-w-0">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fb7185" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#fb7185" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill={`url(#${gradientId})`} stroke="none" />
        <path d={linePath} fill="none" stroke="#fb7185" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p) => (
          <circle
            key={p.i}
            cx={p.x}
            cy={p.y}
            r={hoveredIndex === p.i ? 4.5 : 3}
            fill={hoveredIndex === p.i ? "#fda4af" : "#fb7185"}
            stroke="#09090b"
            strokeWidth="1.5"
          />
        ))}
      </svg>
      {/* Real HTML buttons laid out over the chart via a matching grid, not SVG rects, so the
         standard `FOCUS_RING` outline utility paints a genuine visible ring (SVG `outline`
         support is inconsistent) and each gets a real accessible name and tab stop. */}
      <div className="mt-1 grid" style={{ gridTemplateColumns: `repeat(${points.length}, 1fr)` }} onMouseLeave={() => setHoveredIndex(null)}>
        {points.map((p) => (
          <button
            key={p.i}
            type="button"
            onMouseEnter={() => setHoveredIndex(p.i)}
            onFocus={() => setHoveredIndex(p.i)}
            onBlur={() => setHoveredIndex((cur) => (cur === p.i ? null : cur))}
            aria-label={`Week of ${weekLabels[p.i]}: ${units(p.v)} units available`}
            className={`${FOCUS_RING} h-6 rounded-sm hover:bg-white/5`}
          />
        ))}
      </div>
    </div>
  );
}

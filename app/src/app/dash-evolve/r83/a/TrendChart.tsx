"use client";

import { useId, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";

const W = 236;
const H = 72;
const PAD_X = 6;
const PAD_Y = 10;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Accessible line-chart trend with a hover/keyboard crosshair tooltip.
 * Focus and value inspection stay on the chart's own wrapper `div` — nothing
 * about the indicator depends on a sibling element.
 */
export function TrendChart({
  title,
  values,
  labels,
  formatValue,
}: {
  title: string;
  values: number[];
  labels: string[];
  formatValue: (v: number) => string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const liveId = useId();

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const n = values.length;

  const points = values.map((v, i) => {
    const x = round2(PAD_X + (i * (W - PAD_X * 2)) / (n - 1));
    const y = round2(H - PAD_Y - ((v - min) / range) * (H - PAD_Y * 2));
    return { x, y };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const areaPath = `${linePath} L${points[n - 1].x},${H - 2} L${points[0].x},${H - 2} Z`;

  function indexFromClientX(clientX: number): number {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return n - 1;
    const frac = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return Math.round(frac * (n - 1));
  }

  function onMove(e: MouseEvent<HTMLDivElement>) {
    setActiveIndex(indexFromClientX(e.clientX));
  }

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(n - 1, (i ?? n - 1) + 1));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, (i ?? n - 1) - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActiveIndex(n - 1);
    }
  }

  const active = activeIndex !== null ? points[activeIndex] : null;
  const gradId = `${liveId}-grad`;

  return (
    <div>
      <div
        tabIndex={0}
        role="group"
        aria-label={`${title}. ${n} hourly readings, latest ${formatValue(values[n - 1])}. Use left and right arrow keys to inspect each hour.`}
        aria-describedby={liveId}
        onMouseMove={onMove}
        onMouseLeave={() => setActiveIndex(null)}
        onFocus={() => setActiveIndex((i) => i ?? n - 1)}
        onBlur={() => setActiveIndex(null)}
        onKeyDown={onKey}
        className="relative cursor-crosshair rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="block w-full" aria-hidden="true">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#4f46e5" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill={`url(#${gradId})`} stroke="none" />
          <path d={linePath} fill="none" stroke="#4f46e5" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
          {active ? (
            <>
              <line x1={active.x} y1={PAD_Y - 4} x2={active.x} y2={H - 2} stroke="#a5b4fc" strokeWidth={1} strokeDasharray="2 2" />
              <circle cx={active.x} cy={active.y} r={2.75} fill="#4f46e5" stroke="white" strokeWidth={1} />
            </>
          ) : null}
        </svg>

        {active && activeIndex !== null ? (
          <div
            className="pointer-events-none absolute top-0 z-10 rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] shadow-md"
            style={{
              left: `${(active.x / W) * 100}%`,
              transform: activeIndex === 0 ? "translate(0, -110%)" : activeIndex === n - 1 ? "translate(-100%, -110%)" : "translate(-50%, -110%)",
            }}
          >
            <span className="block font-medium tabular-nums text-zinc-900">{formatValue(values[activeIndex])}</span>
            <span className="block text-zinc-600">{labels[activeIndex]}</span>
          </div>
        ) : null}
      </div>
      <div id={liveId} aria-live="polite" className="sr-only">
        {activeIndex !== null ? `${labels[activeIndex]}: ${formatValue(values[activeIndex])}` : ""}
      </div>
    </div>
  );
}

"use client";

import type { KeyboardEvent } from "react";
import { useId, useRef, useState } from "react";

/**
 * A sparkline with a keyboard- and pointer-accessible crosshair. The resting value is always shown
 * as static text by the caller (never hover-only) — this component only adds the per-point detail
 * on hover/focus. All coordinates are rounded to 2 decimals.
 */
export function Sparkline({
  values,
  labels,
  width = 280,
  height = 56,
  formatValue,
  className = "",
  strokeClassName = "stroke-sky-600",
  fillClassName = "fill-sky-100/60",
  ariaLabel,
}: {
  values: number[];
  labels: string[];
  width?: number;
  height?: number;
  formatValue: (value: number) => string;
  className?: string;
  strokeClassName?: string;
  fillClassName?: string;
  ariaLabel: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipId = useId();

  const padX = 4;
  const padY = 6;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = values.map((v, i) => {
    const x = round2(padX + (i / (values.length - 1)) * innerW);
    const y = round2(padY + innerH - ((v - min) / range) * innerH);
    return { x, y };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padY} L ${points[0].x} ${height - padY} Z`;

  function setIndexFromClientX(clientX: number) {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const idx = Math.round(ratio * (values.length - 1));
    setActiveIndex(idx);
  }

  function handleKeyDown(e: KeyboardEvent<SVGSVGElement>) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(values.length - 1, (prev ?? -1) + 1));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(0, (prev ?? values.length) - 1));
    } else if (e.key === "Escape") {
      setActiveIndex(null);
    }
  }

  const active = activeIndex !== null ? points[activeIndex] : null;
  const activeValue = activeIndex !== null ? values[activeIndex] : null;
  const activeLabel = activeIndex !== null ? labels[activeIndex] : null;

  return (
    <div className={`relative ${className}`} style={{ width, height }}>
      <svg
        ref={svgRef}
        role="img"
        aria-label={ariaLabel}
        tabIndex={0}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="cursor-crosshair rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600"
        onMouseMove={(e) => setIndexFromClientX(e.clientX)}
        onMouseLeave={() => setActiveIndex(null)}
        onFocus={() => setActiveIndex(values.length - 1)}
        onBlur={() => setActiveIndex(null)}
        onKeyDown={handleKeyDown}
        aria-describedby={active ? tooltipId : undefined}
      >
        <path d={areaPath} className={fillClassName} stroke="none" />
        <path
          d={linePath}
          className={strokeClassName}
          fill="none"
          strokeWidth={1.75}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {active && (
          <g className="motion-reduce:[&_*]:!transition-none">
            <line
              x1={active.x}
              y1={padY}
              x2={active.x}
              y2={height - padY}
              className="stroke-zinc-300"
              strokeWidth={1}
              strokeDasharray="2,2"
            />
            <circle
              cx={active.x}
              cy={active.y}
              r={3}
              className={`${strokeClassName} fill-white`}
              strokeWidth={1.75}
            />
          </g>
        )}
      </svg>
      {active && activeValue !== null && (
        <div
          id={tooltipId}
          role="status"
          className="pointer-events-none absolute -top-9 z-10 -translate-x-1/2 whitespace-nowrap rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-semibold text-zinc-800 shadow-md"
          style={{ left: Math.min(Math.max(active.x, 28), width - 28) }}
        >
          {formatValue(activeValue)}
          <span className="ml-1 font-normal text-zinc-500">{activeLabel}</span>
        </div>
      )}
    </div>
  );
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

"use client";

import { useRef, useState } from "react";
import { TrendingDown, TrendingUp, Minus } from "lucide-react";

const WIDTH = 240;
const HEIGHT = 72;
const PAD_X = 6;
const PAD_Y = 12;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function pointsFor(values: number[]): { x: number; y: number }[] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const step = (WIDTH - PAD_X * 2) / (values.length - 1);
  return values.map((v, i) => {
    const x = round2(PAD_X + i * step);
    const normalized = (v - min) / range;
    const y = round2(HEIGHT - PAD_Y - normalized * (HEIGHT - PAD_Y * 2));
    return { x, y };
  });
}

/**
 * The detail pane's hero visualization. The latest value and its trend are rendered as plain,
 * always-visible text above the chart — the crosshair only ever adds detail on top of that, it
 * never gates the headline number behind a hover. The crosshair itself is a purely ephemeral,
 * component-local `activeIndex`: reachable by mouse (nearest point) or keyboard (focus + arrow
 * keys), and it never writes to any state outside this file.
 */
export function ResponseSparkline({ valuesHours, ticketId }: { valuesHours: number[]; ticketId: string }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const points = pointsFor(valuesHours);
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const latest = valuesHours[valuesHours.length - 1];
  const prior = valuesHours[valuesHours.length - 2];
  const delta = latest - prior;
  const touchLabels = valuesHours.map((_, i) =>
    i === valuesHours.length - 1 ? "Latest touch" : `${valuesHours.length - 1 - i} touch${valuesHours.length - 1 - i === 1 ? "" : "es"} ago`,
  );

  function handleMove(e: React.MouseEvent<SVGSVGElement>) {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = ((e.clientX - rect.left) / rect.width) * WIDTH;
    let closest = 0;
    let closestDist = Infinity;
    points.forEach((p, i) => {
      const dist = Math.abs(p.x - relX);
      if (dist < closestDist) {
        closestDist = dist;
        closest = i;
      }
    });
    setActiveIndex(closest);
  }

  function handleKeyDown(e: React.KeyboardEvent<SVGSVGElement>) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveIndex((cur) => Math.min(valuesHours.length - 1, (cur ?? valuesHours.length - 1) + 1));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveIndex((cur) => Math.max(0, (cur ?? valuesHours.length - 1) - 1));
    }
  }

  const active = activeIndex !== null ? points[activeIndex] : null;

  return (
    <div className="max-w-sm">
      <div className="flex items-baseline gap-2">
        <span className="text-[20px] font-semibold tabular-nums text-zinc-50">{latest}h</span>
        <span
          className={`inline-flex items-center gap-0.5 text-[12px] font-medium tabular-nums ${
            delta < 0 ? "text-emerald-400" : delta > 0 ? "text-rose-400" : "text-zinc-400"
          }`}
        >
          {delta < 0 ? (
            <TrendingDown className="h-3 w-3" aria-hidden="true" />
          ) : delta > 0 ? (
            <TrendingUp className="h-3 w-3" aria-hidden="true" />
          ) : (
            <Minus className="h-3 w-3" aria-hidden="true" />
          )}
          {Math.abs(delta)}h vs prior touch
        </span>
      </div>
      <p className="mt-0.5 text-[11px] font-normal text-zinc-400">Response time across the last 6 touches</p>

      <div className="relative mt-2">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          width="100%"
          height={HEIGHT}
          role="img"
          aria-label={`Response time trend for ${ticketId}: ${valuesHours.join(", ")} hours, most recent last. Use arrow keys to inspect each touch.`}
          tabIndex={0}
          className="block outline-none focus-visible:shadow-[0_0_0_2px_#09090b,0_0_0_4px_#34d399]"
          onMouseMove={handleMove}
          onMouseLeave={() => setActiveIndex(null)}
          onFocus={() => setActiveIndex(valuesHours.length - 1)}
          onBlur={() => setActiveIndex(null)}
          onKeyDown={handleKeyDown}
        >
          {active ? (
            <line
              x1={active.x}
              x2={active.x}
              y1={PAD_Y / 2}
              y2={HEIGHT - PAD_Y / 2}
              stroke="#ffffff"
              strokeOpacity={0.12}
              strokeWidth={1}
            />
          ) : null}
          <path d={path} fill="none" stroke="#34d399" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
          {points.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={activeIndex === i ? 3 : 2}
              fill={activeIndex === i ? "#34d399" : "#09090b"}
              stroke="#34d399"
              strokeWidth={1}
            />
          ))}
        </svg>

        {active ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-max -translate-x-1/2 -translate-y-[calc(100%+6px)] rounded-md border border-white/10 bg-zinc-800 px-2 py-1 text-[11px] font-medium tabular-nums text-zinc-50 shadow-lg shadow-black/40"
            style={{ left: `${(active.x / WIDTH) * 100}%`, top: `${(active.y / HEIGHT) * 100}%` }}
          >
            {touchLabels[activeIndex!]} · {valuesHours[activeIndex!]}h
          </div>
        ) : null}
      </div>

      <div aria-live="polite" className="sr-only">
        {active ? `${touchLabels[activeIndex!]}: ${valuesHours[activeIndex!]} hours.` : ""}
      </div>
    </div>
  );
}

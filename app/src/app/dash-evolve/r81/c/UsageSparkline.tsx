"use client";

import { useId, useMemo, useState } from "react";
import { formatDateShort } from "./format";
import { FOCUS_RING } from "./ui";

const VB_W = 440;
const VB_H = 120;
const PAD = { top: 14, right: 8, bottom: 8, left: 8 };

function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function UsageSparkline({ points, dates }: { points: number[]; dates: readonly string[] }) {
  const uid = useId();
  const [active, setActive] = useState<number | null>(null);

  const geometry = useMemo(() => {
    const max = Math.max(...points, 100);
    const min = Math.min(...points, 0);
    const span = Math.max(max - min, 1);
    const plotW = VB_W - PAD.left - PAD.right;
    const plotH = VB_H - PAD.top - PAD.bottom;
    const xAt = (i: number) => r2(PAD.left + (points.length === 1 ? plotW / 2 : (i * plotW) / (points.length - 1)));
    const yAt = (v: number) => r2(PAD.top + plotH - ((v - min) / span) * plotH);
    const coords = points.map((v, i) => ({ x: xAt(i), y: yAt(v), value: v, date: dates[i] }));
    const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
    const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${r2(PAD.top + plotH)} L ${coords[0].x} ${r2(PAD.top + plotH)} Z`;
    return { coords, linePath, areaPath, plotBottom: r2(PAD.top + plotH), plotTop: PAD.top };
  }, [points, dates]);

  const first = geometry.coords[0];
  const last = geometry.coords[geometry.coords.length - 1];
  const deltaPct = Math.round(((last.value - first.value) / first.value) * 100);
  const activePoint = active !== null ? geometry.coords[active] : null;
  const pct = (n: number, total: number) => `${r2((n / total) * 100)}%`;

  return (
    <div className="my-4">
      <div className="relative" onMouseLeave={() => setActive(null)}>
        <svg
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="h-auto w-full touch-none"
          role="img"
          aria-label={`Usage index over the last twelve weeks. Started at ${first.value}, now ${last.value}, a ${deltaPct > 0 ? "gain" : "decline"} of ${Math.abs(deltaPct)}%.`}
        >
          <defs>
            <linearGradient id={`${uid}-fill`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6d28d9" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#6d28d9" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={geometry.areaPath} fill={`url(#${uid}-fill)`} stroke="none" />
          <path d={geometry.linePath} fill="none" stroke="#6d28d9" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />

          {activePoint && (
            <>
              <line x1={activePoint.x} y1={geometry.plotTop} x2={activePoint.x} y2={geometry.plotBottom} stroke="#6d28d9" strokeWidth={1} strokeOpacity={0.35} />
              <circle cx={activePoint.x} cy={activePoint.y} r={4} fill="#6d28d9" stroke="white" strokeWidth={1.5} />
            </>
          )}
          {geometry.coords.map(
            (c, i) =>
              i !== active && <circle key={i} cx={c.x} cy={c.y} r={2} fill="#6d28d9" fillOpacity={0.5} />,
          )}
        </svg>

        {/* keyboard-accessible hover targets, one real button per week — not an SVG tabIndex */}
        <div className="absolute inset-0 flex">
          {geometry.coords.map((c, i) => (
            <button
              key={i}
              type="button"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              aria-label={`${formatDateShort(c.date)}: usage index ${c.value}`}
              className={`h-full flex-1 bg-transparent ${FOCUS_RING}`}
            />
          ))}
        </div>

        {activePoint && (
          <div
            role="tooltip"
            className="pointer-events-none absolute z-10 whitespace-nowrap rounded-md border border-zinc-200 bg-zinc-900 px-2.5 py-1.5 text-xs text-white shadow-md"
            style={{ left: pct(activePoint.x, VB_W), top: pct(activePoint.y, VB_H), transform: "translate(-50%, calc(-100% - 10px))" }}
          >
            <div className="font-bold tabular-nums">{activePoint.value}</div>
            <div className="text-zinc-300">{formatDateShort(activePoint.date)}</div>
          </div>
        )}
      </div>
      <div className="mt-1 flex justify-between text-[11px] font-medium text-zinc-500">
        <span>{formatDateShort(first.date)}</span>
        <span className={deltaPct >= 0 ? "text-emerald-700" : "text-rose-700"}>
          {deltaPct > 0 ? "+" : ""}
          {deltaPct}% over 12 weeks
        </span>
        <span>{formatDateShort(last.date)}</span>
      </div>
    </div>
  );
}

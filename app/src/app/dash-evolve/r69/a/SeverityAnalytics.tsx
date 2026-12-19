"use client";

import { useRef, useState } from "react";
import { CheckCircle2, TriangleAlert } from "lucide-react";
import { SegmentedControl } from "./ui";
import {
  PERIOD_SEVERITY,
  SEVERITY_BAR_CLASS,
  SEVERITY_LABEL,
  SEVERITY_ORDER,
  SEVERITY_TEXT_CLASS,
  throughputFor,
  throughputLabelsFor,
  throughputUnitFor,
  type Period,
} from "./data";

const PERIOD_OPTIONS: Array<{ value: Period; label: string }> = [
  { value: "today", label: "Today" },
  { value: "7d", label: "7d" },
  { value: "30d", label: "30d" },
];

/**
 * The left-panel severity analytics cluster. Its one piece of state is the period toggle, which
 * is read by both the bullet chart and the throughput sparkline below it and by nothing else on
 * the page — it never touches the workflow table's sort, the run feed's filters, or the
 * pin/peek state the right panel owns.
 */
export function SeverityAnalytics() {
  const [period, setPeriod] = useState<Period>("today");
  const bands = PERIOD_SEVERITY[period];
  const scaleMax = Math.max(...SEVERITY_ORDER.flatMap((s) => [bands[s].actual, bands[s].target])) * 1.15;

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-medium text-zinc-900">Incident severity</h3>
        <SegmentedControl options={PERIOD_OPTIONS} value={period} onChange={setPeriod} label="Severity analytics period" />
      </div>

      <ul className="flex min-w-0 flex-col gap-3">
        {SEVERITY_ORDER.map((sev) => {
          const { actual, target } = bands[sev];
          const actualPct = (actual / scaleMax) * 100;
          const targetPct = (target / scaleMax) * 100;
          const overTarget = actual > target;
          return (
            <li key={sev} className="min-w-0">
              <div className="flex min-w-0 items-baseline justify-between gap-2">
                <span className={`text-xs font-medium ${SEVERITY_TEXT_CLASS[sev]}`}>{SEVERITY_LABEL[sev]}</span>
                <span className="shrink-0 text-xs font-normal tabular-nums text-zinc-500">
                  <span className="font-medium tabular-nums text-zinc-900">{actual}</span> / target {target}
                </span>
              </div>
              <div role="img" aria-label={`${SEVERITY_LABEL[sev]}: ${actual} actual against a target of ${target}, ${overTarget ? "over" : "within"} target`} className="relative mt-1 h-5 w-full min-w-0 rounded-sm bg-zinc-100">
                <div className={`absolute inset-y-0 left-0 rounded-sm ${SEVERITY_BAR_CLASS[sev]}`} style={{ width: `${Math.min(100, actualPct)}%` }} />
                <div aria-hidden="true" className="absolute inset-y-0 w-0.5 bg-zinc-900" style={{ left: `${Math.min(100, targetPct)}%` }} />
              </div>
              <p className="mt-1 flex items-center gap-1 text-[11px] font-normal text-zinc-500">
                {overTarget ? (
                  <>
                    <TriangleAlert aria-hidden="true" className="size-3 shrink-0 text-amber-600" />
                    {actual - target} over target
                  </>
                ) : (
                  <>
                    <CheckCircle2 aria-hidden="true" className="size-3 shrink-0 text-emerald-600" />
                    Within target
                  </>
                )}
              </p>
            </li>
          );
        })}
      </ul>

      <div className="border-t border-zinc-100 pt-4">
        <ThroughputSparkline period={period} />
      </div>
    </div>
  );
}

function ThroughputSparkline({ period }: { period: Period }) {
  const values = throughputFor(period);
  const labels = throughputLabelsFor(period);
  const unit = throughputUnitFor(period);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [rovingIndex, setRovingIndex] = useState(0);
  const pointRefs = useRef<Map<number, HTMLButtonElement>>(new Map());

  const width = 280;
  const height = 72;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const coords = values.map((v, i) => ({
    x: (i / (values.length - 1)) * width,
    y: height - 10 - ((v - min) / span) * (height - 20),
  }));
  const path = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");

  function moveRoving(key: string) {
    let next = rovingIndex;
    if (key === "ArrowRight") next = Math.min(values.length - 1, rovingIndex + 1);
    else if (key === "ArrowLeft") next = Math.max(0, rovingIndex - 1);
    else if (key === "Home") next = 0;
    else if (key === "End") next = values.length - 1;
    else return;
    setRovingIndex(next);
    pointRefs.current.get(next)?.focus();
  }

  const shownIndex = activeIndex ?? null;
  const shownCoord = shownIndex !== null ? coords[shownIndex] : null;

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex min-w-0 items-baseline justify-between gap-2">
        <h3 className="text-sm font-medium text-zinc-900">Throughput</h3>
        <span className="shrink-0 text-xs font-normal text-zinc-500">{unit}</span>
      </div>

      <div className="relative min-w-0 overflow-hidden rounded-lg border border-zinc-100 bg-zinc-50/60 px-1 py-2">
        <svg viewBox={`0 0 ${width} ${height}`} className="block h-[72px] w-full text-blue-600" preserveAspectRatio="none">
          <path d={path} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          {shownCoord && (
            <line x1={shownCoord.x} x2={shownCoord.x} y1={4} y2={height - 4} stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="2 2" />
          )}
          {shownCoord && <circle cx={shownCoord.x} cy={shownCoord.y} r="3" fill="currentColor" />}
        </svg>

        {coords.map((c, i) => (
          <button
            key={i}
            ref={(el) => {
              if (el) pointRefs.current.set(i, el);
              else pointRefs.current.delete(i);
            }}
            type="button"
            tabIndex={rovingIndex === i ? 0 : -1}
            aria-label={`${labels[i]}: ${values[i]} ${unit}`}
            onMouseEnter={() => setActiveIndex(i)}
            onMouseLeave={() => setActiveIndex((cur) => (cur === i ? null : cur))}
            onFocus={() => {
              setRovingIndex(i);
              setActiveIndex(i);
            }}
            onBlur={() => setActiveIndex((cur) => (cur === i ? null : cur))}
            onKeyDown={(e) => {
              if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
                e.preventDefault();
                moveRoving(e.key);
              }
            }}
            style={{ left: `${(i / (values.length - 1)) * 100}%`, width: `${100 / values.length}%` }}
            className="absolute inset-y-0 -translate-x-1/2 rounded focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600"
          />
        ))}

        <div
          role="status"
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium tabular-nums text-zinc-900 shadow-md transition-opacity motion-reduce:transition-none"
          style={{
            left: shownCoord ? `clamp(8%, ${(shownCoord.x / width) * 100}%, 92%)` : "50%",
            top: shownCoord ? `${(shownCoord.y / height) * 100}%` : "50%",
            opacity: shownCoord ? 1 : 0,
          }}
        >
          {shownIndex !== null ? `${labels[shownIndex]} · ${values[shownIndex]} ${unit}` : ""}
        </div>
      </div>
      <p className="text-[11px] font-normal text-zinc-500">Hover or use arrow keys on the line to read each point.</p>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import type { RiskFactor, Severity } from "./data";
import { formatCurrencyCompact, formatDateShort } from "./format";
import { FilterChip, SegmentedControl, SeverityBadge } from "./ui";

type SortKey = "severity" | "impact" | "recent";

const SORT_OPTIONS = [
  { value: "severity", label: "Severity" },
  { value: "impact", label: "ARR impact" },
  { value: "recent", label: "Most recent" },
];

const SEVERITY_RANK: Record<Severity, number> = { critical: 0, high: 1, medium: 2, low: 3 };
const SEVERITY_FILTERS: { value: Severity | "all"; label: string }[] = [
  { value: "all", label: "All severities" },
  { value: "critical", label: "Critical" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** A tiny, purely decorative trend path — direction is always restated as icon + text alongside it. */
function TrendMark({ trend }: { trend: number[] }) {
  const w = 56;
  const h = 20;
  const max = Math.max(...trend);
  const min = Math.min(...trend);
  const span = Math.max(max - min, 1);
  const pts = trend.map((v, i) => {
    const x = r2((i / (trend.length - 1)) * w);
    const y = r2(h - 3 - ((v - min) / span) * (h - 6));
    return `${x},${y}`;
  });
  const delta = trend[trend.length - 1] - trend[0];
  const Icon = delta > 0 ? ArrowUp : delta < 0 ? ArrowDown : Minus;
  return (
    <span className="inline-flex items-center gap-1.5">
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true">
        <polyline points={pts.join(" ")} fill="none" stroke="#a1a1aa" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="inline-flex items-center gap-0.5 text-xs font-medium tabular-nums text-zinc-600">
        <Icon className="h-3 w-3" aria-hidden="true" />
        {Math.abs(delta)}
      </span>
    </span>
  );
}

export function RiskFactorList({ factors }: { factors: RiskFactor[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("severity");
  const [severityFilter, setSeverityFilter] = useState<Severity | "all">("all");

  const rows = useMemo(() => {
    const filtered = factors.filter((f) => severityFilter === "all" || f.severity === severityFilter);
    const sorted = [...filtered];
    if (sortKey === "severity") sorted.sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]);
    if (sortKey === "impact") sorted.sort((a, b) => b.impactArr - a.impactArr);
    if (sortKey === "recent") sorted.sort((a, b) => (a.detectedDate < b.detectedDate ? 1 : -1));
    return sorted;
  }, [factors, sortKey, severityFilter]);

  return (
    <div className="min-w-0">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter risk factors by severity">
          {SEVERITY_FILTERS.map((opt) => (
            <FilterChip key={opt.value} selected={severityFilter === opt.value} onClick={() => setSeverityFilter(opt.value)}>
              {opt.label}
            </FilterChip>
          ))}
        </div>
        <SegmentedControl ariaLabel="Sort risk factors by" options={SORT_OPTIONS} value={sortKey} onChange={(v) => setSortKey(v as SortKey)} />
      </div>

      <ul role="list" aria-label="Risk factors" className="mt-4 divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-white">
        {rows.length === 0 && <li className="px-4 py-6 text-center text-sm text-zinc-500">No risk factors match this filter.</li>}
        {rows.map((f) => (
          <li key={f.id} className="flex min-w-0 flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <SeverityBadge tone={f.severity}>{f.severity}</SeverityBadge>
                <span className="truncate text-sm font-bold text-zinc-900">{f.title}</span>
              </div>
              <p className="mt-1 max-w-[65ch] text-sm text-zinc-600">{f.description}</p>
              <p className="mt-1 text-xs text-zinc-500">Detected {formatDateShort(f.detectedDate)}</p>
            </div>
            <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-center sm:gap-1.5">
              <span className="text-sm font-bold tabular-nums text-zinc-900" style={{ fontFamily: "var(--font-display-grotesk)" }}>
                {formatCurrencyCompact(f.impactArr)}
              </span>
              <TrendMark trend={f.trend} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

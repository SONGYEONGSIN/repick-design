"use client";

import { useState } from "react";
import type { CaseItem, Category } from "./data";
import { CATEGORY_LABEL } from "./data";
import {
  activeCases,
  breachRate,
  capacityLoadPct,
  countsByCategory,
  dailyVolume,
  unassignedActiveCases,
  withinPeriod,
  type PeriodWindow,
} from "./selectors";
import { formatPercent } from "./format";
import { Card, CapacityBar, FOCUS_RING, SegmentedControl } from "./ui";

interface LeftRailProps {
  cases: CaseItem[];
  period: PeriodWindow;
  onSetPeriod: (p: PeriodWindow) => void;
  categoryFilter: Category | "all";
  onSetCategoryFilter: (c: Category | "all") => void;
  onFocusCase: (id: string) => void;
}

const PERIOD_OPTIONS: { value: PeriodWindow; label: string }[] = [
  { value: "24h", label: "24h" },
  { value: "7d", label: "7d" },
  { value: "30d", label: "30d" },
];

function breachTone(pct: number): "teal" | "amber" | "rose" {
  if (pct >= 50) return "rose";
  if (pct >= 25) return "amber";
  return "teal";
}

export function LeftRail({ cases, period, onSetPeriod, categoryFilter, onSetCategoryFilter, onFocusCase }: LeftRailProps) {
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  const active = activeCases(cases);
  const unassigned = unassignedActiveCases(cases);
  const breach = breachRate(cases);
  const capacity = capacityLoadPct(cases);
  const categoryCounts = countsByCategory(cases);
  const volume = dailyVolume(cases, 7);
  const windowDays: Record<PeriodWindow, number> = { "24h": 1, "7d": 7, "30d": 7 };
  const inWindowDays = windowDays[period];
  const newInPeriod = withinPeriod(cases, period).length;
  const maxVolume = Math.max(...volume.map((v) => v.count), 1);
  const hovered = hoveredBar !== null ? volume[hoveredBar] : null;

  const maxCategoryCount = Math.max(...Object.values(categoryCounts), 1);

  return (
    <div className="flex min-w-0 flex-col gap-4 lg:h-full lg:overflow-y-auto">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="min-w-0 truncate text-sm font-semibold text-zinc-900">Queue summary</h2>
          <SegmentedControl ariaLabel="Summary period" options={PERIOD_OPTIONS} value={period} onChange={onSetPeriod} />
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-zinc-50 p-3">
            <dt className="text-xs text-zinc-500">Active cases</dt>
            <dd className="mt-0.5 font-[var(--font-display-wide)] text-2xl font-semibold tabular-nums text-zinc-900">
              {active.length}
            </dd>
          </div>
          <div className="rounded-lg bg-zinc-50 p-3">
            <dt className="text-xs text-zinc-500">Unassigned</dt>
            <dd className="mt-0.5 font-[var(--font-display-wide)] text-2xl font-semibold tabular-nums text-zinc-900">
              {unassigned.length}
            </dd>
          </div>
        </dl>

        <div className="mt-4 border-t border-zinc-100 pt-4">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-zinc-500">New in last {period}</span>
            <span className="font-[var(--font-display-wide)] text-lg font-semibold tabular-nums text-zinc-900">
              {newInPeriod}
            </span>
          </div>
          <div className="mt-3 flex h-16 items-end gap-1.5" role="group" aria-label="Daily case volume, last 7 days">
            {volume.map((v, i) => {
              const inWindow = period === "24h" ? i === volume.length - 1 : true;
              const dimmed = inWindowDays <= 1 ? !inWindow : false;
              const heightPct = Math.max(8, (v.count / maxVolume) * 100);
              return (
                <button
                  key={v.key}
                  type="button"
                  onMouseEnter={() => setHoveredBar(i)}
                  onMouseLeave={() => setHoveredBar((h) => (h === i ? null : h))}
                  onFocus={() => setHoveredBar(i)}
                  onBlur={() => setHoveredBar((h) => (h === i ? null : h))}
                  aria-label={`${v.label}: ${v.count} case${v.count === 1 ? "" : "s"}`}
                  className={`group flex-1 rounded-t-sm transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
                    dimmed ? "bg-zinc-200" : hoveredBar === i ? "bg-teal-700" : "bg-teal-500"
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              );
            })}
          </div>
          <p className="mt-1.5 text-center text-xs text-zinc-500" aria-live="polite">
            {hovered ? `${hovered.label}: ${hovered.count} case${hovered.count === 1 ? "" : "s"}` : "Hover or focus a bar for its day"}
          </p>
        </div>
      </Card>

      <Card>
        <h2 className="text-sm font-semibold text-zinc-900">SLA &amp; capacity</h2>
        <div className="mt-3 space-y-3">
          <div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-zinc-500">Breach rate</span>
              <span
                className={`text-sm font-semibold tabular-nums ${
                  breachTone(breach) === "rose" ? "text-rose-700" : breachTone(breach) === "amber" ? "text-amber-700" : "text-teal-700"
                }`}
              >
                {formatPercent(breach)}
              </span>
            </div>
            <div className="mt-1.5">
              <CapacityBar pct={breach} tone={breachTone(breach)} />
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              {breach >= 50 ? "High — most active cases are past their SLA window" : "Share of active cases past their SLA window"}
            </p>
          </div>
          <div>
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-zinc-500">Team capacity</span>
              <span
                className={`text-sm font-semibold tabular-nums ${capacity > 100 ? "text-rose-700" : "text-zinc-700"}`}
              >
                {formatPercent(capacity)}
              </span>
            </div>
            <div className="mt-1.5">
              <CapacityBar pct={capacity} tone={capacity > 100 ? "rose" : "teal"} />
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              {capacity > 100 ? "Over capacity — active caseload exceeds staffed target" : "Of staffed target caseload"}
            </p>
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-900">By category</h2>
          {categoryFilter !== "all" && (
            <button
              type="button"
              onClick={() => onSetCategoryFilter("all")}
              className={`rounded-md px-1.5 py-0.5 text-xs font-medium text-teal-700 hover:bg-teal-50 ${FOCUS_RING}`}
            >
              Clear
            </button>
          )}
        </div>
        <ul className="mt-3 space-y-2">
          {(Object.keys(CATEGORY_LABEL) as Category[]).map((cat) => {
            const count = categoryCounts[cat] ?? 0;
            const widthPct = Math.max(6, (count / maxCategoryCount) * 100);
            const isActive = categoryFilter === cat;
            return (
              <li key={cat}>
                <button
                  type="button"
                  onClick={() => onSetCategoryFilter(isActive ? "all" : cat)}
                  aria-pressed={isActive}
                  className={`flex w-full min-w-0 items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
                    isActive ? "bg-teal-50 ring-1 ring-teal-200" : "hover:bg-zinc-50"
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-xs ${isActive ? "font-medium text-teal-800" : "text-zinc-600"}`}>
                      {CATEGORY_LABEL[cat]}
                    </span>
                    <span className="mt-1 block h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                      <span
                        className={`block h-full rounded-full ${isActive ? "bg-teal-600" : "bg-zinc-400"}`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </span>
                  </span>
                  <span className="shrink-0 text-xs font-medium tabular-nums text-zinc-500">{count}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </Card>

      {unassigned.length > 0 && (
        <Card>
          <h2 className="text-sm font-semibold text-zinc-900">Needs an owner</h2>
          <ul className="mt-3 space-y-1">
            {unassigned.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => onFocusCase(c.id)}
                  className={`flex w-full min-w-0 items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-zinc-50 ${FOCUS_RING}`}
                >
                  <span className="min-w-0 flex-1 truncate text-zinc-700">{c.title}</span>
                  <span className="shrink-0 font-medium text-zinc-500">{c.id}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

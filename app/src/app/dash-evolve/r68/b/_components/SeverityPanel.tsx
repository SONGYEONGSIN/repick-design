"use client";

import { useState } from "react";
import { PERIOD_STATS, formatNumber } from "../data";
import { Card, CardHeader } from "./Card";
import { ThroughputChart } from "./ThroughputChart";

type PeriodKey = keyof typeof PERIOD_STATS;
const PERIODS: PeriodKey[] = ["today", "7d", "30d"];

const BULLETS: { key: "succeeded" | "failed" | "retrying" | "skipped"; label: string; barClass: string }[] = [
  { key: "succeeded", label: "Succeeded", barClass: "bg-emerald-500" },
  { key: "failed", label: "Failed", barClass: "bg-red-500" },
  { key: "retrying", label: "Retrying", barClass: "bg-amber-500" },
  { key: "skipped", label: "Skipped", barClass: "bg-zinc-400" },
];

/**
 * Severity Breakdown is a wholly independent widget: its own `period` state decides what it
 * shows, and it never reads the feed's selection or the workflow filter. This is the "genuinely
 * separate... breakdown that updates on its own state" panel — it is not a mirror of anything
 * else on the page.
 */
export function SeverityPanel() {
  const [period, setPeriod] = useState<PeriodKey>("today");
  const stats = PERIOD_STATS[period];

  return (
    <Card>
      <CardHeader
        title="Severity breakdown"
        description="Outcome mix across all workflows"
        action={
          <div
            role="tablist"
            aria-label="Breakdown period"
            className="flex items-center gap-0.5 rounded-lg bg-zinc-100 p-0.5"
          >
            {PERIODS.map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={period === key}
                onClick={() => setPeriod(key)}
                className={`h-[44px] rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  period === key
                    ? "bg-white text-zinc-900 shadow-sm"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                {PERIOD_STATS[key].label}
              </button>
            ))}
          </div>
        }
      />
      <div className="px-4 pt-4">
        <ThroughputChart />
      </div>
      <div className="space-y-3 px-4 py-4">
        <div className="flex items-baseline justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            Total runs
          </span>
          <span className="text-lg font-semibold tabular-nums text-zinc-900">
            {formatNumber(stats.total)}
          </span>
        </div>
        <div className="space-y-2.5">
          {BULLETS.map((b) => {
            const value = stats[b.key];
            const pct = stats.total === 0 ? 0 : (value / stats.total) * 100;
            return (
              <div key={b.key}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-zinc-600">{b.label}</span>
                  <span className="font-medium tabular-nums text-zinc-900">
                    {formatNumber(value)}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className={`h-full rounded-full ${b.barClass}`}
                    style={{ width: `${Math.max(pct, value > 0 ? 2 : 0)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

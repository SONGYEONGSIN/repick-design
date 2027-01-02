"use client";

import { ArrowDownRight, ArrowUpRight, Users } from "lucide-react";
import { PERIODS, type Period, type WorkspaceData } from "./data";
import { formatSignedPercent, formatUsdCompact } from "./format";
import { Sparkline } from "./Sparkline";
import { Card, SectionEyebrow, SegmentedControl } from "./ui";

export function HeroStrip({
  workspace,
  period,
  onPeriodChange,
}: {
  workspace: WorkspaceData;
  period: Period;
  onPeriodChange: (p: Period) => void;
}) {
  const data = workspace.hero.periods[period];
  const periodLabel = PERIODS.find((p) => p.value === period)?.label ?? period;
  const up = data.deltaPct >= 0;
  const membersUp = workspace.hero.membersDeltaPct >= 0;

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="sr-only">Key metrics</h2>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SectionEyebrow>Net revenue &middot; {periodLabel}</SectionEyebrow>
            <SegmentedControl
              ariaLabel="Revenue time range"
              options={PERIODS.map((p) => ({ value: p.value, label: p.label }))}
              value={period}
              onChange={(v) => onPeriodChange(v as Period)}
            />
          </div>
          <div className="mt-2 flex flex-wrap items-end gap-x-4 gap-y-2">
            <p className="text-[34px] font-bold leading-none tracking-tight text-zinc-900 tabular-nums sm:text-[40px]">
              {formatUsdCompact(data.revenue)}
            </p>
            <span
              className={`mb-0.5 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[13px] font-semibold tabular-nums ${
                up
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-rose-50 text-rose-700"
              }`}
            >
              {up ? (
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {formatSignedPercent(data.deltaPct)}
            </span>
          </div>
          <div className="mt-3">
            <Sparkline
              values={data.series}
              labels={data.series.map((_, i) => `Pt ${i + 1}`)}
              width={340}
              height={64}
              ariaLabel={`Revenue trend over the last ${periodLabel}`}
              formatValue={(v) => formatUsdCompact(v)}
              className="max-w-full"
            />
          </div>
        </div>

        <div
          className="h-px w-full bg-zinc-100 lg:h-20 lg:w-px"
          aria-hidden="true"
        />

        <div className="shrink-0 lg:w-48">
          <SectionEyebrow>Active members</SectionEyebrow>
          <div className="mt-2 flex items-end gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
              <Users className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <p className="text-[34px] font-bold leading-none tracking-tight text-zinc-900 tabular-nums sm:text-[40px]">
              {workspace.hero.membersLabel}
            </p>
          </div>
          <p className="mt-2 text-sm text-zinc-600">
            {workspace.hero.membersDeltaPct === 0 ? (
              "No change this period"
            ) : (
              <span
                className={membersUp ? "text-emerald-700" : "text-rose-700"}
              >
                {formatSignedPercent(workspace.hero.membersDeltaPct)}
              </span>
            )}{" "}
            vs. last period
          </p>
        </div>
      </div>
    </Card>
  );
}

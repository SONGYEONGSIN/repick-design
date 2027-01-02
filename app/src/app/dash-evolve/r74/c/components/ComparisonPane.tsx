'use client';

import { ArrowDownRight, ArrowUpRight, Check, Minus, Monitor, Smartphone, Tablet, Users } from "lucide-react";
import type { PaneDelta, Variant } from "../lib/data";
import { compactFormatter, currencyFormatter, numberFormatter, percentFormatter, signed } from "../lib/data";
import MiniChart from "./MiniChart";

export type Metric = "rate" | "revenue";

type Props = {
  side: "control" | "treatment";
  variant: Variant;
  metric: Metric;
  onMetricChange: (m: Metric) => void;
  hoveredIndex: number | null;
  onHoverIndex: (i: number | null) => void;
  showDelta: boolean;
  delta: PaneDelta | null;
};

const deviceIcon = { Desktop: Monitor, Mobile: Smartphone, Tablet: Tablet } as const;

export default function ComparisonPane({
  side,
  variant,
  metric,
  onMetricChange,
  hoveredIndex,
  onHoverIndex,
  showDelta,
  delta,
}: Props) {
  const isTreatment = side === "treatment";
  const dotClass = isTreatment ? "bg-indigo-600" : "bg-zinc-400";
  const ringClass = isTreatment ? "ring-indigo-100" : "ring-zinc-200";

  const values = metric === "rate" ? variant.series.map((p) => p.rate) : variant.series.map((p) => p.revenuePerVisitor);
  const dayLabels = variant.series.map((p) => p.label);
  const formatValue = metric === "rate" ? (v: number) => percentFormatter.format(v) : (v: number) => currencyFormatter.format(v);

  const hoveredPoint = hoveredIndex !== null ? variant.series[hoveredIndex] : null;

  const lift = delta ? delta.ratePct : 0;
  const LiftIcon = lift > 0.05 ? ArrowUpRight : lift < -0.05 ? ArrowDownRight : Minus;
  const liftTone = lift > 0.05 ? "bg-emerald-50 text-emerald-700" : lift < -0.05 ? "bg-rose-50 text-rose-700" : "bg-zinc-100 text-zinc-600";

  return (
    <section
      aria-labelledby={`pane-heading-${side}`}
      className={`flex min-w-0 flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm ring-1 ${ringClass} sm:p-5`}
    >
      {/* Header: identity dot + name carry the side distinction in text, not color alone. */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className={`inline-flex h-2.5 w-2.5 shrink-0 rounded-full ${dotClass}`} aria-hidden="true" />
          <h2 id={`pane-heading-${side}`} className="text-sm font-bold text-zinc-900">
            {variant.name}
          </h2>
          <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600">
            {isTreatment ? "Variant B" : "Baseline"}
          </span>
          {showDelta && delta && isTreatment && (
            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${liftTone}`}>
              <LiftIcon className="h-3 w-3" aria-hidden="true" />
              {signed(delta.ratePct, 1)}% conv. rate vs Control
            </span>
          )}
        </div>

        {/* Per-pane metric toggle — scoped to THIS pane's own `metric` state only; switching it
            never touches the other pane's chart, series, or stats. */}
        <div role="group" aria-label={`${variant.name} chart metric`} className="flex items-center gap-0.5 rounded-full bg-zinc-100 p-0.5">
          <button
            type="button"
            aria-pressed={metric === "rate"}
            onClick={() => onMetricChange("rate")}
            className={`rounded-full px-2.5 py-1 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 ${
              metric === "rate" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600"
            }`}
          >
            Conv. rate
          </button>
          <button
            type="button"
            aria-pressed={metric === "revenue"}
            onClick={() => onMetricChange("revenue")}
            className={`rounded-full px-2.5 py-1 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 ${
              metric === "revenue" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600"
            }`}
          >
            Revenue / visitor
          </button>
        </div>
      </div>

      {/* Permanent headline stats — never hover-gated. Hover/focus on the chart below only adds
          the single-day detail line underneath it. */}
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="grid grid-cols-[auto_1fr] items-center gap-x-1.5 gap-y-0.5 rounded-lg border border-zinc-200 p-2.5">
          <Users className="col-start-1 row-start-1 h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
          <dt className="col-start-2 row-start-1 text-xs font-medium text-zinc-500">Visitors</dt>
          <dd className="col-span-2 col-start-1 row-start-2 text-base font-bold tabular-nums text-zinc-900">
            {compactFormatter.format(variant.totalVisitors)}
          </dd>
        </div>
        <div className="grid grid-cols-[auto_1fr] items-center gap-x-1.5 gap-y-0.5 rounded-lg border border-zinc-200 p-2.5">
          <Check className="col-start-1 row-start-1 h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
          <dt className="col-start-2 row-start-1 text-xs font-medium text-zinc-500">Conversions</dt>
          <dd className="col-span-2 col-start-1 row-start-2 text-base font-bold tabular-nums text-zinc-900">
            {compactFormatter.format(variant.totalConversions)}
          </dd>
        </div>
        <div className="grid grid-cols-[auto_1fr] items-center gap-x-1.5 gap-y-0.5 rounded-lg border border-zinc-200 bg-zinc-50 p-2.5">
          <ArrowUpRight className="col-start-1 row-start-1 h-3.5 w-3.5 text-zinc-600" aria-hidden="true" />
          <dt className="col-start-2 row-start-1 text-xs font-medium text-zinc-600">Conv. rate</dt>
          <dd className={`col-span-2 col-start-1 row-start-2 text-base font-bold tabular-nums ${isTreatment ? "text-indigo-700" : "text-zinc-900"}`}>
            {percentFormatter.format(variant.convRate)}
          </dd>
        </div>
        <div className="grid grid-cols-[auto_1fr] items-center gap-x-1.5 gap-y-0.5 rounded-lg border border-zinc-200 p-2.5">
          <Users className="col-start-1 row-start-1 h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
          <dt className="col-start-2 row-start-1 text-xs font-medium text-zinc-500">Revenue / visitor</dt>
          <dd className="col-span-2 col-start-1 row-start-2 text-base font-bold tabular-nums text-zinc-900">
            {currencyFormatter.format(variant.avgRevenuePerVisitor)}
          </dd>
        </div>
      </dl>

      {/* Chart + crosshair. `hoveredIndex`/`onHoverIndex` are this pane's own state, declared by
          the parent as `hoveredA`/`hoveredB` — hovering this chart never writes to the other pane. */}
      <div className="min-w-0">
        <p className="mb-1 text-xs font-medium text-zinc-500">
          Daily trend — {metric === "rate" ? "conversion rate" : "revenue per visitor"}
        </p>
        <MiniChart
          idPrefix={variant.name}
          values={values}
          dayLabels={dayLabels}
          colorClass={isTreatment ? "text-indigo-600" : "text-zinc-500"}
          hoveredIndex={hoveredIndex}
          onHoverIndex={onHoverIndex}
          formatValue={formatValue}
        />
        <p aria-live="polite" className="mt-1.5 min-h-[1.25rem] text-xs text-zinc-600">
          {hoveredPoint
            ? `${hoveredPoint.label}: ${formatValue(metric === "rate" ? hoveredPoint.rate : hoveredPoint.revenuePerVisitor)} · ${numberFormatter.format(
                hoveredPoint.visitors,
              )} visitors`
            : "Hover or focus a point on the chart to inspect that day."}
        </p>
      </div>

      {/* Device breakdown — a static mini-table, table-fixed + colgroup, no sort (not sortable,
          so no aria-sort is required), box-border cells so padding stays inside the % width. */}
      <div className="min-w-0">
        <h3 className="mb-1.5 text-xs font-bold text-zinc-700">By device</h3>
        <table className="w-full min-w-[260px] table-fixed border-collapse text-sm">
          <colgroup>
            <col style={{ width: "42%" }} />
            <col style={{ width: "29%" }} />
            <col style={{ width: "29%" }} />
          </colgroup>
          <thead>
            <tr className="border-b border-zinc-200 text-left text-xs text-zinc-500">
              <th scope="col" className="box-border py-1.5 pr-2 font-medium">
                Device
              </th>
              <th scope="col" className="box-border py-1.5 pr-2 text-right font-medium">
                Visitors
              </th>
              <th scope="col" className="box-border py-1.5 text-right font-medium">
                Conv. rate
              </th>
            </tr>
          </thead>
          <tbody>
            {variant.devices.map((row) => {
              const Icon = deviceIcon[row.device];
              const rate = row.conversions / row.visitors;
              return (
                <tr key={row.device} className="border-b border-zinc-100 last:border-0">
                  <td className="box-border py-1.5 pr-2">
                    <span className="flex items-center gap-1.5 text-zinc-700">
                      <Icon className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
                      <span className="block w-full truncate font-medium">{row.device}</span>
                    </span>
                  </td>
                  <td className="box-border whitespace-nowrap py-1.5 pr-2 text-right tabular-nums text-zinc-700">
                    {compactFormatter.format(row.visitors)}
                  </td>
                  <td className="box-border whitespace-nowrap py-1.5 text-right tabular-nums text-zinc-700">
                    {percentFormatter.format(rate)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}


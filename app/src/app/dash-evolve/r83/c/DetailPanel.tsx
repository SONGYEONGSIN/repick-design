"use client";

import { useState } from "react";
import { PinOff, Radar } from "lucide-react";
import {
  WINDOW_LABELS,
  driftScoreOf,
  formatDrift,
  formatValue,
  severityOf,
  trendOf,
  type Feature,
} from "./data";
import { BoxPlotMark } from "./BoxPlotMark";
import { Card, SecondaryButton, SegmentedControl, SeverityBadge } from "./ui";

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function TrendChart({ feature }: { feature: Feature }) {
  const values = trendOf(feature);
  const baselineMedian = feature.baseline.median;
  const width = 320;
  const height = 120;
  const padX = 28;
  const padY = 16;
  const plotWidth = width - padX * 2;
  const plotHeight = height - padY * 2;

  const domainMin = Math.min(baselineMedian, ...values);
  const domainMax = Math.max(baselineMedian, ...values);
  const span = domainMax - domainMin || 1;
  const pad = span * 0.15;
  const lo = domainMin - pad;
  const hi = domainMax + pad;
  const fullSpan = hi - lo || 1;

  function x(i: number): number {
    return round2(padX + (i / (values.length - 1)) * plotWidth);
  }
  function y(v: number): number {
    return round2(padY + (1 - (v - lo) / fullSpan) * plotHeight);
  }

  const points = values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const baselineY = y(baselineMedian);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="block w-full" role="img" aria-hidden="true">
      <line x1={padX} x2={width - padX} y1={baselineY} y2={baselineY} className="stroke-zinc-500" strokeWidth={1} strokeDasharray="3,3" />
      <polyline points={points} fill="none" className="stroke-cyan-400" strokeWidth={2} />
      {values.map((v, i) => (
        <circle key={WINDOW_LABELS[i]} cx={x(i)} cy={y(v)} r={2.5} className="fill-cyan-400" />
      ))}
    </svg>
  );
}

export function DetailPanel({ feature, onClear }: { feature: Feature | undefined; onClear: () => void }) {
  const [view, setView] = useState<"trend" | "compare">("trend");

  if (!feature) {
    return (
      <Card className="flex min-w-0 flex-col items-start gap-2 p-5 text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
        <span className="flex min-w-0 items-center gap-2.5">
          <Radar className="h-5 w-5 shrink-0 text-zinc-400" aria-hidden="true" />
          <span className="text-sm">Pin a feature above to inspect its trend and distribution here.</span>
        </span>
      </Card>
    );
  }

  const severity = severityOf(feature);
  const score = driftScoreOf(feature);
  const trend = trendOf(feature);

  return (
    <Card className="min-w-0 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <h2 className="truncate text-sm font-medium text-zinc-100">{feature.name}</h2>
            <SeverityBadge severity={severity} />
          </div>
          <p className="mt-1 max-w-prose text-xs text-zinc-400">{feature.description}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <SegmentedControl
            ariaLabel="Detail view"
            value={view}
            onChange={(v) => setView(v as "trend" | "compare")}
            options={[
              { value: "trend", label: "Trend" },
              { value: "compare", label: "Compare" },
            ]}
          />
          <SecondaryButton onClick={onClear} aria-label={`Unpin ${feature.name}`} className="h-11 px-3">
            <PinOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Unpin</span>
          </SecondaryButton>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="min-w-0 rounded-lg border border-zinc-800 bg-zinc-950/40 p-3">
          <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Current median</dt>
          <dd className="mt-1 truncate text-base font-bold tabular-nums text-zinc-50">
            {formatValue(feature.unit, feature.current.median)}
          </dd>
        </div>
        <div className="min-w-0 rounded-lg border border-zinc-800 bg-zinc-950/40 p-3">
          <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Baseline median</dt>
          <dd className="mt-1 truncate text-base font-bold tabular-nums text-zinc-50">
            {formatValue(feature.unit, feature.baseline.median)}
          </dd>
        </div>
        <div className="min-w-0 rounded-lg border border-zinc-800 bg-zinc-950/40 p-3">
          <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Drift score (IQR)</dt>
          <dd className="mt-1 truncate text-base font-bold tabular-nums text-zinc-50">{formatDrift(score)}</dd>
        </div>
        <div className="min-w-0 rounded-lg border border-zinc-800 bg-zinc-950/40 p-3">
          <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Severity</dt>
          <dd className="mt-1">
            <SeverityBadge severity={severity} />
          </dd>
        </div>
      </dl>

      <div className="mt-4 min-w-0">
        {view === "trend" ? (
          <div className="min-w-0">
            <TrendChart feature={feature} />
            <div className="mt-1 flex min-w-0 justify-between text-[11px] text-zinc-400">
              <span>{WINDOW_LABELS[0]} · {formatValue(feature.unit, trend[0])}</span>
              <span className="text-zinc-400">dashed line = baseline median</span>
              <span>{WINDOW_LABELS[WINDOW_LABELS.length - 1]} · {formatValue(feature.unit, trend[trend.length - 1])}</span>
            </div>
          </div>
        ) : (
          <div className="min-w-0 space-y-4">
            <div className="min-w-0">
              <p className="text-xs font-medium text-zinc-400">Baseline (training window)</p>
              <BoxPlotMark baseline={feature.baseline} current={feature.baseline} severity="stable" height={44} boxTop={14} boxHeight={16} />
              <p className="mt-1 text-xs tabular-nums text-zinc-400">
                min {formatValue(feature.unit, feature.baseline.min)} · Q1 {formatValue(feature.unit, feature.baseline.q1)} · med{" "}
                <span className="font-bold text-zinc-100">{formatValue(feature.unit, feature.baseline.median)}</span> · Q3{" "}
                {formatValue(feature.unit, feature.baseline.q3)} · max {formatValue(feature.unit, feature.baseline.max)}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-zinc-400">Current (this window)</p>
              <BoxPlotMark baseline={feature.baseline} current={feature.current} severity={severity} height={44} boxTop={14} boxHeight={16} />
              <p className="mt-1 text-xs tabular-nums text-zinc-400">
                min {formatValue(feature.unit, feature.current.min)} · Q1 {formatValue(feature.unit, feature.current.q1)} · med{" "}
                <span className="font-bold text-zinc-100">{formatValue(feature.unit, feature.current.median)}</span> · Q3{" "}
                {formatValue(feature.unit, feature.current.q3)} · max {formatValue(feature.unit, feature.current.max)}
              </p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

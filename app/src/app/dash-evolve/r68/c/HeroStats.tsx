"use client";

import type { ReactNode } from "react";
import { AlertOctagon, AlertTriangle, Gauge as GaugeIcon, Minus, Rocket, TrendingDown, TrendingUp } from "lucide-react";
import type { PeriodKey, PeriodMetrics } from "./data";
import { PERIOD_OPTIONS, fmtInt, fmtMs, fmtPct1, fmtPct3, fmtSignedBps, fmtSignedInt } from "./data";
import { Card, SegmentedControl, Sparkline, StatTile } from "./ui";

const WINDOW_LABEL: Record<PeriodKey, string> = { "7d": "the last 7 days", "30d": "the last 30 days", "90d": "the last 90 days" };

function Trend({ direction, tone, children }: { direction: "up" | "down" | "flat"; tone: "emerald" | "rose" | "amber" | "zinc"; children: ReactNode }) {
  const toneClass = tone === "emerald" ? "text-emerald-300" : tone === "rose" ? "text-rose-300" : tone === "amber" ? "text-amber-300" : "text-zinc-300";
  const Icon = direction === "up" ? TrendingUp : direction === "down" ? TrendingDown : Minus;
  return (
    <span className={`flex shrink-0 items-center gap-1 text-xs font-medium tabular-nums ${toneClass}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {children}
    </span>
  );
}

/**
 * The route's top region: one headline composite SLO figure (always "today," never itself
 * window-dependent) plus four inline secondary stats, each reduced from the same look-back window
 * the period toggle picks (`metrics`, from `periodMetrics`). Every value here is plain text before
 * any sparkline is even drawn, so nothing in this section is hover-gated — the interactive,
 * hover/click-driven widgets live below, in the SLO grid and the service directory table.
 */
export function HeroStats({ period, onPeriodChange, metrics }: { period: PeriodKey; onPeriodChange: (p: PeriodKey) => void; metrics: PeriodMetrics }) {
  const uptimeUp = metrics.deltaBps >= 0;
  const windowLabel = WINDOW_LABEL[period];

  const incidentsDiff = metrics.incidentsOpened - metrics.incidentsPrev;
  const deploysDiff = metrics.deploysShipped - metrics.deploysPrev;
  const latencyDiff = metrics.avgLatency - metrics.avgLatencyPrev;
  const burnDiff = metrics.burnedPct - metrics.burnedPrevPct;

  return (
    <Card>
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-400">Composite SLO attainment</h2>
          <div className="mt-1 flex min-w-0 flex-wrap items-baseline gap-3">
            <span className="text-4xl font-semibold tabular-nums text-zinc-50 sm:text-5xl" style={{ fontFamily: "var(--font-display-grotesk)" }}>
              {fmtPct3(metrics.current)}
            </span>
            <Trend direction={uptimeUp ? "up" : "down"} tone={uptimeUp ? "emerald" : "rose"}>
              {fmtSignedBps(metrics.deltaBps)}
            </Trend>
          </div>
          <p className="mt-1 text-xs font-normal text-zinc-400">Traffic-weighted across 8 services, vs the start of {windowLabel}</p>
        </div>
        <SegmentedControl label="Reporting window" options={PERIOD_OPTIONS.map((o) => ({ value: o.value, label: o.label }))} value={period} onChange={onPeriodChange} />
      </div>

      <div className="mt-4 h-16 w-full min-w-0">
        <Sparkline values={metrics.uptimeSeries} tone="teal" height={64} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <StatTile
          label="Error budget burned"
          value={fmtPct1(metrics.burnedPct)}
          icon={AlertOctagon}
          tone="text-zinc-50"
          trend={
            <Trend direction={burnDiff >= 0 ? "up" : "down"} tone={burnDiff >= 0 ? "rose" : "emerald"}>
              {fmtSignedBps(burnDiff * 100)}
            </Trend>
          }
          sparkline={<Sparkline values={metrics.burnSeries} tone="amber" height={24} />}
        />
        <StatTile
          label="Incidents opened"
          value={fmtInt(metrics.incidentsOpened)}
          icon={AlertTriangle}
          tone="text-zinc-50"
          trend={
            <Trend direction={incidentsDiff > 0 ? "up" : incidentsDiff < 0 ? "down" : "flat"} tone={incidentsDiff > 0 ? "rose" : incidentsDiff < 0 ? "emerald" : "zinc"}>
              {fmtSignedInt(incidentsDiff)}
            </Trend>
          }
          sparkline={<Sparkline values={metrics.incidentSeries} tone="rose" height={24} />}
        />
        <StatTile
          label="Deploys shipped"
          value={fmtInt(metrics.deploysShipped)}
          icon={Rocket}
          tone="text-zinc-50"
          trend={
            <Trend direction={deploysDiff > 0 ? "up" : deploysDiff < 0 ? "down" : "flat"} tone={deploysDiff > 0 ? "emerald" : deploysDiff < 0 ? "amber" : "zinc"}>
              {fmtSignedInt(deploysDiff)}
            </Trend>
          }
          sparkline={<Sparkline values={metrics.deploySeries} tone="teal" height={24} />}
        />
        <StatTile
          label="Avg P99 latency"
          value={fmtMs(metrics.avgLatency)}
          icon={GaugeIcon}
          tone="text-zinc-50"
          trend={
            <Trend direction={latencyDiff > 0 ? "up" : latencyDiff < 0 ? "down" : "flat"} tone={latencyDiff > 0 ? "rose" : latencyDiff < 0 ? "emerald" : "zinc"}>
              {fmtSignedInt(latencyDiff)} ms
            </Trend>
          }
          sparkline={<Sparkline values={metrics.latencySeries} tone="zinc" height={24} />}
        />
      </div>
    </Card>
  );
}

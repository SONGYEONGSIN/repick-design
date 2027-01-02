"use client";

import { useId, useState } from "react";
import { ChevronDown, TrendingUp, TrendingDown } from "lucide-react";
import type { Period, TileDef } from "../lib/data";
import { formatUnit } from "../lib/format";
import { ICONS, PALETTES, ACCENT } from "./tileMeta";
import { StackedBar, Sparkline, MiniBarChart, RadialProgress, ProgressBar } from "./charts";

// Carrier SLA's breakdown is three INDEPENDENT per-carrier rates, not parts
// that sum to the headline (unlike every other tile's breakdown, which is a
// true partition of its total). A proportional stacked bar would wrongly
// imply the three carriers add up to a whole, so it gets its own per-row
// progress rendering instead of the shared StackedBar.
function RateBreakdown({ items, colorVar }: { items: { label: string; value: number }[]; colorVar: string }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item.label} className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-normal text-zinc-700">{item.label}</span>
            <span className="tabular-nums font-medium text-zinc-900">{formatUnit(item.value, "percent")}</span>
          </div>
          <ProgressBar percent={item.value} colorVar={colorVar} label={`${item.label} on-time rate ${item.value}%`} />
        </li>
      ))}
    </ul>
  );
}

const RISK_TILES = new Set(["fraud-flags"]);
const FAVORABLE_TILES = new Set(["restock-rate", "resale-recovery"]);

function chipClasses(tileId: string) {
  if (RISK_TILES.has(tileId)) return "bg-red-50 text-red-700";
  if (FAVORABLE_TILES.has(tileId)) return "bg-green-50 text-green-700";
  return "bg-[#EEF1FB] text-[#2541B2]";
}

function spanClasses(size: "hero" | "small", expanded: boolean) {
  if (expanded) return "col-span-12";
  if (size === "hero") return "col-span-12 sm:col-span-6";
  return "col-span-12 sm:col-span-6 lg:col-span-4";
}

export function StatTile({
  tile,
  period,
  registerRef,
}: {
  tile: TileDef;
  period: Period;
  registerRef?: (el: HTMLDivElement | null) => void;
}) {
  // Each tile owns its own, fully independent expand/collapse boolean — this
  // is deliberately NOT a shared `selectedId` threaded through sibling
  // widgets. Expanding tile A never touches tile B's state, the table below,
  // or any other widget on the page.
  const [expanded, setExpanded] = useState(false);
  const [detailTab, setDetailTab] = useState<"breakdown" | "trend">("breakdown");
  const panelId = useId();
  const tabBaseId = useId();
  const titleId = useId();
  const series = tile.series[period];
  const hasTrend = series.trend.length > 1;
  const Icon = ICONS[tile.id];
  const palette = PALETTES[tile.id] ?? ["#2541B2", "#6C8EEB", "#C7D2F0"];
  const chip = chipClasses(tile.id);

  return (
    <div
      ref={registerRef}
      className={`${spanClasses(tile.size, expanded)} min-w-0 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition-[grid-column] duration-150 motion-reduce:transition-none`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${chip}`}>
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <h3 id={titleId} className="min-w-0 truncate text-[11px] font-medium uppercase tracking-wide text-zinc-600">
            {tile.title}
          </h3>
        </div>
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => setExpanded((v) => !v)}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2]"
        >
          {/* Accessible name comes from this sr-only text content, not a
              separate aria-label — nothing for it to mismatch against. */}
          <span className="sr-only">{expanded ? `Collapse ${tile.title} breakdown` : `Expand ${tile.title} breakdown`}</span>
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-150 motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="mt-3 flex items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <span
            className="font-[family-name:var(--font-display-wide)] text-3xl font-semibold tabular-nums text-zinc-900"
          >
            {formatUnit(series.value, tile.unit)}
          </span>
          <span className="flex items-center gap-1 text-xs font-medium text-zinc-600">
            {series.deltaGood ? (
              <TrendingUp className="h-3.5 w-3.5 text-green-600" aria-hidden="true" />
            ) : (
              <TrendingDown className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
            )}
            <span className={series.deltaGood ? "text-green-700" : "text-amber-700"}>
              {series.deltaPct.toFixed(1)}%
            </span>
            <span className="text-zinc-600">vs previous period</span>
          </span>
        </div>

        {tile.id === "open-returns" && !expanded && (
          <Sparkline points={series.trend} colorVar={ACCENT} />
        )}
        {tile.id === "restock-rate" && !expanded && (
          <RadialProgress percent={series.value} colorVar="#1F6F5C" label={`Restock rate ${series.value}%`} />
        )}
      </div>

      {tile.id === "refund-value" && !expanded && (
        <div className="mt-3">
          <MiniBarChart points={series.trend} unit="currency" colorVar={ACCENT} />
        </div>
      )}

      {tile.id === "carrier-sla" && !expanded && (
        <div className="mt-3">
          <ProgressBar percent={series.value} colorVar={ACCENT} label={`Carrier pickup SLA ${series.value}%`} />
        </div>
      )}

      <p className="mt-2 text-xs font-normal text-zinc-600">{tile.helpText}</p>

      {expanded && (
        <div id={panelId} className="mt-5 border-t border-zinc-100 pt-5">
          {hasTrend ? (
            <>
              <div role="tablist" aria-labelledby={titleId} className="mb-4 flex gap-1 rounded-full bg-zinc-100 p-1 w-fit">
                <button
                  type="button"
                  role="tab"
                  id={`${tabBaseId}-tab-breakdown`}
                  aria-selected={detailTab === "breakdown"}
                  aria-controls={`${tabBaseId}-panel-breakdown`}
                  onClick={() => setDetailTab("breakdown")}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2] ${
                    detailTab === "breakdown" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  Breakdown
                </button>
                <button
                  type="button"
                  role="tab"
                  id={`${tabBaseId}-tab-trend`}
                  aria-selected={detailTab === "trend"}
                  aria-controls={`${tabBaseId}-panel-trend`}
                  onClick={() => setDetailTab("trend")}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2] ${
                    detailTab === "trend" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  Trend
                </button>
              </div>
              {detailTab === "breakdown" ? (
                <div role="tabpanel" id={`${tabBaseId}-panel-breakdown`} aria-labelledby={`${tabBaseId}-tab-breakdown`}>
                  <h4 className="mb-3 text-[11px] font-medium uppercase tracking-wide text-zinc-600">
                    {tile.listNote}
                  </h4>
                  <StackedBar items={series.breakdown} unit={series.breakdownUnit} colors={palette} />
                </div>
              ) : (
                <div role="tabpanel" id={`${tabBaseId}-panel-trend`} aria-labelledby={`${tabBaseId}-tab-trend`}>
                  <h4 className="mb-3 text-[11px] font-medium uppercase tracking-wide text-zinc-600">
                    By period
                  </h4>
                  {tile.id === "refund-value" ? (
                    <MiniBarChart points={series.trend} unit="currency" colorVar={ACCENT} />
                  ) : (
                    <Sparkline points={series.trend} colorVar={ACCENT} width={220} height={56} />
                  )}
                </div>
              )}
            </>
          ) : (
            <div>
              <h4 className="mb-3 text-[11px] font-medium uppercase tracking-wide text-zinc-600">
                {tile.listNote}
              </h4>
              {tile.id === "carrier-sla" ? (
                <RateBreakdown items={series.breakdown} colorVar={ACCENT} />
              ) : (
                <StackedBar items={series.breakdown} unit={series.breakdownUnit} colors={palette} />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

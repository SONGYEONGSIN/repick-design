"use client";

import { useId, useMemo, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { groupBy, formatUSD, formatCompactUSD, formatPct, STATUS_LABEL, type ViewDimension, type BudgetStatus } from "../data";
import { layoutTreemap, type TreemapRect } from "../lib/treemap";

// Any group under 10% of the current view's total is folded into "Other" at the DATA level,
// before layout ever runs — see lib/treemap.ts. That keeps every rendered tile large enough for
// its headline label + amount to sit on as permanent text, never hover-only, never mid-digit
// truncated. 10% was chosen against this page's narrowest mandated desktop width (1280px, where
// the treemap card's own content area measures ~576px): at that width even the smallest surviving
// tile (10% → ~58px) comfortably fits a short label line plus a compact amount line.
const MIN_SHARE = 0.1;
const GAP_PX = 3;

interface DisplayItem {
  key: string;
  label: string;
  short: string;
  amount: number;
  priorAmount: number;
  deltaPct: number;
  status: BudgetStatus;
  merged: boolean;
  mergedCount: number;
}

function buildDisplayItems(dimension: ViewDimension, teamId: string | null): DisplayItem[] {
  const groups = groupBy(dimension, teamId);
  const total = groups.reduce((s, g) => s + g.amount, 0);
  if (total <= 0) return [];

  const kept: DisplayItem[] = [];
  let otherAmount = 0;
  let otherPrior = 0;
  let otherCount = 0;
  for (const g of groups) {
    if (g.amount / total < MIN_SHARE) {
      otherAmount += g.amount;
      otherPrior += g.priorAmount;
      otherCount += 1;
    } else {
      kept.push({
        key: g.id,
        label: g.label,
        short: g.short,
        amount: g.amount,
        priorAmount: g.priorAmount,
        deltaPct: g.deltaPct,
        status: g.status,
        merged: false,
        mergedCount: 0,
      });
    }
  }
  if (otherCount > 0) {
    kept.push({
      key: "other",
      label: `Other (${otherCount})`,
      short: "Other",
      amount: otherAmount,
      priorAmount: otherPrior,
      deltaPct: ((otherAmount - otherPrior) / otherPrior) * 100,
      // Budget status is deliberately not shown for the merged bucket (see the Inspector render
      // below), since "Other" blends categories that may individually be under or over budget.
      status: "on-track",
      merged: true,
      mergedCount: otherCount,
    });
  }
  return kept.sort((a, b) => b.amount - a.amount);
}

function tierFill(share: number, merged: boolean): string {
  if (merged) return "bg-zinc-50 border-dashed border-zinc-300";
  if (share >= 0.3) return "bg-emerald-300 border-emerald-400";
  if (share >= 0.2) return "bg-emerald-200 border-emerald-300";
  if (share >= 0.12) return "bg-emerald-100 border-emerald-200";
  return "bg-emerald-50 border-emerald-200";
}

function labelSizeClass(share: number, merged: boolean): string {
  if (merged || share < 0.12) return "text-[9px] tracking-normal";
  return "text-[11px] tracking-wide";
}

function valueSizeClass(share: number): string {
  if (share >= 0.3) return "text-2xl";
  if (share >= 0.2) return "text-xl";
  if (share >= 0.12) return "text-base";
  return "text-sm";
}

const DIMENSION_TITLE: Record<ViewDimension, string> = {
  service: "Spend by service",
  team: "Spend by team",
  region: "Spend by region",
};

export function Treemap({ dimension, teamId }: { dimension: ViewDimension; teamId: string | null }) {
  const inspectorId = useId();
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const items = useMemo(() => buildDisplayItems(dimension, teamId), [dimension, teamId]);
  const byKey = useMemo(() => new Map(items.map((i) => [i.key, i])), [items]);
  const rects = useMemo(
    () => layoutTreemap(items.map((i) => ({ key: i.key, label: i.short, value: i.amount }))),
    [items],
  );

  const active = activeKey ? byKey.get(activeKey) ?? null : null;

  function activate(key: string) {
    setActiveKey(key);
  }
  function deactivate(key: string) {
    setActiveKey((cur) => (cur === key ? null : cur));
  }

  if (items.length === 0) {
    return <p className="py-10 text-center text-sm text-zinc-500">No spend recorded for this selection.</p>;
  }

  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold text-zinc-900">{DIMENSION_TITLE[dimension]}</h2>

      {/* Grid treemap — sm (≥640px) and up, where every tier's tile is comfortably wide. */}
      <div className="relative hidden h-[340px] sm:block lg:h-[400px]">
        {rects.map((rect: TreemapRect) => {
          const item = byKey.get(rect.key)!;
          return (
            <button
              key={rect.key}
              type="button"
              aria-describedby={inspectorId}
              onMouseEnter={() => activate(rect.key)}
              onMouseLeave={() => deactivate(rect.key)}
              onFocus={() => activate(rect.key)}
              onBlur={() => deactivate(rect.key)}
              className={`absolute flex flex-col items-start justify-between overflow-hidden rounded-lg border p-2.5 text-left transition-colors focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 ${tierFill(rect.share, item.merged)} ${activeKey === rect.key ? "ring-1 ring-inset ring-emerald-500" : ""}`}
              style={{
                left: `calc(${rect.x}% + ${GAP_PX / 2}px)`,
                top: `calc(${rect.y}% + ${GAP_PX / 2}px)`,
                width: `calc(${rect.w}% - ${GAP_PX}px)`,
                height: `calc(${rect.h}% - ${GAP_PX}px)`,
              }}
            >
              <span className={`block w-full truncate font-semibold uppercase text-zinc-600 ${labelSizeClass(rect.share, item.merged)}`}>
                {item.short}
              </span>
              <span className={`block w-full truncate font-semibold tabular-nums text-zinc-900 ${valueSizeClass(rect.share)}`}>
                {formatCompactUSD(item.amount)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bar-list fallback — below sm, so every row keeps full container width for its label and
          amount regardless of share; relative magnitude is still shown via the fill bar. */}
      <ul className="space-y-2 sm:hidden">
        {items.map((item) => {
          const total = items.reduce((s, i) => s + i.amount, 0);
          const share = item.amount / total;
          return (
            <li key={item.key}>
              <button
                type="button"
                aria-describedby={inspectorId}
                onMouseEnter={() => activate(item.key)}
                onMouseLeave={() => deactivate(item.key)}
                onFocus={() => activate(item.key)}
                onBlur={() => deactivate(item.key)}
                className={`relative flex w-full items-center justify-between overflow-hidden rounded-lg border px-3 py-2.5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 ${
                  item.merged ? "border-dashed border-zinc-300 bg-white" : "border-zinc-200 bg-white"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 ${item.merged ? "bg-zinc-100" : "bg-emerald-100"}`}
                  style={{ width: `${Math.round(share * 10000) / 100}%` }}
                />
                <span className="relative z-10 min-w-0 truncate text-sm font-medium text-zinc-900">{item.short}</span>
                <span className="relative z-10 flex-shrink-0 pl-2 text-sm font-semibold tabular-nums text-zinc-900">
                  {formatCompactUSD(item.amount)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* One shared, always-present detail readout — not a per-tile floating tooltip, so it never
          contributes to scroll/overflow and is reachable the same way by mouse and keyboard. */}
      <div
        id={inspectorId}
        aria-live="polite"
        className="mt-3 flex min-h-[44px] flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm"
      >
        {active ? (
          <>
            <span className="font-semibold text-zinc-900">{active.label}</span>
            <span className="tabular-nums text-zinc-700">{formatUSD(active.amount)} exact</span>
            <span className="tabular-nums text-zinc-600">
              {formatPct((active.amount / items.reduce((s, i) => s + i.amount, 0)) * 100)} of this view
            </span>
            <span className={`inline-flex items-center gap-1 font-medium tabular-nums ${active.deltaPct < 0 ? "text-emerald-700" : "text-zinc-600"}`}>
              {active.deltaPct < 0 ? <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" /> : <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />}
              {formatPct(Math.abs(active.deltaPct))} month over month
            </span>
            {active.merged ? (
              <span className="text-zinc-500">Merges {active.mergedCount} smaller categories</span>
            ) : (
              <span className="text-zinc-500">{STATUS_LABEL[active.status]}</span>
            )}
          </>
        ) : (
          <span className="text-zinc-500">Hover or focus a tile for the exact amount, share, and trend.</span>
        )}
      </div>
    </div>
  );
}

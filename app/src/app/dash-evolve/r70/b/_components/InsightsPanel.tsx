import { ArrowDown, ArrowUp } from "lucide-react";
import { groupBy, formatCompactUSD, formatPct, type ViewDimension } from "../data";
import { StatusBadge } from "./Badge";

/**
 * Independent of the rail's cost-center selection on purpose — this always reads the full,
 * company-wide dataset grouped by whichever dimension the segmented control is on, so it keeps
 * answering "what's moving the most, overall" even while the treemap/table below are narrowed to
 * one cost center. Two widgets, two different selection scopes.
 */
export function InsightsPanel({ dimension }: { dimension: ViewDimension }) {
  const groups = groupBy(dimension, null);
  const topMovers = [...groups].sort((a, b) => Math.abs(b.deltaPct) - Math.abs(a.deltaPct)).slice(0, 3);

  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold text-zinc-900">Biggest movers</h2>
      <p className="mb-3 text-xs text-zinc-500">Largest month-over-month change, company-wide, by {dimension}.</p>
      <ul className="grid grid-cols-12 gap-3">
        {topMovers.map((g) => {
          const usagePct = Math.min(Math.round(g.usage * 100), 100);
          return (
            <li key={g.id} className="col-span-12 min-w-0 rounded-lg border border-zinc-200 p-3 sm:col-span-4">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-medium text-zinc-900">{g.short}</span>
                <span className={`inline-flex items-center gap-0.5 flex-shrink-0 text-xs font-semibold tabular-nums ${g.deltaPct < 0 ? "text-emerald-700" : "text-zinc-600"}`}>
                  {g.deltaPct < 0 ? <ArrowDown className="h-3 w-3" aria-hidden="true" /> : <ArrowUp className="h-3 w-3" aria-hidden="true" />}
                  {formatPct(Math.abs(g.deltaPct))}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-xs tabular-nums text-zinc-500">{formatCompactUSD(g.amount)} this month</span>
                <StatusBadge status={g.status} />
              </div>
              <div
                role="progressbar"
                aria-label={`${g.short} budget usage`}
                aria-valuenow={usagePct}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100"
              >
                <div
                  className={`h-full rounded-full ${g.status === "over" ? "bg-amber-500" : "bg-emerald-600"}`}
                  style={{ width: `${usagePct}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

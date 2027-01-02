"use client";

import { useState } from "react";
import { CURRENCY, type CostLineItem } from "../lib/data";
import { FOCUS_RING } from "./ui";

// Lightest-to-darkest zinc fill bank so adjacent segments stay visually
// distinct without introducing a second accent hue (amber stays the single
// accent, reserved for the active/hover highlight + crosshair).
const SEGMENT_SHADES = ["bg-zinc-300", "bg-zinc-400", "bg-zinc-500", "bg-zinc-600", "bg-zinc-700", "bg-zinc-800"];

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Per-unit repair-cost breakdown: a horizontal stacked bar (reads like a
 * flattened waterfall — segments laid out in sequence, left edge of segment
 * N = cumulative total through segment N-1) plus a persistent legend. Value
 * labels are always visible in the legend (never hover-only); hovering or
 * focusing a legend row adds a crosshair + "running total" tooltip, which is
 * the one interactive layer on top. Segment widths always sum to 100% and
 * legend amounts always sum to the Total row below — both are derived from
 * the same `items` array, so they can't drift apart.
 */
export function CostChart({ items }: { items: CostLineItem[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const total = items.reduce((sum, item) => sum + item.amount, 0);

  const segments = items.reduce<Array<CostLineItem & { shade: string; startPct: number; widthPct: number; cumPct: number; cumulativeAmount: number }>>(
    (acc, item, idx) => {
      const startAmount = acc.length > 0 ? acc[acc.length - 1].cumulativeAmount : 0;
      const cumulativeAmount = startAmount + item.amount;
      acc.push({
        ...item,
        shade: SEGMENT_SHADES[idx % SEGMENT_SHADES.length],
        startPct: total > 0 ? round2((startAmount / total) * 100) : 0,
        widthPct: total > 0 ? round2((item.amount / total) * 100) : 0,
        cumPct: total > 0 ? round2((cumulativeAmount / total) * 100) : 0,
        cumulativeAmount,
      });
      return acc;
    },
    []
  );

  const active = segments.find((s) => s.id === activeId) ?? null;
  const clear = (id: string) => setActiveId((cur) => (cur === id ? null : cur));

  return (
    <div>
      <div className="relative">
        <div className="flex h-8 w-full overflow-hidden rounded-md border border-white/10 bg-zinc-950">
          {segments.map((seg) => (
            <div
              key={seg.id}
              style={{ width: `${seg.widthPct}%` }}
              aria-hidden="true"
              className={`h-full border-r border-zinc-950/60 transition-[filter] duration-150 ease-out last:border-r-0 motion-reduce:transition-none ${seg.shade} ${
                activeId === seg.id ? "brightness-125" : ""
              }`}
            />
          ))}
        </div>

        {active && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-1 h-[calc(100%+2px)] w-px bg-amber-400"
              style={{ left: `${active.cumPct}%` }}
            />
            <div
              role="status"
              className="pointer-events-none absolute top-10 z-10 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/10 bg-zinc-800 px-2 py-1 text-[11px] font-medium text-zinc-50 shadow-lg shadow-black/40"
              style={{ left: `${Math.min(Math.max(active.cumPct, 10), 90)}%` }}
            >
              Running total {CURRENCY.format(active.cumulativeAmount)} · {active.cumPct}% of total
            </div>
          </>
        )}
      </div>

      <ul className="mt-3 space-y-1">
        {segments.map((seg) => (
          <li key={seg.id}>
            <button
              type="button"
              onMouseEnter={() => setActiveId(seg.id)}
              onMouseLeave={() => clear(seg.id)}
              onFocus={() => setActiveId(seg.id)}
              onBlur={() => clear(seg.id)}
              className={`flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left transition-colors duration-150 ease-out motion-reduce:transition-none ${FOCUS_RING} ${
                activeId === seg.id ? "bg-zinc-800/70" : ""
              }`}
            >
              <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-sm ${seg.shade}`} />
              <span className="min-w-0 flex-1 truncate text-xs font-normal text-zinc-300">{seg.label}</span>
              <span className="shrink-0 text-xs font-medium tabular-nums text-zinc-50">{CURRENCY.format(seg.amount)}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2">
        <span className="text-xs font-semibold text-zinc-50">Total repair cost</span>
        <span className="text-sm font-semibold tabular-nums text-amber-400">{CURRENCY.format(total)}</span>
      </div>
    </div>
  );
}

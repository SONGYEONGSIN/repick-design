"use client";

import { DISCIPLINE_META, DISCIPLINE_ORDER, type Discipline } from "../lib/data";
import { FOCUS } from "./ui";

/**
 * Discipline filter — written only here, read by the calendar/board items, the rollup strip's
 * counts, and the detail panel's day list. It never touches `selection` or `hoveredGroupKey`:
 * changing the filter can shrink what a selected day shows, but it never selects or deselects
 * anything, and it never drives the rollup's highlighted tile.
 */
export function FilterBar({
  active,
  onToggle,
  onClear,
  totals,
}: {
  active: Set<Discipline>;
  onToggle: (d: Discipline) => void;
  onClear: () => void;
  totals: Record<Discipline, number>;
}) {
  return (
    <div role="group" aria-label="Filter by discipline" className="flex min-w-0 flex-wrap items-center gap-1.5">
      <button
        type="button"
        aria-pressed={active.size === 0}
        onClick={onClear}
        className={`${FOCUS} flex h-8 items-center whitespace-nowrap rounded-full border px-3 text-xs font-medium transition-colors motion-reduce:transition-none ${
          active.size === 0 ? "border-teal-400/60 bg-teal-500/10 text-teal-300" : "border-white/10 text-zinc-400 hover:border-white/20 hover:text-zinc-50"
        }`}
      >
        All disciplines
      </button>
      {DISCIPLINE_ORDER.map((d) => {
        const meta = DISCIPLINE_META[d];
        const isActive = active.has(d);
        return (
          <button
            key={d}
            type="button"
            aria-pressed={isActive}
            onClick={() => onToggle(d)}
            className={`${FOCUS} flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-medium transition-colors motion-reduce:transition-none ${
              isActive ? "border-teal-400/60 bg-teal-500/10 text-teal-300" : "border-white/10 text-zinc-400 hover:border-white/20 hover:text-zinc-50"
            }`}
          >
            <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dotClass}`} />
            {meta.label}
            <span className="tabular-nums text-zinc-500">{totals[d]}</span>
          </button>
        );
      })}
    </div>
  );
}

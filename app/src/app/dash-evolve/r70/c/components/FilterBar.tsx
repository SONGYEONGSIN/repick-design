"use client";

import { RotateCcw, Search, X } from "lucide-react";
import type { Department } from "../lib/data";
import { DEPARTMENTS, RECRUITERS } from "../lib/data";
import { Chip, FieldLabel, FOCUS_RING_CLASS } from "./ui";

/**
 * The route's shared filter: department + recruiter + free text. It feeds the board, the list
 * table and the funnel from the exact same filtered candidate list, so all three stay numerically
 * consistent by construction rather than by three separate hand-synced recomputations.
 */
export function FilterBar({
  query,
  onQueryChange,
  activeDepartments,
  onToggleDepartment,
  activeRecruiters,
  onToggleRecruiter,
  onReset,
  resultCount,
}: {
  query: string;
  onQueryChange: (q: string) => void;
  activeDepartments: Department[];
  onToggleDepartment: (d: Department) => void;
  activeRecruiters: string[];
  onToggleRecruiter: (r: string) => void;
  onReset: () => void;
  resultCount: number;
}) {
  const hasFilters = query.trim() !== "" || activeDepartments.length > 0 || activeRecruiters.length > 0;

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-zinc-900/40 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border border-white/10 bg-zinc-950/60 px-2.5 sm:max-w-xs">
          <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            type="text"
            placeholder="Filter by candidate or role…"
            aria-label="Filter by candidate name or role"
            className={`${FOCUS_RING_CLASS} h-9 min-w-0 flex-1 rounded bg-transparent text-sm font-normal text-zinc-50 placeholder:text-zinc-400`}
          />
          {query ? (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label="Clear name filter"
              className={`${FOCUS_RING_CLASS} flex h-6 w-6 shrink-0 items-center justify-center rounded text-zinc-400 hover:text-zinc-50`}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <span className="whitespace-nowrap text-xs font-normal tabular-nums text-zinc-400">
          {resultCount} match{resultCount === 1 ? "" : "es"}
        </span>

        {hasFilters ? (
          <button
            type="button"
            onClick={onReset}
            className={`${FOCUS_RING_CLASS} ml-auto flex h-8 items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 text-[12px] font-medium text-zinc-400 hover:text-zinc-50`}
          >
            <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
            Reset filters
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <FieldLabel>Department</FieldLabel>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by department">
          {DEPARTMENTS.map((d) => (
            <Chip key={d} label={d} active={activeDepartments.includes(d)} onClick={() => onToggleDepartment(d)} />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <FieldLabel>Recruiter</FieldLabel>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by recruiter">
          {RECRUITERS.map((r) => (
            <Chip key={r} label={r} active={activeRecruiters.includes(r)} onClick={() => onToggleRecruiter(r)} />
          ))}
        </div>
      </div>
    </div>
  );
}

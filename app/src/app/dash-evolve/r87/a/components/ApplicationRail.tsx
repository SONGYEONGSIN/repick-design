"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { STATUS_LABEL, riskTier, type Application, type AppStatus } from "../lib/data";
import { FOCUS_RING, InitialsAvatar, SegmentedControl, StatusBadge, TierTag } from "./ui";

export type RailFilter = "all" | AppStatus;

export const RAIL_FILTERS: { id: RailFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "flagged", label: "Flagged" },
  { id: "pending", label: "Pending" },
  { id: "needs_info", label: "Needs info" },
];

/**
 * The master list. Its status filter is a controlled prop (so the command
 * palette's "Show X applications" shortcuts can drive it consistently), but
 * its text search is local-only state — typing in the search box never
 * touches the detail panel, the KPI strip or the distribution chart, it only
 * narrows which rows this list shows.
 */
export function ApplicationRail({
  applications,
  selectedId,
  onSelect,
  filter,
  onFilterChange,
}: {
  applications: Application[];
  selectedId: string;
  onSelect: (id: string) => void;
  filter: RailFilter;
  onFilterChange: (f: RailFilter) => void;
}) {
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const visible = useMemo(
    () =>
      applications.filter((a) => {
        if (filter !== "all" && a.status !== filter) return false;
        if (q === "") return true;
        return a.sellerName.toLowerCase().includes(q) || a.id.toLowerCase().includes(q) || a.category.toLowerCase().includes(q);
      }),
    [applications, filter, q]
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-zinc-200 p-3">
        <h2 className="text-sm font-semibold text-zinc-900">Verification queue</h2>
        <label className="sr-only" htmlFor="rail-search">
          Search applications
        </label>
        <div className="mt-2 flex h-9 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 focus-within:border-zinc-300">
          <Search className="h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
          <input
            id="rail-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search seller, ID, category…"
            className={`h-full min-w-0 flex-1 rounded bg-transparent text-sm font-normal text-zinc-900 placeholder:text-zinc-500 ${FOCUS_RING}`}
          />
        </div>
        <SegmentedControl ariaLabel="Filter by status" value={filter} onChange={onFilterChange} options={RAIL_FILTERS} className="mt-2 w-full [&>button]:flex-1" />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {visible.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm font-normal text-zinc-500">No applications match this filter.</p>
        ) : (
          <div className="divide-y divide-zinc-100">
            {visible.map((a) => {
              const selected = a.id === selectedId;
              return (
                <button
                  key={a.id}
                  type="button"
                  aria-current={selected ? "true" : undefined}
                  onClick={() => onSelect(a.id)}
                  className={`flex w-full items-start gap-3 px-4 py-3 text-left ${FOCUS_RING} ${selected ? "bg-violet-50" : "hover:bg-zinc-50"}`}
                >
                  <InitialsAvatar initials={a.initials} size={32} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="min-w-0 truncate text-sm font-medium text-zinc-900">{a.sellerName}</span>
                      <span className="shrink-0 font-mono text-[11px] font-normal tabular-nums text-zinc-600">{a.id}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-xs font-normal text-zinc-600">{a.category}</span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <StatusBadge status={a.status} />
                      <TierTag tier={riskTier(a.riskScore)} score={a.riskScore} />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="border-t border-zinc-200 px-4 py-2 text-[11px] font-normal tabular-nums text-zinc-500">
        Showing {visible.length} of {applications.length}
        {filter === "all" ? " applications" : ` · "${STATUS_LABEL[filter]}" filter active`}
      </div>
    </div>
  );
}

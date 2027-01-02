"use client";

import type { ReactNode } from "react";
import { X, Pin, ArrowRight, Users, Tag, CalendarClock } from "lucide-react";
import type { ActionType, EvidenceEntry, DateRangeValue } from "./data";
import { ACTORS, DATE_RANGE_OPTIONS } from "./data";
import { ACTION_META, Avatar, FilterChip, SegmentedControl, FOCUS_RING } from "./ui";

// This rail is the secondary pane next to the timeline — narrower, and deliberately NOT a
// chart+side-info-pane split: every control here is a facet filter or a small inline count,
// never a dominant visualization. The one "chart" it holds (the sparkline) is rendered by the
// caller and passed in as `sparkline` so this file stays about filtering, not charting.
export function FilterRail({
  totalCount,
  visibleCount,
  todayCount,
  dateRange,
  onDateRangeChange,
  selectedActors,
  onToggleActor,
  actorCounts,
  selectedTypes,
  onToggleType,
  typeCounts,
  sparkline,
  pinnedEntry,
  onUnpin,
  onJumpToPinned,
  mobileOpen,
  onCloseMobile,
}: {
  totalCount: number;
  visibleCount: number;
  todayCount: number;
  dateRange: DateRangeValue;
  onDateRangeChange: (v: DateRangeValue) => void;
  selectedActors: string[];
  onToggleActor: (id: string) => void;
  actorCounts: Record<string, number>;
  selectedTypes: ActionType[];
  onToggleType: (t: ActionType) => void;
  typeCounts: Record<ActionType, number>;
  sparkline: ReactNode;
  pinnedEntry: EvidenceEntry | null;
  onUnpin: () => void;
  onJumpToPinned: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const actionTypes = Object.keys(ACTION_META) as ActionType[];

  return (
    <aside
      id="filter-rail"
      aria-label="Filter evidence log"
      className={`${mobileOpen ? "flex" : "hidden"} w-full shrink-0 flex-col gap-6 border-zinc-200 bg-white px-5 py-5 lg:flex lg:h-full lg:w-[300px] lg:overflow-y-auto lg:border-r lg:py-6`}
    >
      <div className="flex items-center justify-between lg:hidden">
        <h2 className="text-sm font-semibold text-zinc-900">Filters</h2>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close filters"
          className={`flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 ${FOCUS_RING}`}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div>
        <p className="text-sm font-normal text-zinc-600">
          Showing{" "}
          <span className="font-medium text-zinc-900 tabular-nums">{visibleCount}</span> of{" "}
          <span className="font-medium text-zinc-900 tabular-nums">{totalCount}</span> events ·{" "}
          <span className="font-medium text-zinc-900 tabular-nums">{todayCount}</span> today
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
          <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
          Date range
        </h3>
        <SegmentedControl
          label="Date range"
          value={dateRange}
          onChange={onDateRangeChange}
          options={DATE_RANGE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
        />
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
          Events per day · last 7 days
        </h3>
        {sparkline}
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
          <Users className="h-3.5 w-3.5" aria-hidden="true" />
          Actor
        </h3>
        <div className="flex flex-col gap-1">
          {ACTORS.map((actor) => {
            const active = selectedActors.includes(actor.id);
            const count = actorCounts[actor.id] ?? 0;
            return (
              <button
                key={actor.id}
                type="button"
                onClick={() => onToggleActor(actor.id)}
                aria-pressed={active}
                className={`flex h-9 items-center gap-2 rounded-lg px-2 text-left transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
                  active ? "bg-blue-50 ring-1 ring-inset ring-blue-200" : "hover:bg-zinc-50"
                }`}
              >
                <Avatar actor={actor} size={22} />
                <span className={`min-w-0 flex-1 truncate text-xs font-medium ${active ? "text-blue-800" : "text-zinc-700"}`}>
                  {actor.name}
                </span>
                <span className={`tabular-nums text-xs ${active ? "text-blue-600" : "text-zinc-400"}`}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
          <Tag className="h-3.5 w-3.5" aria-hidden="true" />
          Action type
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {actionTypes.map((type) => (
            <FilterChip
              key={type}
              label={ACTION_META[type].label}
              count={typeCounts[type] ?? 0}
              active={selectedTypes.includes(type)}
              onClick={() => onToggleType(type)}
            />
          ))}
        </div>
      </div>

      <div className="mt-auto flex flex-col gap-2 border-t border-zinc-200 pt-4">
        <h3 className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
          <Pin className="h-3.5 w-3.5" aria-hidden="true" />
          Pinned evidence
        </h3>
        {pinnedEntry ? (
          <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
            <p className="text-xs font-medium text-zinc-900">{pinnedEntry.summary}</p>
            <p className="mt-1 text-[11px] text-zinc-500">{pinnedEntry.detail.policyRef}</p>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={onJumpToPinned}
                className={`inline-flex h-7 items-center gap-1 rounded-md bg-zinc-900 px-2 text-[11px] font-medium text-white hover:bg-zinc-800 ${FOCUS_RING}`}
              >
                Jump to entry
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onUnpin}
                className={`inline-flex h-7 items-center rounded-md px-2 text-[11px] font-medium text-zinc-600 hover:bg-zinc-100 ${FOCUS_RING}`}
              >
                Unpin
              </button>
            </div>
          </div>
        ) : (
          <p className="text-xs font-normal text-zinc-400">
            Expand an entry below and pin it to cite it here as evidence.
          </p>
        )}
      </div>
    </aside>
  );
}

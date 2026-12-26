"use client";

import { EVENT_TYPE_META, type EventType, type Period } from "../lib/data";
import { EVENT_ICON } from "../lib/icons";
import { FOCUS_RING, MUTED } from "../lib/theme";

const PERIODS: { id: Period; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "week", label: "This week" },
  { id: "month", label: "This month" },
];

const TYPES: EventType[] = ["signup", "activated", "invited", "threshold", "quiet"];

export function FeedToolbar({
  period,
  onPeriodChange,
  activeType,
  onTypeChange,
  typeCounts,
}: {
  period: Period;
  onPeriodChange: (p: Period) => void;
  activeType: EventType | null;
  onTypeChange: (t: EventType | null) => void;
  typeCounts: Record<EventType, number>;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div role="group" aria-label="Feed period" className="inline-flex w-fit rounded-lg border border-zinc-200 bg-zinc-100 p-0.5 text-xs font-medium">
        {PERIODS.map((p) => {
          const isActive = p.id === period;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onPeriodChange(p.id)}
              aria-pressed={isActive}
              className={`rounded-md px-3 py-1.5 ${FOCUS_RING} ${isActive ? "bg-white text-blue-700 shadow-sm" : "text-zinc-600 hover:text-zinc-900"}`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <div role="group" aria-label="Filter feed by event type" className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onTypeChange(null)}
          aria-pressed={activeType === null}
          className={`rounded-full border px-2.5 py-1 text-xs font-medium ${FOCUS_RING} ${
            activeType === null ? "border-blue-600 bg-blue-50 text-blue-700" : "border-zinc-200 text-zinc-600 hover:bg-zinc-50"
          }`}
        >
          All types
        </button>
        {TYPES.map((t) => {
          const Icon = EVENT_ICON[t];
          const isActive = activeType === t;
          return (
            <button
              key={t}
              type="button"
              onClick={() => onTypeChange(isActive ? null : t)}
              aria-pressed={isActive}
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${FOCUS_RING} ${
                isActive ? "border-blue-600 bg-blue-50 text-blue-700" : "border-zinc-200 text-zinc-600 hover:bg-zinc-50"
              }`}
            >
              <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
              {EVENT_TYPE_META[t].short}
              <span className={`tabular-nums ${isActive ? "text-blue-700" : MUTED}`}>{typeCounts[t]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

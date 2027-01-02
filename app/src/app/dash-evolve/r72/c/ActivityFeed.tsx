"use client";

import { Activity, ArrowLeftRight, CalendarClock, TriangleAlert } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { EVENTS, type EventType } from "./data";
import { BORDER, FOCUS, SURFACE_INSET, TEXT_AUX, TEXT_ON_INSET, TEXT_PRIMARY, TRANSITION, cx } from "./tokens";
import { CardHead } from "./ui";

type FeedFilter = "all" | "transfer" | "renewal" | "incident";

const FILTER_OPTIONS: { id: FeedFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "transfer", label: "Transfers" },
  { id: "renewal", label: "Renewals" },
  { id: "incident", label: "Incidents" },
];

function groupOf(type: EventType): FeedFilter {
  if (type === "transfer") return "transfer";
  if (type === "renewal") return "renewal";
  return "incident";
}

const TYPE_ICON: Record<EventType, LucideIcon> = {
  transfer: ArrowLeftRight,
  renewal: CalendarClock,
  overage: TriangleAlert,
  alert: TriangleAlert,
};

const TYPE_TEXT: Record<EventType, string> = {
  transfer: "text-sky-700",
  renewal: "text-zinc-600",
  overage: "text-rose-700",
  alert: "text-rose-700",
};

/**
 * INDEPENDENCE NOTE: this feed is desk-wide activity. It reads EVENTS directly and filters by
 * its OWN `filter` state only — it never reads selectedId or pinnedId, so switching the rail's
 * selection or pinning a different pool never changes what's shown here.
 */
export default function ActivityFeed() {
  const [filter, setFilter] = useState<FeedFilter>("all");

  const rows = useMemo(() => EVENTS.filter((ev) => filter === "all" || groupOf(ev.type) === filter), [filter]);

  return (
    <div className="flex min-h-0 flex-1 flex-col p-4 sm:p-5">
      <CardHead title="Activity Feed" Icon={Activity} hint="Desk-wide, not scoped to the pool selected on the left." />
      <div role="group" aria-label="Filter activity feed" className={cx("mt-3 inline-flex w-fit flex-wrap items-center gap-0.5 rounded-lg border p-0.5", BORDER, SURFACE_INSET)}>
        {FILTER_OPTIONS.map((opt) => {
          const active = opt.id === filter;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(opt.id)}
              className={cx(
                "h-7 rounded-md px-2.5 text-[11px]",
                TRANSITION,
                FOCUS,
                active ? "bg-white font-semibold text-sky-700 shadow-sm" : cx("font-semibold", TEXT_ON_INSET, "hover:text-zinc-900"),
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <ul aria-label="Activity events" className="mt-3 min-h-0 flex-1 space-y-2 overflow-y-auto pr-0.5 [scrollbar-width:thin]">
        {rows.map((ev) => {
          const Icon = TYPE_ICON[ev.type];
          return (
            <li key={ev.id} className="rounded-lg border border-zinc-200 p-3">
              <div className="flex items-start gap-2">
                <Icon size={14} aria-hidden="true" className={cx("mt-0.5 shrink-0", TYPE_TEXT[ev.type])} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className={cx("text-[12.5px] font-semibold", TEXT_PRIMARY)}>{ev.title}</p>
                    <span className={cx("shrink-0 text-[10px] font-medium", TEXT_AUX)}>{ev.timestamp}</span>
                  </div>
                  <p className={cx("mt-0.5 text-[11.5px] font-medium leading-snug", TEXT_ON_INSET)}>{ev.detail}</p>
                  <p className={cx("mt-1 text-[10px] font-semibold uppercase tracking-[0.04em]", TEXT_AUX)}>{ev.poolName}</p>
                </div>
              </div>
            </li>
          );
        })}
        {rows.length === 0 ? <li className={cx("rounded-lg border border-dashed p-4 text-center text-xs font-medium", BORDER, TEXT_AUX)}>No events in this category.</li> : null}
      </ul>
    </div>
  );
}

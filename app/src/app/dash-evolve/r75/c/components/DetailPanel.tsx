"use client";

import { CalendarCheck2, ListTodo } from "lucide-react";
import {
  ANCHOR_DATE,
  DISCIPLINE_META,
  assigneeById,
  assigneeWeeklyLoad,
  clientName,
  fmtDateLong,
  fmtDateShort,
  fmtHours,
  itemsForDate,
  type Deliverable,
} from "../lib/data";
import { InitialsBadge, Sparkline, StatusBadge } from "./ui";

export type Selection = { kind: "day"; date: string } | { kind: "item"; id: string };

/**
 * The detail panel is the ONLY thing `selection` ever drives. Clicking a different day or card
 * updates this panel and nothing else on the page — not the rollup strip, not the filter chips.
 * Day lookups use the currently-filtered item list (so a filtered-out item's absence here matches
 * what the calendar/board are showing); a single selected card is looked up in the full,
 * unfiltered list, so it stays visible here even if a later filter change hides its card.
 */
export function DetailPanel({
  selection,
  visibleItems,
  allItems,
}: {
  selection: Selection;
  visibleItems: Deliverable[];
  allItems: Deliverable[];
}) {
  if (selection.kind === "day") {
    const dayItems = itemsForDate(visibleItems, selection.date);
    const isToday = selection.date === ANCHOR_DATE;
    return (
      <div className="flex min-w-0 flex-col gap-3">
        <div>
          <div className="flex min-w-0 items-center gap-2">
            <h3 className="min-w-0 truncate text-base font-semibold text-zinc-50">{fmtDateLong(selection.date)}</h3>
            {isToday && <span className="shrink-0 whitespace-nowrap rounded-full border border-teal-400/60 bg-teal-500/10 px-2 py-0.5 text-[11px] font-medium text-teal-300">Today</span>}
          </div>
          <p className="mt-1 text-xs font-normal text-zinc-400">
            {dayItems.length} deliverable{dayItems.length === 1 ? "" : "s"} due
          </p>
        </div>

        {dayItems.length === 0 ? (
          <p className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-3 py-4 text-sm font-normal text-zinc-400">
            <ListTodo aria-hidden="true" className="h-4 w-4 shrink-0" />
            Nothing scheduled this day.
          </p>
        ) : (
          <ul className="flex min-w-0 flex-col gap-2">
            {dayItems.map((item) => {
              const assignee = assigneeById(item.assigneeId);
              const discMeta = DISCIPLINE_META[item.discipline];
              return (
                <li key={item.id} className="min-w-0 rounded-xl border border-white/10 bg-white/[0.02] p-3">
                  <p className="min-w-0 truncate text-sm font-medium text-zinc-50">{item.title}</p>
                  <p className="min-w-0 truncate text-xs font-normal text-zinc-400">{clientName(item.clientId)}</p>
                  <div className="mt-2 flex min-w-0 flex-wrap items-center gap-2">
                    <span className="flex min-w-0 items-center gap-1.5 text-[11px] font-normal text-zinc-400">
                      <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${discMeta.dotClass}`} />
                      {discMeta.label}
                    </span>
                    <StatusBadge status={item.status} />
                    {assignee && (
                      <span className="ml-auto flex shrink-0 items-center gap-1.5">
                        <InitialsBadge initials={assignee.initials} title={assignee.name} />
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  }

  const item = allItems.find((it) => it.id === selection.id);
  if (!item) {
    return <p className="text-sm font-normal text-zinc-400">That deliverable is no longer available.</p>;
  }

  const assignee = assigneeById(item.assigneeId);
  const discMeta = DISCIPLINE_META[item.discipline];
  const load = assignee ? assigneeWeeklyLoad(allItems, assignee.id) : null;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div>
        <h3 className="min-w-0 truncate text-base font-semibold text-zinc-50">{item.title}</h3>
        <p className="mt-1 min-w-0 truncate text-xs font-normal text-zinc-400">{clientName(item.clientId)}</p>
      </div>

      <dl className="grid min-w-0 grid-cols-2 gap-3">
        <div className="min-w-0">
          <dt className="text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-400">Discipline</dt>
          <dd className="mt-1 flex min-w-0 items-center gap-1.5 text-sm font-normal text-zinc-200">
            <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${discMeta.dotClass}`} />
            <span className="truncate">{discMeta.label}</span>
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-400">Status</dt>
          <dd className="mt-1">
            <StatusBadge status={item.status} />
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-400">Due</dt>
          <dd className="mt-1 flex min-w-0 items-center gap-1.5 whitespace-nowrap text-sm font-normal text-zinc-200">
            <CalendarCheck2 aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
            {fmtDateShort(item.dueDate)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-400">Est. hours</dt>
          <dd className="mt-1 whitespace-nowrap text-sm font-normal tabular-nums text-zinc-200">{fmtHours(item.estHours)}</dd>
        </div>
      </dl>

      {assignee && load && (
        <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.02] p-3">
          <div className="flex min-w-0 items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2">
              <InitialsBadge initials={assignee.initials} title={assignee.name} />
              <span className="min-w-0 truncate text-xs font-medium text-zinc-200">{assignee.name}</span>
            </span>
            <span className="shrink-0 whitespace-nowrap text-xs font-normal tabular-nums text-zinc-400">{fmtHours(load.total)} this week</span>
          </div>
          <div className="mt-2">
            <Sparkline values={load.series} height={28} />
          </div>
          <p className="mt-1 text-[11px] font-normal text-zinc-400">Dec 5–11 load, by due date</p>
        </div>
      )}
    </div>
  );
}

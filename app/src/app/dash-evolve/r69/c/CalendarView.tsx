"use client";

// The page's visual protagonist. A month grid built with plain CSS grid (no absolute-positioned
// cells, no horizontal scroll container) — `buildMonthGrid()` in data.ts already computed the
// leading/trailing blanks from a fixed Date literal, so this component only lays them out. It
// receives no selection state at all, only the two setters below: clicking a day or a chip can
// only call outward, so this view renders identically no matter what is pinned elsewhere on the
// page — there is nothing here for a pin to filter, dim or highlight away.

import { ChevronLeft, ChevronRight } from "lucide-react";
import { CALENDAR_MONTH_LABEL, CHANNEL_META, TODAY_DAY, WEEKDAY_LABELS, buildMonthGrid, formatFullDate, itemsByDay } from "./data";
import { FOCUS_RING, FOCUS_RING_INSET } from "./focus";

const GRID = buildMonthGrid();
const VISIBLE_PER_DAY = 2;

export default function CalendarView({
  onPinDay,
  onPinItem,
  onToast,
}: {
  onPinDay: (day: number) => void;
  onPinItem: (id: string) => void;
  onToast: (message: string) => void;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-zinc-900">{CALENDAR_MONTH_LABEL}</h2>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => onToast("This preview only includes November 2026.")}
            className={`flex size-8 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 ${FOCUS_RING}`}
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => onToast("This preview only includes November 2026.")}
            className={`flex size-8 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 ${FOCUS_RING}`}
          >
            <ChevronRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {WEEKDAY_LABELS.map((d) => (
          <div key={d} className="pb-1 text-center text-[11px] font-medium uppercase tracking-wide text-zinc-600">
            {d}
          </div>
        ))}

        {GRID.map((day, i) => {
          if (day === null) return <div key={`blank-${i}`} aria-hidden="true" className="rounded-lg" />;
          const items = itemsByDay(day);
          const visible = items.slice(0, VISIBLE_PER_DAY);
          const overflow = items.length - visible.length;
          const isToday = day === TODAY_DAY;
          return (
            <div key={day} className="flex min-h-[92px] min-w-0 flex-col rounded-lg border border-zinc-100 bg-white p-1 sm:min-h-[122px] sm:p-1.5">
              <button
                type="button"
                onClick={() => onPinDay(day)}
                aria-label={`${formatFullDate(day)} — ${items.length} item${items.length === 1 ? "" : "s"}. Pin this day.`}
                className={`inline-flex size-6 shrink-0 items-center justify-center self-start rounded-full text-xs font-medium tabular-nums ${FOCUS_RING} ${
                  isToday ? "bg-emerald-700 text-white" : "text-zinc-700 hover:bg-zinc-100"
                }`}
              >
                {day}
              </button>
              {isToday && <span className="sr-only">Today</span>}
              <div className="mt-1 flex min-w-0 flex-1 flex-col gap-1">
                {visible.map((item) => {
                  const Icon = CHANNEL_META[item.channel].icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onPinItem(item.id)}
                      aria-label={`${item.title} — ${CHANNEL_META[item.channel].label}. Pin this item.`}
                      className={`flex min-w-0 items-center gap-1 rounded-md border border-zinc-100 bg-zinc-50 px-1 py-1 text-left hover:border-emerald-300 hover:bg-emerald-50 ${FOCUS_RING_INSET}`}
                    >
                      <Icon aria-hidden="true" className="size-3 shrink-0 text-zinc-600" />
                      <span className="block min-w-0 flex-1 truncate text-[11px] font-normal text-zinc-900">{item.title}</span>
                    </button>
                  );
                })}
                {overflow > 0 && (
                  <button
                    type="button"
                    onClick={() => onPinDay(day)}
                    className={`rounded-md px-1 py-0.5 text-left text-[11px] font-medium text-emerald-700 hover:text-emerald-800 ${FOCUS_RING_INSET}`}
                  >
                    +{overflow} more
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

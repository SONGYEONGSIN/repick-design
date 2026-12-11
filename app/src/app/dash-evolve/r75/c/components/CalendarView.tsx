"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { AlertTriangle } from "lucide-react";
import {
  ANCHOR_DATE,
  DISCIPLINE_META,
  MONTH_GRID,
  WEEKDAY_LABELS,
  itemsForDate,
  type Deliverable,
} from "../lib/data";
import { FOCUS } from "./ui";

const DAY_CELLS = MONTH_GRID.filter((c) => c.date !== null) as { date: string; day: number }[];

function cellAriaLabel(date: string, day: number, items: Deliverable[], isToday: boolean): string {
  const todayStr = isToday ? ", today" : "";
  if (items.length === 0) return `December ${day}${todayStr}, no deliverables`;
  const names = items.map((it) => it.title).join("; ");
  return `December ${day}${todayStr}, ${items.length} deliverable${items.length === 1 ? "" : "s"}: ${names}`;
}

export function CalendarView({
  items,
  selectedDate,
  onSelectDay,
  hoveredWeekday,
  onHoverWeekday,
}: {
  items: Deliverable[];
  selectedDate: string;
  onSelectDay: (date: string) => void;
  hoveredWeekday: number | null;
  onHoverWeekday: (i: number | null) => void;
}) {
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [focusIndex, setFocusIndex] = useState(() => {
    const i = DAY_CELLS.findIndex((c) => c.date === selectedDate);
    return i >= 0 ? i : 0;
  });

  function move(delta: number) {
    setFocusIndex((i) => {
      const base = i < 0 ? 0 : i;
      const next = Math.max(0, Math.min(DAY_CELLS.length - 1, base + delta));
      cellRefs.current[next]?.focus();
      return next;
    });
  }

  function onGridKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight") { e.preventDefault(); move(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); move(-1); }
    else if (e.key === "ArrowDown") { e.preventDefault(); move(7); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(-7); }
    else if (e.key === "Home") { e.preventDefault(); setFocusIndex(0); cellRefs.current[0]?.focus(); }
    else if (e.key === "End") { e.preventDefault(); setFocusIndex(DAY_CELLS.length - 1); cellRefs.current[DAY_CELLS.length - 1]?.focus(); }
  }

  return (
    <div className="min-w-0">
      {/* Desktop/tablet: full month grid. Weekday headers are independently-focusable buttons that
          only move `hoveredWeekday` — they never touch `selectedDate`. */}
      <div className="hidden sm:block">
        <div role="group" aria-label="Weekday totals — hover or focus a column to highlight it in the rollup strip above" className="mb-2 grid grid-cols-7 gap-1.5 sm:gap-2">
          {WEEKDAY_LABELS.map((w, i) => (
            <button
              key={w}
              type="button"
              onMouseEnter={() => onHoverWeekday(i)}
              onMouseLeave={() => onHoverWeekday(null)}
              onFocus={() => onHoverWeekday(i)}
              onBlur={() => onHoverWeekday(null)}
              className={`${FOCUS} rounded-md py-1 text-center text-[11px] font-medium uppercase tracking-wide transition-colors motion-reduce:transition-none ${
                hoveredWeekday === i ? "bg-teal-500/10 text-teal-300" : "text-zinc-400 hover:text-zinc-50"
              }`}
            >
              {w}
            </button>
          ))}
        </div>

        <div
          role="group"
          aria-label="December 2026 calendar"
          onKeyDown={onGridKeyDown}
          className="grid grid-cols-7 gap-1.5 sm:gap-2"
        >
          {MONTH_GRID.map((cell, gi) => {
            if (!cell.date || cell.day === null) {
              return <div key={`blank-${gi}`} aria-hidden="true" className="aspect-square rounded-lg" />;
            }
            const date = cell.date;
            const day = cell.day;
            const dayIndex = DAY_CELLS.findIndex((c) => c.date === date);
            const dayItems = itemsForDate(items, date);
            const isSelected = date === selectedDate;
            const isToday = date === ANCHOR_DATE;
            const visible = dayItems.slice(0, 2);
            const extra = dayItems.length - visible.length;
            return (
              <button
                key={date}
                ref={(el) => { cellRefs.current[dayIndex] = el; }}
                type="button"
                tabIndex={dayIndex === focusIndex ? 0 : -1}
                aria-pressed={isSelected}
                aria-current={isToday ? "date" : undefined}
                onClick={() => { setFocusIndex(dayIndex); onSelectDay(date); }}
                onFocus={() => setFocusIndex(dayIndex)}
                className={`${FOCUS} group flex aspect-square min-w-0 flex-col items-start gap-1 rounded-lg border p-1.5 text-left sm:p-2 ${
                  isSelected ? "border-teal-400/70 bg-teal-500/[0.08]" : "border-white/10 hover:border-white/20 hover:bg-white/[0.03]"
                }`}
              >
                <span className="sr-only">{cellAriaLabel(date, day, dayItems, isToday)}</span>
                <span aria-hidden="true" className="flex w-full items-center justify-end">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center whitespace-nowrap rounded-full text-[11px] font-medium tabular-nums sm:text-xs ${
                      isToday ? "bg-teal-500 text-zinc-950" : "text-zinc-400"
                    }`}
                  >
                    {day}
                  </span>
                </span>
                <span aria-hidden="true" className="flex w-full min-w-0 flex-col gap-0.5">
                  {visible.map((it) => (
                    <span key={it.id} className="flex min-w-0 items-center gap-1 rounded-sm bg-white/5 px-1 py-0.5">
                      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${DISCIPLINE_META[it.discipline].dotClass}`} />
                      <span className="min-w-0 truncate text-[10px] font-normal leading-none text-zinc-300">{it.title}</span>
                    </span>
                  ))}
                  {extra > 0 && <span className="px-1 text-[10px] font-normal leading-none text-zinc-500">+{extra} more</span>}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile: month view collapses to an agenda list — a 7-column grid at 390px would squeeze
          cells past comfortable tap size, so narrow viewports get one row per day instead. */}
      <ul className="flex flex-col gap-1.5 sm:hidden">
        {DAY_CELLS.map(({ date, day }) => {
          const dayItems = itemsForDate(items, date);
          const isSelected = date === selectedDate;
          const isToday = date === ANCHOR_DATE;
          return (
            <li key={date}>
              <button
                type="button"
                aria-pressed={isSelected}
                aria-current={isToday ? "date" : undefined}
                onClick={() => onSelectDay(date)}
                className={`${FOCUS} flex w-full min-w-0 items-start gap-3 rounded-xl border p-2.5 text-left ${
                  isSelected ? "border-teal-400/70 bg-teal-500/[0.08]" : "border-white/10 hover:border-white/20 hover:bg-white/[0.03]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-7 w-7 shrink-0 items-center justify-center whitespace-nowrap rounded-full text-xs font-medium tabular-nums ${
                    isToday ? "bg-teal-500 text-zinc-950" : "bg-white/5 text-zinc-300"
                  }`}
                >
                  {day}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="sr-only">{cellAriaLabel(date, day, dayItems, isToday)}</span>
                  <span aria-hidden="true" className="flex min-w-0 flex-col gap-1">
                    {dayItems.length === 0 && <span className="text-xs font-normal text-zinc-500">No deliverables</span>}
                    {dayItems.map((it) => (
                      <span key={it.id} className="flex min-w-0 items-center gap-1.5">
                        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${DISCIPLINE_META[it.discipline].dotClass}`} />
                        <span className="min-w-0 truncate text-xs font-normal text-zinc-300">{it.title}</span>
                      </span>
                    ))}
                  </span>
                </span>
                {dayItems.some((it) => it.status === "review") && (
                  <AlertTriangle aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

"use client";

import { DAYS, LEADING_PAD, WEEKDAY_LABELS, type Stage } from "./data";
import { DayCell, PadCell } from "./DayCell";

/**
 * Axis #1: `selectedDate` is a raw id, threaded here only to self-highlight the matching cell.
 * The grid never receives the resolved day object — that lookup happens once, in the parent,
 * for the detail panel alone (axis #2).
 */
export function CalendarGrid({
  scope,
  selectedDate,
  onSelect,
}: {
  scope: Stage | "all";
  selectedDate: number;
  onSelect: (date: number) => void;
}) {
  return (
    <div>
      <div className="grid grid-cols-7 gap-1 pb-1.5 sm:gap-1.5">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="px-1 text-center text-[11px] font-medium text-zinc-400 sm:text-xs">
            {label}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {LEADING_PAD.map((d) => (
          <PadCell key={`pad-${d}`} date={d} />
        ))}
        {DAYS.map((day) => (
          <DayCell
            key={day.date}
            day={day}
            scope={scope}
            selected={day.date === selectedDate}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}

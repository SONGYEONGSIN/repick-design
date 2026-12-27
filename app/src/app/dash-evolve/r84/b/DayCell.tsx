"use client";

import { computeStatus, dayTotal, STAGE_META, STATUS_META, type DayPlan, type Stage } from "./data";
import { StatusChip } from "./ui";

export function DayCell({
  day,
  scope,
  selected,
  onSelect,
}: {
  day: DayPlan;
  scope: Stage | "all";
  selected: boolean;
  onSelect: (date: number) => void;
}) {
  const { scheduled, target } = dayTotal(day, scope);
  const status = computeStatus(scheduled, target);
  const ratioLabel = `${scheduled}/${target}`;
  const dateLabel = `${day.date}`;
  const weekdayFull = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ][day.weekday];
  const scopeLabel = scope === "all" ? "total scheduled" : `${STAGE_META[scope].label} scheduled`;
  // Accessible name is built strictly from the substrings actually rendered below (date number,
  // ratio digits, and the exact STATUS_META word also used by the visible chip) so it can never
  // drift into a paraphrase of the visible text.
  const ariaLabel = `${weekdayFull}, October ${dateLabel} — ${ratioLabel} ${scopeLabel} of target, ${STATUS_META[status].label}${
    selected ? ", selected" : ""
  }`;

  return (
    <button
      type="button"
      onClick={() => onSelect(day.date)}
      aria-pressed={selected}
      aria-label={ariaLabel}
      className={`flex min-h-[72px] flex-col items-start justify-between gap-1 rounded-lg border p-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 sm:min-h-[88px] sm:p-2 md:min-h-[104px] ${
        selected
          ? "border-rose-500/50 bg-rose-500/10"
          : "border-white/8 bg-white/[0.02] hover:border-white/20 hover:bg-white/5"
      }`}
    >
      <span className={`text-xs font-semibold sm:text-sm ${selected ? "text-rose-200" : "text-zinc-200"}`}>
        {dateLabel}
      </span>
      <StatusChip status={status} ratioLabel={ratioLabel} size="sm" />
    </button>
  );
}

export function PadCell({ date }: { date: number }) {
  return (
    <div
      aria-hidden="true"
      className="flex min-h-[72px] flex-col items-start gap-1 rounded-lg border border-transparent bg-white/[0.015] p-1.5 text-left sm:min-h-[88px] sm:p-2 md:min-h-[104px]"
    >
      <span className="text-xs font-semibold text-zinc-400 sm:text-sm">{date}</span>
    </div>
  );
}

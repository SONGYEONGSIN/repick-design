"use client";

import { useId } from "react";
import { computeStatus, dayTotal, STAGE_META, type DayPlan, type Stage } from "./data";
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
  const uid = useId();
  // Reassignment fix (r85/a, was r84/b defect #1 — SUPERSEDES two prior attempts at this fix).
  // Attempt 1 added a literal "·" to a hand-written `aria-label` sentence, theorizing the
  // mismatch was only about that one character. Attempt 2 switched to `aria-hidden` on the
  // visible date digit + StatusChip, theorizing `aria-hidden` content is excluded from axe's
  // comparison — re-measured via direct desktop-preset Lighthouse and it was STILL flagged on
  // all 31 cells: axe's `label-content-name-mismatch` is a Voice-Control-user concern (a sighted
  // user says "click 15/16" and expects it to work), so it deliberately does NOT exempt
  // `aria-hidden` text — hiding something from the accessibility tree doesn't make it invisible
  // to a sighted voice-control user.
  // The actual fix: stop overriding the name with a free-standing `aria-label` sentence and
  // instead compose the accessible name FROM the real visible nodes via `aria-labelledby`, with
  // extra context (weekday, "of target", selected state) added as `sr-only` nodes *alongside*
  // them in the same id chain — so the visible text is literally, structurally part of the
  // computed name (not just similar wording), and there's nothing left to mismatch.
  const prefixId = `${uid}-prefix`;
  const dateId = `${uid}-date`;
  const chipId = `${uid}-chip`;
  const suffixId = `${uid}-suffix`;

  return (
    <button
      type="button"
      onClick={() => onSelect(day.date)}
      aria-pressed={selected}
      aria-labelledby={`${prefixId} ${dateId} ${chipId} ${suffixId}`}
      className={`flex min-h-[72px] flex-col items-start justify-between gap-1 rounded-lg border p-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 sm:min-h-[88px] sm:p-2 md:min-h-[104px] ${
        selected
          ? "border-rose-500/50 bg-rose-500/10"
          : "border-white/8 bg-white/[0.02] hover:border-white/20 hover:bg-white/5"
      }`}
    >
      <span id={prefixId} className="sr-only">
        {weekdayFull}, October
      </span>
      <span
        id={dateId}
        className={`text-xs font-semibold sm:text-sm ${selected ? "text-rose-200" : "text-zinc-200"}`}
      >
        {dateLabel}
      </span>
      {/*
        This literal space text node matters: adjacent JSX elements with no whitespace between
        them render with ZERO space in the DOM (JSX strips the insignificant newline/indentation
        between them), but `aria-labelledby` always joins each referenced id's computed name with
        a single space (per the W3C accname spec). Without this, the real on-screen text would
        read "115/16· On target" while the accessible name reads "...1 15/16 · On target..." —
        same words, but the missing space makes the visible string fail the literal-substring
        check axe runs, even though every character of the visible text appears in the name.
      */}
      {" "}
      <StatusChip status={status} ratioLabel={ratioLabel} size="sm" id={chipId} />
      <span id={suffixId} className="sr-only">
        {scopeLabel} of target{selected ? ", selected" : ""}
      </span>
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

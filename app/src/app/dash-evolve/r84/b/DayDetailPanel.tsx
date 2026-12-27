"use client";

import { Camera, CalendarX2, ClipboardCheck, PackageSearch, ScanLine } from "lucide-react";
import { computeStatus, dayTotal, rosterForDay, STAGE_META, STAGES, type DayPlan, type Stage } from "./data";
import { Card, StatusChip } from "./ui";
import { RosterTable } from "./RosterTable";

const STAGE_ICON: Record<Stage, typeof Camera> = {
  intake: PackageSearch,
  auth: ScanLine,
  grading: ClipboardCheck,
  photo: Camera,
};

const WEEKDAY_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/**
 * Axis #2: receives the fully-resolved `DayPlan` object for the selected date (looked up once
 * by the parent) — the only sibling that gets the full record rather than the raw id.
 */
export function DayDetailPanel({ day, scope }: { day: DayPlan | undefined; scope: Stage | "all" }) {
  if (!day) {
    return (
      <Card className="p-5">
        <p className="text-sm text-zinc-400">Select a day on the calendar to see its staffing breakdown.</p>
      </Card>
    );
  }

  const total = dayTotal(day, "all");
  const totalStatus = computeStatus(total.scheduled, total.target);
  const roster = rosterForDay(day);

  return (
    <Card className="flex flex-col gap-4 p-4 sm:p-5">
      <div>
        <p className="text-xs font-medium text-zinc-400">{WEEKDAY_FULL[day.weekday]}</p>
        <h2 className="text-lg font-semibold text-zinc-50">October {day.date}, 2026</h2>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <StatusChip status={totalStatus} ratioLabel={`${total.scheduled}/${total.target}`} />
          <span className="text-xs text-zinc-400">total scheduled vs. target across all stages</span>
        </div>
      </div>

      <p className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-zinc-300">{day.note}</p>

      <dl className="grid grid-cols-2 gap-2">
        {STAGES.map((stage) => {
          const { scheduled, target } = dayTotal(day, stage);
          const status = computeStatus(scheduled, target);
          const Icon = STAGE_ICON[stage];
          const highlighted = scope === stage;
          return (
            <div
              key={stage}
              className={`flex flex-col gap-1.5 rounded-lg border p-2.5 ${
                highlighted ? "border-rose-500/40 bg-rose-500/5" : "border-white/10 bg-white/[0.02]"
              }`}
            >
              <dt className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                {STAGE_META[stage].label}
              </dt>
              <dd>
                <StatusChip status={status} ratioLabel={`${scheduled}/${target}`} size="sm" wordLabel={false} />
              </dd>
            </div>
          );
        })}
      </dl>

      <div>
        <h3 className="mb-2 flex items-center gap-1.5 text-sm font-medium text-zinc-200">
          <CalendarX2 className="size-4 text-zinc-400" aria-hidden="true" />
          Team scheduled this day
        </h3>
        <RosterTable key={day.date} rows={roster} />
      </div>
    </Card>
  );
}

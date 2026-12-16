"use client";

import { AlertTriangle, Gauge, ListChecks } from "lucide-react";
import { durationLabel, formatUSD, JOBS, jobsForTech, PRIORITY_LABEL, STATUS_LABEL, TECHNICIANS, timeLabel, utilizationPct, type Job } from "./data";
import { ACCENT_RING, BORDER, NUM, STATUS_ICON_COLOR, STATUS_TONE, SURFACE_INSET, TEXT_AUX, TEXT_MUTED, TEXT_PRIMARY, TRANSITION, cx } from "./tokens";
import { PriorityBadge, STATUS_ICON, TechAvatar } from "./ui";

const START_MIN = 7 * 60;
const END_MIN = 18 * 60;
const ROW_H = 52; // px per hour
const HOURS = Array.from({ length: (END_MIN - START_MIN) / 60 + 1 }, (_, i) => START_MIN + i * 60);
const GRID_HEIGHT = ((END_MIN - START_MIN) / 60) * ROW_H;

const unassignedJobs = JOBS.filter((j) => j.technicianId === null).sort((a, b) => a.startMin - b.startMin);

export default function ScheduleGrid({
  pinnedJobId,
  onSelectJob,
  hoveredTechId,
}: {
  pinnedJobId: string | null;
  onSelectJob: (id: string) => void;
  hoveredTechId: string | null;
}) {
  return (
    <>
      {/* Desktop: technician-column time grid. Hidden below xl so the board reflows
          to the agenda list instead of forcing a horizontal scroll once seven columns
          (unassigned + six technicians) no longer fit the available width. */}
      <div className="hidden xl:block">
        <div className="max-h-[640px] overflow-y-auto rounded-xl border border-white/10 [scrollbar-width:thin]">
          <div className="flex min-w-0">
            {/* Hour gutter */}
            <div className="sticky left-0 z-20 w-12 shrink-0 bg-zinc-900">
              <div className={cx("sticky top-0 z-30 h-10 border-b border-r", BORDER, "bg-zinc-900")} />
              <div className="relative border-r border-white/10" style={{ height: GRID_HEIGHT }}>
                {HOURS.map((m, i) => (
                  <div key={m} className={cx("absolute left-0 right-0 px-1.5 text-right text-[10px] font-normal leading-none", TEXT_AUX)} style={{ top: i * ROW_H - 5 }}>
                    {i < HOURS.length - 1 ? timeLabel(m).replace(":00", "").replace(" ", "") : null}
                  </div>
                ))}
              </div>
            </div>

            {/* Unassigned column — stacked, not time-positioned: these jobs have no
                confirmed slot yet, so pinning them to the hour grid would overstate
                how settled they are. */}
            <div className="w-[140px] shrink-0 border-r border-white/10">
              <div className={cx("sticky top-0 z-10 flex h-10 items-center gap-1.5 border-b bg-zinc-900 px-2.5", BORDER)}>
                <AlertTriangle size={13} aria-hidden="true" className="shrink-0 text-amber-300" />
                <span className={cx("truncate text-xs font-semibold", TEXT_PRIMARY)}>Unassigned</span>
                <span className={cx("ml-auto shrink-0 text-[11px] font-medium", TEXT_AUX)}>{unassignedJobs.length}</span>
              </div>
              <div className="space-y-1.5 p-1.5" style={{ minHeight: GRID_HEIGHT }}>
                {unassignedJobs.map((job) => (
                  <UnassignedChip key={job.id} job={job} pinned={job.id === pinnedJobId} onSelect={onSelectJob} />
                ))}
              </div>
            </div>

            {/* Technician columns */}
            {TECHNICIANS.map((tech, index) => {
              const jobs = jobsForTech(tech.id);
              const util = utilizationPct(tech);
              const hovered = hoveredTechId === tech.id;
              const anchorRight = index >= TECHNICIANS.length - 2;
              return (
                <div key={tech.id} className="relative min-w-[100px] flex-1 border-r border-white/10 last:border-r-0">
                  <div className={cx("sticky top-0 z-10 flex h-10 items-center justify-center gap-1.5 border-b bg-zinc-900 px-1.5", BORDER, hovered && "bg-violet-500/10")}>
                    <TechAvatar avatarId={tech.avatarId} name={tech.name} size={18} />
                    <span className={cx("truncate text-[11px] font-semibold", TEXT_PRIMARY)}>{tech.name.split(" ")[0]}</span>
                  </div>

                  {hovered ? (
                    <div
                      role="status"
                      className={cx("absolute top-11 z-30 w-44 rounded-xl border border-white/10 bg-zinc-800 p-3 text-left shadow-2xl shadow-black/50", anchorRight ? "right-0" : "left-0")}
                    >
                      <p className={cx("text-xs font-semibold", TEXT_PRIMARY)}>{tech.name}</p>
                      <p className={cx("text-[11px] font-normal", TEXT_AUX)}>{tech.skill} technician</p>
                      <div className="mt-2 flex items-center gap-1.5 text-[11px] font-normal">
                        <Gauge size={12} aria-hidden="true" className="shrink-0 text-violet-300" />
                        <span className={TEXT_MUTED}>
                          <span className={cx(NUM, "font-medium", TEXT_PRIMARY)}>{util}%</span> scheduled today
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-1.5 text-[11px] font-normal">
                        <ListChecks size={12} aria-hidden="true" className="shrink-0 text-violet-300" />
                        <span className={TEXT_MUTED}>
                          <span className={cx(NUM, "font-medium", TEXT_PRIMARY)}>{jobs.length}</span> jobs today
                        </span>
                      </div>
                    </div>
                  ) : null}

                  <div className="relative" style={{ height: GRID_HEIGHT }}>
                    {HOURS.slice(0, -1).map((m, i) => (
                      <div key={m} aria-hidden="true" className="absolute inset-x-0 border-t border-white/[0.06]" style={{ top: i * ROW_H }} />
                    ))}
                    {jobs.map((job) => (
                      <ScheduleBlock key={job.id} job={job} pinned={job.id === pinnedJobId} onSelect={onSelectJob} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Below xl (including 390px mobile): single-column day agenda, chronological,
          technician shown per row — this is also what carries the schedule view at
          tablet widths, where seven grid columns would otherwise force a scroll. */}
      <div className="xl:hidden">
        <ul className="flex flex-col gap-2">
          {[...JOBS].sort((a, b) => a.startMin - b.startMin).map((job) => (
            <AgendaRow key={job.id} job={job} pinned={job.id === pinnedJobId} onSelect={onSelectJob} />
          ))}
        </ul>
      </div>
    </>
  );
}

function ScheduleBlock({ job, pinned, onSelect }: { job: Job; pinned: boolean; onSelect: (id: string) => void }) {
  const top = ((job.startMin - START_MIN) / 60) * ROW_H;
  const height = Math.max((job.durationMin / 60) * ROW_H - 3, 22);
  const StatusIcon = STATUS_ICON[job.status];
  // No custom aria-label here: the accessible name is the button's own visible
  // (plus sr-only) text content, so it can never mismatch what's rendered. The
  // sr-only span only adds what isn't already visible — it never repeats the
  // customer name or time that the sighted spans below already show.
  return (
    <button
      type="button"
      onClick={() => onSelect(job.id)}
      aria-pressed={pinned}
      className={cx(
        "absolute inset-x-0.5 overflow-hidden rounded-md border px-1.5 py-1 text-left",
        STATUS_TONE[job.status],
        "hover:brightness-125",
        TRANSITION,
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-violet-400",
        pinned && "ring-2 ring-violet-400",
        job.priority === "urgent" && "border-l-2 border-l-rose-400",
      )}
      style={{ top, height }}
    >
      <span className="flex items-center gap-1">
        <StatusIcon size={10} aria-hidden="true" className="shrink-0" />
        <span className="block min-w-0 flex-1 truncate text-[11px] font-semibold leading-tight">{job.customer}</span>
      </span>
      {height > 34 ? <span className={cx(NUM, "block truncate text-[10px] font-normal leading-tight opacity-90")}>{timeLabel(job.startMin)}</span> : null}
      <span className="sr-only">
        {" "}
        {job.service}, {height > 34 ? null : `${timeLabel(job.startMin)} for `}
        {durationLabel(job.durationMin)}, {STATUS_LABEL[job.status]}
        {job.priority === "urgent" ? `, ${PRIORITY_LABEL.urgent} priority` : ""}
      </span>
    </button>
  );
}

function UnassignedChip({ job, pinned, onSelect }: { job: Job; pinned: boolean; onSelect: (id: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(job.id)}
      aria-pressed={pinned}
      className={cx(
        "w-full rounded-lg border px-2 py-1.5 text-left",
        SURFACE_INSET,
        BORDER,
        "hover:bg-white/[0.07]",
        TRANSITION,
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-violet-400",
        pinned && ACCENT_RING,
      )}
    >
      <span className={cx("block truncate text-[11px] font-medium", TEXT_PRIMARY)}>{job.customer}</span>
      <span className={cx(NUM, "block truncate text-[10px] font-normal", TEXT_AUX)}>{timeLabel(job.startMin)} requested</span>
      {job.priority === "urgent" ? (
        <span className="mt-1 inline-block">
          <PriorityBadge priority="urgent" />
        </span>
      ) : null}
    </button>
  );
}

function AgendaRow({ job, pinned, onSelect }: { job: Job; pinned: boolean; onSelect: (id: string) => void }) {
  const StatusIcon = STATUS_ICON[job.status];
  return (
    <li className="list-none">
      <button
        type="button"
        onClick={() => onSelect(job.id)}
        aria-pressed={pinned}
        className={cx(
          "flex w-full items-center gap-3 rounded-xl border p-3 text-left",
          "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]",
          TRANSITION,
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400",
          pinned && ACCENT_RING,
        )}
      >
        <div className="flex w-14 shrink-0 flex-col items-start">
          <span className={cx(NUM, "text-xs font-semibold", TEXT_PRIMARY)}>{timeLabel(job.startMin)}</span>
          <span className={cx(NUM, "text-[10px] font-normal", TEXT_AUX)}>{durationLabel(job.durationMin)}</span>
        </div>
        <StatusIcon size={15} aria-hidden="true" className={cx("shrink-0", STATUS_ICON_COLOR[job.status])} />
        <div className="min-w-0 flex-1">
          <p className={cx("truncate text-sm font-medium", TEXT_PRIMARY)}>{job.customer}</p>
          <p className={cx("truncate text-xs font-normal", TEXT_AUX)}>
            {job.service} · {STATUS_LABEL[job.status]}
          </p>
        </div>
        <span className={cx(NUM, "shrink-0 text-xs font-medium", TEXT_PRIMARY)}>{formatUSD(job.valueUsd)}</span>
      </button>
    </li>
  );
}

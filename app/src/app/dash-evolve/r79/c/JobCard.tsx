"use client";

import { Clock, MapPin } from "lucide-react";
import { durationLabel, formatUSD, techById, timeLabel, type Job } from "./data";
import { ACCENT_RING, NUM, TEXT_AUX, TEXT_PRIMARY, TRANSITION_CARD, cx } from "./tokens";
import { PriorityBadge, StatusBadge, TechAvatar } from "./ui";

/**
 * Shared job card — used by the dispatch board's kanban columns and the
 * mobile day-agenda. Clicking it pins the job (persists); it carries no
 * hover-inspector behavior of its own, which is a deliberately different,
 * independently-scoped reaction from the technician roster's hover.
 */
export default function JobCard({
  job,
  pinned,
  onSelect,
  showStatus = true,
  techHighlighted = false,
}: {
  job: Job;
  pinned: boolean;
  onSelect: (id: string) => void;
  showStatus?: boolean;
  /** Ephemeral — true while this job's technician is hovered/focused in the
   * roster. Fully independent of `pinned`; both can be true at once and
   * neither one sets the other. */
  techHighlighted?: boolean;
}) {
  const tech = techById(job.technicianId);
  return (
    <li className="list-none">
      <button
        type="button"
        onClick={() => onSelect(job.id)}
        aria-pressed={pinned}
        className={cx(
          "w-full rounded-xl border p-3 text-left",
          "border-white/10 bg-white/[0.03] hover:bg-white/[0.06]",
          TRANSITION_CARD,
          "hover:-translate-y-0.5",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400",
          pinned && ACCENT_RING,
          !pinned && techHighlighted && "ring-1 ring-inset ring-violet-400/40",
          job.priority === "urgent" && "border-l-2 border-l-rose-400/70",
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <p className={cx("min-w-0 flex-1 truncate text-sm font-medium", TEXT_PRIMARY)}>{job.customer}</p>
          {job.priority === "urgent" ? <PriorityBadge priority="urgent" className="shrink-0" /> : null}
        </div>
        <p className={cx("mt-0.5 truncate text-xs font-normal", TEXT_AUX)}>{job.service}</p>

        <div className={cx("mt-2 flex items-center gap-1.5 text-xs font-normal", TEXT_AUX)}>
          <Clock size={12} aria-hidden="true" className="shrink-0" />
          <span className={cx(NUM, "whitespace-nowrap")}>
            {timeLabel(job.startMin)} · {durationLabel(job.durationMin)}
          </span>
        </div>
        <div className={cx("mt-1 flex items-center gap-1.5 text-xs font-normal", TEXT_AUX)}>
          <MapPin size={12} aria-hidden="true" className="shrink-0" />
          <span className="truncate">{job.address}</span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          {tech ? (
            <span className="flex min-w-0 items-center gap-1.5">
              <TechAvatar avatarId={tech.avatarId} name={tech.name} size={18} />
              <span className={cx("truncate text-[11px] font-medium", TEXT_AUX)}>{tech.name}</span>
            </span>
          ) : (
            <span className={cx("text-[11px] font-medium", TEXT_AUX)}>Unassigned</span>
          )}
          <span className={cx(NUM, "whitespace-nowrap text-xs font-medium", TEXT_PRIMARY)}>{formatUSD(job.valueUsd)}</span>
        </div>

        {showStatus ? (
          <div className="mt-2.5">
            <StatusBadge status={job.status} />
          </div>
        ) : null}
      </button>
    </li>
  );
}

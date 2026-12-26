"use client";

import { JOBS, STATUS_COLUMNS, STATUS_LABEL } from "./data";
import { BORDER, STATUS_DOT, SURFACE_INSET, TEXT_AUX, TEXT_PRIMARY, cx } from "./tokens";
import JobCard from "./JobCard";

/**
 * Kanban-style dispatch board — the alternate view to the schedule grid.
 * Each status column scrolls internally (max-height + overflow-y-auto)
 * instead of the page gaining a horizontal scroller, and reflows to a single
 * column at phone width via the grid-cols breakpoints below.
 */
export default function DispatchBoard({
  pinnedJobId,
  onSelectJob,
  hoveredTechId,
}: {
  pinnedJobId: string | null;
  onSelectJob: (id: string) => void;
  hoveredTechId: string | null;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {STATUS_COLUMNS.map((status) => {
        const jobs = JOBS.filter((j) => j.status === status).sort((a, b) => a.startMin - b.startMin);
        return (
          <div key={status} className={cx("flex min-w-0 flex-col rounded-xl border", BORDER, SURFACE_INSET)}>
            <div className={cx("flex shrink-0 items-center justify-between gap-2 border-b px-3 py-2.5", BORDER)}>
              <span className="flex min-w-0 items-center gap-1.5">
                <span className={cx("h-2 w-2 shrink-0 rounded-full", STATUS_DOT[status])} aria-hidden="true" />
                <span className={cx("truncate text-xs font-semibold", TEXT_PRIMARY)}>{STATUS_LABEL[status]}</span>
              </span>
              <span className={cx("shrink-0 rounded-full border px-1.5 py-0.5 text-[11px] font-medium", BORDER, TEXT_AUX)}>{jobs.length}</span>
            </div>
            <div role="group" aria-label={`${STATUS_LABEL[status]} jobs`} className="max-h-[560px] min-h-[120px] overflow-y-auto p-2 [scrollbar-width:thin]">
              <ul className="flex flex-col gap-2">
                {jobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    pinned={job.id === pinnedJobId}
                    onSelect={onSelectJob}
                    showStatus={false}
                    techHighlighted={job.technicianId !== null && job.technicianId === hoveredTechId}
                  />
                ))}
              </ul>
              {jobs.length === 0 ? <p className={cx("px-1 py-6 text-center text-xs font-normal", TEXT_AUX)}>No jobs here.</p> : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}

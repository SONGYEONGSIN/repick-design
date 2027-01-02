"use client";

import { Clock, MapPin, Pin, StickyNote, X } from "lucide-react";
import { durationLabel, formatUSD, jobById, techById, timeLabel } from "./data";
import { BORDER, NUM, TEXT_AUX, TEXT_PRIMARY, TRANSITION, cx } from "./tokens";
import { Card, CardHead, PriorityBadge, StatusBadge, TechAvatar } from "./ui";

/**
 * Narrow pinned-job summary. Reads only `pinnedJobId`, set exclusively by a
 * click (schedule block, board card or table row) — never by a hover. It is
 * the one persistent widget in the sync story; everything ephemeral lives
 * elsewhere.
 */
export default function PinnedJobCard({ pinnedJobId, onClear }: { pinnedJobId: string | null; onClear: () => void }) {
  const job = jobById(pinnedJobId);
  const tech = job ? techById(job.technicianId) : undefined;

  if (!job) {
    return (
      <Card className="h-full">
        <CardHead title="Pinned job" Icon={Pin} hint="Click any job on the schedule, the board, or the table to pin it here." />
        <div className={cx("mt-4 flex h-40 flex-col items-center justify-center rounded-xl border border-dashed text-center", BORDER)}>
          <Pin size={18} aria-hidden="true" className={cx("mb-2", TEXT_AUX)} />
          <p className={cx("max-w-[14rem] text-xs font-normal leading-relaxed", TEXT_AUX)}>No job pinned yet — selections persist here until you clear them or pick another.</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHead
        title="Pinned job"
        Icon={Pin}
        action={
          <button
            type="button"
            onClick={onClear}
            className={cx("flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium", BORDER, TEXT_AUX, "hover:bg-white/[0.06] hover:text-zinc-100", TRANSITION, "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400")}
          >
            <X size={12} aria-hidden="true" />
            Clear
          </button>
        }
      />

      <div className="mt-4">
        <div className="flex items-start justify-between gap-2">
          <p className={cx("min-w-0 flex-1 truncate text-base font-semibold", TEXT_PRIMARY)}>{job.customer}</p>
        </div>
        <p className={cx("mt-0.5 text-sm font-normal", TEXT_AUX)}>{job.service}</p>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <StatusBadge status={job.status} />
          <PriorityBadge priority={job.priority} />
        </div>

        <dl className="mt-4 space-y-2.5 text-sm">
          <div className="flex items-start gap-2">
            <Clock size={14} aria-hidden="true" className={cx("mt-0.5 shrink-0", TEXT_AUX)} />
            <dt className="sr-only">Time</dt>
            <dd className={cx(NUM, "min-w-0 font-medium", TEXT_PRIMARY)}>
              {timeLabel(job.startMin)} · {durationLabel(job.durationMin)}
            </dd>
          </div>
          <div className="flex items-start gap-2">
            <MapPin size={14} aria-hidden="true" className={cx("mt-0.5 shrink-0", TEXT_AUX)} />
            <dt className="sr-only">Address</dt>
            <dd className={cx("min-w-0 font-medium", TEXT_PRIMARY)}>{job.address}</dd>
          </div>
          {job.note ? (
            <div className="flex items-start gap-2">
              <StickyNote size={14} aria-hidden="true" className={cx("mt-0.5 shrink-0", TEXT_AUX)} />
              <dt className="sr-only">Note</dt>
              <dd className={cx("min-w-0 font-normal leading-relaxed", TEXT_AUX)}>{job.note}</dd>
            </div>
          ) : null}
        </dl>

        <div className={cx("mt-4 flex items-center justify-between rounded-xl border px-3 py-2.5", BORDER, "bg-white/[0.03]")}>
          {tech ? (
            <span className="flex min-w-0 items-center gap-2">
              <TechAvatar avatarId={tech.avatarId} name={tech.name} size={26} />
              <span className="min-w-0">
                <span className={cx("block truncate text-xs font-medium", TEXT_PRIMARY)}>{tech.name}</span>
                <span className={cx("block truncate text-[11px] font-normal", TEXT_AUX)}>{tech.skill} technician</span>
              </span>
            </span>
          ) : (
            <span className={cx("text-xs font-medium", TEXT_AUX)}>Needs a technician</span>
          )}
          <span className={cx(NUM, "shrink-0 text-sm font-semibold", TEXT_PRIMARY)}>{formatUSD(job.valueUsd)}</span>
        </div>
      </div>
    </Card>
  );
}

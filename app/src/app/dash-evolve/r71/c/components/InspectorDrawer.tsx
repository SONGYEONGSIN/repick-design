"use client";

import { X } from "lucide-react";
import {
  ACTIVE_REVIEWS,
  SLA_TARGET_DAYS,
  STAGE_ORDER,
  findingsFor,
  isBreached,
  reviewerById,
  type ActiveReview,
} from "../lib/data";
import AvatarImg from "./AvatarImg";

const SEVERITY_STYLE: Record<string, string> = {
  High: "bg-rose-500/15 text-rose-300 ring-rose-500/30",
  Medium: "bg-amber-500/10 text-amber-300 ring-amber-500/25",
  Low: "bg-zinc-800 text-zinc-400 ring-zinc-700",
};

export default function InspectorDrawer({
  open,
  onClose,
  focusedId,
}: {
  open: boolean;
  onClose: () => void;
  focusedId: number | null;
}) {
  const review = focusedId != null ? ACTIVE_REVIEWS.find((r) => r.id === focusedId) ?? null : null;

  return (
    <div
      className={[
        "border-l border-zinc-800 bg-zinc-950 transition-[width] duration-200 ease-out motion-reduce:transition-none",
        open
          ? "fixed inset-0 z-50 lg:static lg:z-auto lg:w-[380px]"
          : "hidden w-0 overflow-hidden lg:block",
      ].join(" ")}
      aria-hidden={!open}
    >
      {/* Rendered only while open: a drawer collapsed to zero width on desktop must not leave
          its close button (or anything else) reachable by Tab, so the content un-mounts
          instead of merely hiding behind overflow-hidden. */}
      {open && (
        <div className="flex h-full w-full flex-col overflow-hidden lg:w-[380px]">
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-zinc-800 px-4 py-3.5">
            <h2 className="text-[13px] font-semibold text-zinc-100">Review detail</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close inspector"
              className="flex size-9 items-center justify-center rounded-lg text-zinc-400 transition-colors motion-reduce:transition-none hover:bg-zinc-900 hover:text-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
            {!review ? (
              <p className="mt-6 text-center text-[13px] text-zinc-400">
                Select a review from the queue to see its detail here.
              </p>
            ) : (
              <ReviewDetail review={review} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ReviewDetail({ review }: { review: ActiveReview }) {
  const reviewer = reviewerById(review.reviewerId);
  const target = SLA_TARGET_DAYS[review.tier];
  const breached = isBreached(review);
  const findings = findingsFor(review);
  const currentStageIdx = STAGE_ORDER.indexOf(review.stage);

  return (
    <div>
      <p className="text-[15px] font-semibold leading-snug text-zinc-50">{review.vendor}</p>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-zinc-300">{review.tier}</span>
        <span
          className={[
            "rounded-full px-2 py-0.5 text-[11px] font-medium",
            review.status === "Escalated"
              ? "bg-rose-500/15 text-rose-300"
              : review.status === "Pending"
                ? "bg-zinc-800 text-zinc-300"
                : "bg-zinc-800 text-zinc-300",
          ].join(" ")}
        >
          {review.status}
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3">
          <dt className="text-[10.5px] text-zinc-400">Days open</dt>
          <dd className={`mt-0.5 text-[18px] font-semibold tabular-nums ${breached ? "text-rose-400" : "text-zinc-100"}`}>
            {review.daysOpen}d
          </dd>
        </div>
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3">
          <dt className="text-[10.5px] text-zinc-400">SLA target</dt>
          <dd className="mt-0.5 text-[18px] font-semibold tabular-nums text-zinc-100">{target}d</dd>
        </div>
      </dl>

      {breached && (
        <p className="mt-3 rounded-lg bg-rose-500/10 px-3 py-2 text-[11.5px] font-medium text-rose-300">
          {Math.round((review.daysOpen / target) * 100)}% of target elapsed — over SLA target
        </p>
      )}

      <div className="mt-5">
        <p className="text-[11px] font-medium text-zinc-400">Pipeline stage</p>
        <div
          role="progressbar"
          aria-label="Review stage progress"
          aria-valuemin={1}
          aria-valuemax={STAGE_ORDER.length}
          aria-valuenow={currentStageIdx + 1}
          aria-valuetext={review.stage}
          className="mt-2 flex items-center gap-1"
        >
          {STAGE_ORDER.map((stage, i) => (
            <span
              key={stage}
              className={["h-1.5 flex-1 rounded-full", i <= currentStageIdx ? "bg-rose-400" : "bg-zinc-800"].join(" ")}
              aria-hidden="true"
            />
          ))}
        </div>
        <p className="mt-1.5 text-[11.5px] text-zinc-300">{review.stage}</p>
      </div>

      <div className="mt-5">
        <p className="text-[11px] font-medium text-zinc-400">Opened</p>
        <p className="mt-1 text-[12.5px] text-zinc-300">
          {new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
            new Date(review.openedISO),
          )}
        </p>
      </div>

      <div className="mt-5">
        <p className="text-[11px] font-medium text-zinc-400">Assigned reviewer</p>
        <div className="mt-2 flex items-center gap-2.5 rounded-lg border border-zinc-800 bg-zinc-900/60 p-2.5">
          <AvatarImg reviewer={reviewer} size={32} />
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-medium text-zinc-200">{reviewer.name}</p>
            <p className="truncate text-[11px] text-zinc-400">{reviewer.role}</p>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <p className="text-[11px] font-medium text-zinc-400">Open findings ({findings.length})</p>
        <ul className="mt-2 space-y-2">
          {findings.map((f, i) => (
            <li key={i} className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-2.5">
              <span
                className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 ring-inset ${SEVERITY_STYLE[f.severity]}`}
              >
                {f.severity}
              </span>
              <p className="mt-1.5 text-[12px] leading-snug text-zinc-300">{f.label}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

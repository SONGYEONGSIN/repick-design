"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, Briefcase, Building2, CheckCircle2, Clock, Tag, UserRound, X } from "lucide-react";
import type { Candidate } from "../lib/data";
import { formatDaysInStage, nextStageId, stageById, stallThreshold } from "../lib/data";
import { Avatar, Badge, FOCUS_RING_CLASS, Progress, TRANSITION } from "./ui";

/**
 * The selection → multi-widget-sync interaction: clicking a candidate (board card or table row)
 * opens this drawer. It reads from the same `candidates` state as everything else, but it is an
 * independent, persisted selection axis — nothing about opening or closing it recomputes the
 * funnel or the board grouping, and the funnel's own hover/focus state (an ephemeral, separate
 * axis) never touches this drawer either.
 */
export function CandidateDetail({
  candidate,
  onClose,
  onAdvance,
}: {
  candidate: Candidate | null;
  onClose: () => void;
  onAdvance: (id: string) => void;
}) {
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (candidate) closeRef.current?.focus();
  }, [candidate]);

  useEffect(() => {
    if (!candidate) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [candidate, onClose]);

  if (!candidate) return null;
  const next = nextStageId(candidate.stage);
  const threshold = stallThreshold(candidate.stage);

  return (
    <div className="fixed inset-0 z-[55] flex justify-end">
      <button type="button" aria-label="Close candidate detail" onClick={onClose} className="fixed inset-0 bg-black/60" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="candidate-detail-heading"
        className="relative flex h-full w-full max-w-md flex-col border-l border-white/10 bg-zinc-950 p-5 shadow-2xl shadow-black/60 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar initials={candidate.initials} tone={candidate.avatarTone} size="md" />
            <div className="min-w-0">
              <h2 id="candidate-detail-heading" className="truncate text-lg font-semibold text-zinc-50">
                {candidate.name}
              </h2>
              <p className="truncate text-sm font-normal text-zinc-400">{candidate.role}</p>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close candidate detail"
            className={`${FOCUS_RING_CLASS} flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-50`}
          >
            <X className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]">
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <Badge tone="neutral">{stageById(candidate.stage).label}</Badge>
            {candidate.stalled ? <Badge tone="amber">Stuck in stage</Badge> : null}
          </div>

          <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-3 text-sm">
            <dt className="flex items-center gap-2 text-zinc-400">
              <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              Department
            </dt>
            <dd className="font-medium text-zinc-50">{candidate.department}</dd>

            <dt className="flex items-center gap-2 text-zinc-400">
              <UserRound className="h-4 w-4 shrink-0" aria-hidden="true" />
              Recruiter
            </dt>
            <dd className="font-medium text-zinc-50">{candidate.recruiter}</dd>

            <dt className="flex items-center gap-2 text-zinc-400">
              <Tag className="h-4 w-4 shrink-0" aria-hidden="true" />
              Source
            </dt>
            <dd className="font-medium text-zinc-50">{candidate.source}</dd>

            <dt className="flex items-center gap-2 text-zinc-400">
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              Time in stage
            </dt>
            <dd className="font-medium tabular-nums text-zinc-50">
              {formatDaysInStage(candidate.daysInStage)}
              {threshold !== null ? (
                <span className="mt-1.5 block">
                  <Progress
                    value={(candidate.daysInStage / threshold) * 100}
                    label={`${candidate.name}'s time in stage against the ${threshold}-day target`}
                  />
                </span>
              ) : null}
            </dd>

            <dt className="flex items-center gap-2 text-zinc-400">
              <Briefcase className="h-4 w-4 shrink-0" aria-hidden="true" />
              Stage description
            </dt>
            <dd className="font-normal leading-relaxed text-zinc-400">{stageById(candidate.stage).description}</dd>
          </dl>
        </div>

        <div className="shrink-0 pt-6">
          {next ? (
            <button
              type="button"
              onClick={() => onAdvance(candidate.id)}
              className={`${FOCUS_RING_CLASS} ${TRANSITION} flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-rose-400 px-4 text-sm font-semibold text-zinc-950 hover:bg-rose-300`}
            >
              Advance to {stageById(next).label}
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          ) : (
            <div className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-4 text-sm font-medium text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              Hired &mdash; pipeline complete
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

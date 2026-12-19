"use client";

import { AlertTriangle, ArrowRight, CheckCircle2 } from "lucide-react";
import type { Candidate } from "../lib/data";
import { STAGES, formatCount, formatDaysInStage, groupByStage, nextStageId, stageById } from "../lib/data";
import { Avatar, Badge, FOCUS_RING_CLASS, TRANSITION } from "./ui";

/**
 * The page's main stage: a five-column kanban board. Columns never scroll the page horizontally —
 * they wrap in a responsive grid and each column scrolls its own card list vertically. Advancing a
 * candidate is a single explicit button per card (never drag-and-drop), so the whole board stays
 * deterministic and fully keyboard-operable.
 */
export function Board({
  candidates,
  movingId,
  arrivedId,
  onAdvance,
  onOpenDetail,
}: {
  candidates: Candidate[];
  movingId: string | null;
  arrivedId: string | null;
  onAdvance: (id: string) => void;
  onOpenDetail: (id: string) => void;
}) {
  const grouped = groupByStage(candidates);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {STAGES.map((stage) => {
        const items = grouped[stage.id];
        return (
          <div key={stage.id} className="flex min-w-0 flex-col rounded-2xl border border-white/10 bg-zinc-900/40">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2.5">
              <h3 className="truncate text-xs font-semibold text-zinc-50">{stage.label}</h3>
              <Badge tone="neutral">{formatCount(items.length)}</Badge>
            </div>
            <ul className="flex min-h-[140px] flex-col gap-2 overflow-y-auto p-2 [scrollbar-width:thin] sm:max-h-[460px] lg:max-h-[560px]">
              {items.length === 0 ? (
                <li className="px-2 py-6 text-center text-xs font-normal text-zinc-400">No candidates in this stage.</li>
              ) : null}
              {items.map((candidate) => (
                <CandidateCard
                  key={candidate.id}
                  candidate={candidate}
                  leaving={movingId === candidate.id}
                  justArrived={arrivedId === candidate.id}
                  onAdvance={onAdvance}
                  onOpenDetail={onOpenDetail}
                />
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function CandidateCard({
  candidate,
  leaving,
  justArrived,
  onAdvance,
  onOpenDetail,
}: {
  candidate: Candidate;
  leaving: boolean;
  justArrived: boolean;
  onAdvance: (id: string) => void;
  onOpenDetail: (id: string) => void;
}) {
  const next = nextStageId(candidate.stage);

  return (
    <li
      className={`rounded-xl border p-2.5 transition-all duration-150 motion-reduce:transition-none ${
        leaving ? "scale-95 opacity-0" : "scale-100 opacity-100"
      } ${
        justArrived
          ? "border-rose-400/40 bg-rose-400/[0.06]"
          : candidate.stalled
            ? "border-amber-400/35 bg-amber-400/[0.04]"
            : "border-white/10 bg-zinc-950/40"
      }`}
    >
      <button
        type="button"
        onClick={() => onOpenDetail(candidate.id)}
        className={`${FOCUS_RING_CLASS} flex w-full flex-col items-start gap-1.5 rounded-lg p-0.5 text-left`}
      >
        <span className="flex w-full min-w-0 items-center gap-2">
          <Avatar initials={candidate.initials} tone={candidate.avatarTone} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold text-zinc-50">{candidate.name}</span>
            <span className="block truncate text-[11px] font-normal text-zinc-400">{candidate.role}</span>
          </span>
        </span>
        <span className="mt-0.5 flex w-full flex-wrap items-center gap-1.5">
          <Badge tone="neutral">{candidate.department}</Badge>
          {candidate.stalled ? (
            <Badge tone="amber" icon={<AlertTriangle className="h-3 w-3" aria-hidden="true" />}>
              Stuck
            </Badge>
          ) : null}
        </span>
        <span className="block w-full truncate text-[11px] font-normal tabular-nums text-zinc-400">
          {formatDaysInStage(candidate.daysInStage)} &middot; {candidate.recruiter}
        </span>
      </button>

      {next ? (
        <button
          type="button"
          onClick={() => onAdvance(candidate.id)}
          className={`${FOCUS_RING_CLASS} ${TRANSITION} mt-2.5 flex h-8 w-full min-w-[24px] items-center justify-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-400/10 px-2 text-[12px] font-medium text-rose-400 hover:bg-rose-400/20`}
        >
          <span className="truncate">Advance to {stageById(next).label}</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </button>
      ) : (
        <div className="mt-2.5 flex h-8 w-full items-center justify-center gap-1.5 text-[12px] font-medium text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Hired &mdash; pipeline complete
        </div>
      )}
    </li>
  );
}

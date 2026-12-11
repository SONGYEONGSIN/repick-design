"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, ArrowDown, ArrowRight, ArrowUp, ArrowUpDown, CheckCircle2 } from "lucide-react";
import type { Candidate, StageId } from "../lib/data";
import { formatCount, nextStageId, stageById } from "../lib/data";
import { Avatar, Badge, FOCUS_RING_CLASS, TRANSITION } from "./ui";

type SortKey = "name" | "department" | "stage" | "recruiter" | "days" | "source";
type SortDir = "asc" | "desc";

// Widths sum to 90% here plus the 10% Action column below (rendered outside this array) = 100%.
const COLUMNS: { key: SortKey; label: string; width: string; align: "left" | "right" }[] = [
  { key: "name", label: "Candidate", width: "24%", align: "left" },
  { key: "department", label: "Department", width: "16%", align: "left" },
  { key: "stage", label: "Stage", width: "12%", align: "left" },
  { key: "recruiter", label: "Recruiter", width: "15%", align: "left" },
  { key: "days", label: "Days in Stage", width: "12%", align: "right" },
  { key: "source", label: "Source", width: "11%", align: "left" },
];

const STAGE_RANK: Record<StageId, number> = {
  sourced: 0,
  screened: 1,
  interview: 2,
  offer: 3,
  hired: 4,
};

/** Returns negative/zero/positive, never comparing a string|number union with `<` directly. */
function compareCandidates(a: Candidate, b: Candidate, key: SortKey): number {
  switch (key) {
    case "days":
      return a.daysInStage - b.daysInStage;
    case "stage":
      return STAGE_RANK[a.stage] - STAGE_RANK[b.stage];
    case "department":
      return a.department.localeCompare(b.department);
    case "recruiter":
      return a.recruiter.localeCompare(b.recruiter);
    case "source":
      return a.source.localeCompare(b.source);
    default:
      return a.name.localeCompare(b.name);
  }
}

/**
 * The real sortable, filterable alternative to the board — same filtered candidate list, same
 * `onAdvance`/`onOpenDetail` callbacks. `min-w` lives on the `<table>` element itself (it has zero
 * effect on `<td>`/`<th>` under `table-layout: fixed`), and the scroll wrapper is `relative` so any
 * sr-only content inside it anchors locally instead of bleeding into page scrollWidth.
 */
export function CandidateTable({
  candidates,
  onAdvance,
  onOpenDetail,
}: {
  candidates: Candidate[];
  onAdvance: (id: string) => void;
  onOpenDetail: (id: string) => void;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("days");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const rows = useMemo(() => {
    const dir = sortDir === "asc" ? 1 : -1;
    return [...candidates].sort((a, b) => {
      const cmp = compareCandidates(a, b, sortKey);
      return cmp !== 0 ? cmp * dir : a.name.localeCompare(b.name);
    });
  }, [candidates, sortKey, sortDir]);

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  return (
    <div className="relative overflow-x-auto rounded-2xl border border-white/10">
      <table className="w-full min-w-[760px] table-fixed border-collapse" aria-label="Candidates, every pipeline stage">
        <caption className="sr-only">
          Full candidate list across every stage. Columns are sortable; use the Advance action to move a candidate to
          their next stage.
        </caption>
        <colgroup>
          {COLUMNS.map((c) => (
            <col key={c.key} style={{ width: c.width }} />
          ))}
          <col style={{ width: "10%" }} />
        </colgroup>
        <thead>
          <tr className="border-b border-white/10 bg-zinc-950/50">
            {COLUMNS.map((col) => {
              const active = sortKey === col.key;
              const ariaSort: "ascending" | "descending" | "none" = active
                ? sortDir === "asc"
                  ? "ascending"
                  : "descending"
                : "none";
              return (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={ariaSort}
                  className={`px-3 py-2.5 font-medium ${col.align === "right" ? "text-right" : "text-left"}`}
                >
                  <button
                    type="button"
                    onClick={() => handleSort(col.key)}
                    className={`${FOCUS_RING_CLASS} inline-flex min-h-[24px] items-center gap-1 rounded px-0.5 py-1 text-[11px] font-medium uppercase tracking-[0.07em] text-zinc-400 hover:text-zinc-50 ${
                      col.align === "right" ? "flex-row-reverse" : ""
                    }`}
                  >
                    {col.label}
                    {active ? (
                      sortDir === "asc" ? (
                        <ArrowUp className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <ArrowDown className="h-3 w-3" aria-hidden="true" />
                      )
                    ) : (
                      <ArrowUpDown className="h-3 w-3 opacity-50" aria-hidden="true" />
                    )}
                  </button>
                </th>
              );
            })}
            <th scope="col" className="px-3 py-2.5 text-right text-[11px] font-medium uppercase tracking-[0.07em] text-zinc-400">
              Action
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={COLUMNS.length + 1} className="px-3 py-8 text-center text-sm font-normal text-zinc-400">
                No candidates match the current filters.
              </td>
            </tr>
          ) : null}
          {rows.map((c) => {
            const next = nextStageId(c.stage);
            return (
              <tr key={c.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
                <td className="px-3 py-2.5 align-top">
                  <button
                    type="button"
                    onClick={() => onOpenDetail(c.id)}
                    className={`${FOCUS_RING_CLASS} flex w-full min-w-0 items-center gap-2 rounded-md text-left`}
                  >
                    <Avatar initials={c.initials} tone={c.avatarTone} />
                    <span className="min-w-0 flex-1">
                      <span className="block w-full truncate text-[13px] font-semibold text-zinc-50">{c.name}</span>
                      <span className="block w-full truncate text-[11px] font-normal text-zinc-400">{c.role}</span>
                    </span>
                  </button>
                </td>
                <td className="px-3 py-2.5 align-top">
                  <span className="block w-full truncate text-sm font-normal text-zinc-400">{c.department}</span>
                </td>
                <td className="px-3 py-2.5 align-top">
                  <span className="flex flex-wrap items-center gap-1">
                    <Badge tone="neutral">{stageById(c.stage).label}</Badge>
                    {c.stalled ? (
                      <Badge tone="amber" icon={<AlertTriangle className="h-3 w-3" aria-hidden="true" />}>
                        Stuck
                      </Badge>
                    ) : null}
                  </span>
                </td>
                <td className="px-3 py-2.5 align-top">
                  <span className="block w-full truncate text-sm font-normal text-zinc-400">{c.recruiter}</span>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right align-top text-sm font-normal tabular-nums text-zinc-50">
                  {formatCount(c.daysInStage)}
                </td>
                <td className="px-3 py-2.5 align-top">
                  <span className="block w-full truncate text-sm font-normal text-zinc-400">{c.source}</span>
                </td>
                <td className="px-3 py-2.5 text-right align-top">
                  {next ? (
                    <button
                      type="button"
                      onClick={() => onAdvance(c.id)}
                      aria-label={`Advance ${c.name} to ${stageById(next).label}`}
                      className={`${FOCUS_RING_CLASS} ${TRANSITION} inline-flex h-8 min-w-[32px] items-center justify-center rounded-lg border border-rose-400/30 bg-rose-400/10 px-2 text-rose-400 hover:bg-rose-400/20`}
                    >
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                  ) : (
                    <span className="flex items-center justify-end gap-1 text-emerald-400">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="sr-only">Hired</span>
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

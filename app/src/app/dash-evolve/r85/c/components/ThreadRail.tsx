"use client";

import { useId, useMemo, useState, type RefObject } from "react";
import { ChevronDown } from "lucide-react";
import { Avatar, FOCUS_RING, SlaChip, SlaRing, StatusBadge } from "./ui";
import {
  STATUS_LABEL,
  STATUS_SEQUENCE,
  formatSlaLabel,
  slaPercentUsed,
  slaState,
  unreadCount,
  type EscalationStatus,
  type Thread,
} from "../lib/data";

type StatusFilter = "all" | EscalationStatus;
type SortMode = "sla" | "unread" | "status";

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: "sla", label: "SLA urgency" },
  { value: "unread", label: "Unread first" },
  { value: "status", label: "Status" },
];

export function ThreadRail({
  threads,
  selectedId,
  onSelect,
  searchInputRef,
}: {
  threads: Thread[];
  selectedId: string;
  onSelect: (id: string) => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
}) {
  // Interaction 1: real text search + status filter + sort — all local,
  // client-only state that reshapes which rows render and in what order.
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortMode, setSortMode] = useState<SortMode>("sla");

  const searchId = useId();
  const statusId = useId();
  const sortId = useId();

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = threads.filter((t) => {
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (!q) return true;
      return (
        t.accountName.toLowerCase().includes(q) ||
        t.contactName.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q)
      );
    });
    const sorted = [...filtered].sort((a, b) => {
      // Resolved threads always sink to the bottom regardless of sort mode —
      // an escalation inbox is triaging what's still open.
      const aResolved = a.status === "resolved" ? 1 : 0;
      const bResolved = b.status === "resolved" ? 1 : 0;
      if (aResolved !== bResolved) return aResolved - bResolved;
      if (sortMode === "sla") return a.slaMinutesRemaining - b.slaMinutesRemaining;
      if (sortMode === "unread") return unreadCount(b) - unreadCount(a);
      return STATUS_SEQUENCE.indexOf(a.status) - STATUS_SEQUENCE.indexOf(b.status);
    });
    return sorted;
  }, [threads, query, statusFilter, sortMode]);

  // Interaction 5: keyboard-navigable list. Arrow keys move the active
  // escalation up/down through the currently visible, sorted rows and jump
  // selection straight there (Superhuman/Gmail-style triage), Home/End jump
  // to the ends. This only ever writes `selectedId` — never a third place.
  function handleRowKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    let nextIndex = index;
    if (e.key === "ArrowDown") nextIndex = Math.min(index + 1, visible.length - 1);
    if (e.key === "ArrowUp") nextIndex = Math.max(index - 1, 0);
    if (e.key === "Home") nextIndex = 0;
    if (e.key === "End") nextIndex = visible.length - 1;
    const next = visible[nextIndex];
    if (!next) return;
    onSelect(next.id);
    const el = document.getElementById(`thread-row-${next.id}`);
    el?.focus();
  }

  return (
    <div className="flex h-full min-w-0 flex-col border-r border-zinc-200 bg-white">
      <div className="flex flex-col gap-3 border-b border-zinc-200 px-4 py-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold text-zinc-900">Escalations</h2>
          <span className="shrink-0 whitespace-nowrap text-xs font-normal text-zinc-500">
            {visible.length} of {threads.length}
          </span>
        </div>

        <div>
          <label htmlFor={searchId} className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-zinc-500">
            Search
          </label>
          <input
            id={searchId}
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Customer, contact, or subject"
            className={`h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm font-normal text-zinc-900 placeholder:text-zinc-500 ${FOCUS_RING}`}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor={statusId} className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-zinc-500">
              Status
            </label>
            <div className="relative">
              <select
                id={statusId}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                className={`h-9 w-full appearance-none rounded-lg border border-zinc-200 bg-white pl-2.5 pr-7 text-xs font-medium text-zinc-700 ${FOCUS_RING}`}
              >
                <option value="all">All statuses</option>
                {STATUS_SEQUENCE.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" aria-hidden="true" />
            </div>
          </div>
          <div>
            <label htmlFor={sortId} className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-zinc-500">
              Sort
            </label>
            <div className="relative">
              <select
                id={sortId}
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className={`h-9 w-full appearance-none rounded-lg border border-zinc-200 bg-white pl-2.5 pr-7 text-xs font-medium text-zinc-700 ${FOCUS_RING}`}
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>

      <ul aria-label="Escalation threads" className="min-h-0 flex-1 overflow-y-auto">
        {visible.length === 0 && (
          <li className="px-4 py-6 text-sm font-normal text-zinc-500">No escalations match these filters.</li>
        )}
        {visible.map((t, index) => {
          const selected = t.id === selectedId;
          const unread = unreadCount(t);
          const state = slaState(t);
          return (
            <li key={t.id} className="border-b border-zinc-100 last:border-0">
              <button
                id={`thread-row-${t.id}`}
                type="button"
                aria-current={selected ? "true" : undefined}
                onClick={() => onSelect(t.id)}
                onKeyDown={(e) => handleRowKeyDown(e, index)}
                className={`flex w-full min-w-0 items-start gap-3 px-4 py-3.5 text-left ${FOCUS_RING} ${
                  selected ? "bg-teal-50" : "hover:bg-zinc-50"
                }`}
              >
                <Avatar name={t.contactName} photoId={t.contactPhotoId} size={32} />
                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 items-center justify-between gap-2">
                    <span className="min-w-0 truncate text-sm font-semibold text-zinc-900">{t.accountName}</span>
                    {unread > 0 && (
                      <span
                        className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-teal-700 px-1 text-[11px] font-semibold tabular-nums text-white"
                        aria-label={`${unread} unread message${unread === 1 ? "" : "s"}`}
                      >
                        {unread}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 min-w-0 truncate text-xs font-normal text-zinc-600">{t.subject}</p>
                  <div className="mt-2 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5">
                    <StatusBadge status={t.status} label={STATUS_LABEL[t.status]} />
                    {t.status !== "resolved" ? (
                      <span className="inline-flex items-center gap-1">
                        <SlaRing state={state} percentUsed={slaPercentUsed(t)} size={16} />
                        <SlaChip state={state} label={formatSlaLabel(t.slaMinutesRemaining)} />
                      </span>
                    ) : (
                      t.resolvedInLabel && <span className="whitespace-nowrap text-[11px] font-normal text-zinc-500">{t.resolvedInLabel}</span>
                    )}
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

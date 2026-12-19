"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Flame, Search, UserX, X } from "lucide-react";
import {
  CATEGORY_LABEL,
  CaseItem,
  Category,
  SEVERITY_ORDER,
  STATUS_LABEL,
  Severity,
  analystById,
  isBreached,
  slaDueAt,
} from "./data";
import { Avatar, CategoryBadge, FOCUS_RING, SeverityBadge, StatusBadge } from "./ui";
import { formatDueIn, formatRelative, formatUSD } from "./format";
import type { Density } from "./types";

export type SortKey = "recent" | "oldest" | "severity";

interface FeedProps {
  cases: CaseItem[];
  focusedId: string;
  onFocus: (id: string) => void;
  categoryFilter: Category | "all";
  onSetCategoryFilter: (c: Category | "all") => void;
  severityFilter: Severity | "all";
  onSetSeverityFilter: (s: Severity | "all") => void;
  density: Density;
}

const SEVERITY_OPTIONS: { value: Severity | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "critical", label: "Critical" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "recent", label: "Most recent" },
  { value: "oldest", label: "Oldest first" },
  { value: "severity", label: "Highest severity" },
];

export function Feed({
  cases,
  focusedId,
  onFocus,
  categoryFilter,
  onSetCategoryFilter,
  severityFilter,
  onSetSeverityFilter,
  density,
}: FeedProps) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("recent");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = cases.filter((c) => {
      if (categoryFilter !== "all" && c.category !== categoryFilter) return false;
      if (severityFilter !== "all" && c.severity !== severityFilter) return false;
      if (!q) return true;
      return `${c.id} ${c.title} ${c.customerName}`.toLowerCase().includes(q);
    });
    list = [...list].sort((a, b) => {
      if (sortKey === "recent") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortKey === "oldest") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return (
        SEVERITY_ORDER[b.severity] - SEVERITY_ORDER[a.severity] ||
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    });
    return list;
  }, [cases, categoryFilter, severityFilter, query, sortKey]);

  const rowPad = density === "compact" ? "py-2.5" : "py-3.5";

  return (
    <div className="flex min-w-0 flex-col lg:h-full">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 pb-4">
        <h2 className="text-lg font-semibold text-zinc-900">Escalation feed</h2>
        <p className="text-xs text-zinc-500 tabular-nums" aria-live="polite">
          {filtered.length} of {cases.length} case{cases.length === 1 ? "" : "s"}
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2.5 pb-3">
        <label className="relative flex h-9 min-w-0 flex-1 items-center sm:max-w-xs">
          <span className="sr-only">Search the feed</span>
          <Search className="pointer-events-none absolute left-2.5 h-4 w-4 text-zinc-400" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search case, customer…"
            className={`h-full w-full min-w-0 rounded-lg border border-zinc-200 bg-white pl-8 pr-3 text-sm text-zinc-900 placeholder:text-zinc-500 ${FOCUS_RING}`}
          />
        </label>

        <div role="group" aria-label="Filter by severity" className="flex items-center gap-1 overflow-x-auto">
          {SEVERITY_OPTIONS.map((opt) => {
            const isActive = severityFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSetSeverityFilter(opt.value)}
                className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
                  isActive ? "bg-teal-700 text-white" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div role="group" aria-label="Sort feed" className="ml-auto flex items-center gap-1">
          {SORT_OPTIONS.map((opt) => {
            const isActive = sortKey === opt.value;
            const Icon = opt.value === "recent" ? ArrowDown : opt.value === "oldest" ? ArrowUp : Flame;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSortKey(opt.value)}
                title={opt.label}
                aria-label={`Sort by ${opt.label}`}
                className={`flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
                  isActive ? "bg-zinc-900 text-white" : "bg-white text-zinc-500 ring-1 ring-zinc-200 hover:bg-zinc-50"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden lg:inline">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {(categoryFilter !== "all" || severityFilter !== "all") && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 pb-3">
          {categoryFilter !== "all" && (
            <button
              type="button"
              onClick={() => onSetCategoryFilter("all")}
              className={`flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-200 ${FOCUS_RING}`}
            >
              {CATEGORY_LABEL[categoryFilter]}
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
          {severityFilter !== "all" && (
            <button
              type="button"
              onClick={() => onSetSeverityFilter("all")}
              className={`flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium capitalize text-zinc-700 hover:bg-zinc-200 ${FOCUS_RING}`}
            >
              {severityFilter}
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      <ul aria-label="Escalation feed items" className="min-w-0 flex-1 overflow-y-auto rounded-xl border border-zinc-200 bg-white">
        {filtered.length === 0 && (
          <li className="px-5 py-10 text-center text-sm text-zinc-500">No cases match these filters.</li>
        )}
        {filtered.map((c) => {
          const isFocused = c.id === focusedId;
          const breached = isBreached(c);
          const analyst = analystById(c.assignee);
          return (
            <li key={c.id} className="border-b border-zinc-100 last:border-0">
              <button
                type="button"
                onClick={() => onFocus(c.id)}
                aria-current={isFocused ? "true" : undefined}
                className={`flex w-full min-w-0 items-start gap-3 border-l-4 px-4 text-left transition-colors motion-reduce:transition-none ${rowPad} ${FOCUS_RING} ${
                  isFocused
                    ? "border-l-teal-600 bg-teal-50/70"
                    : breached
                      ? "border-l-rose-300 hover:bg-zinc-50"
                      : "border-l-transparent hover:bg-zinc-50"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {analyst ? (
                    <Avatar seed={analyst.avatarSeed} name={analyst.name} size={28} />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-100 text-zinc-400 ring-1 ring-zinc-200">
                      <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-medium tabular-nums text-zinc-500">{c.id}</span>
                    <CategoryBadge category={c.category} label={CATEGORY_LABEL[c.category]} />
                    <SeverityBadge severity={c.severity} label={c.severity} />
                    <StatusBadge status={c.status} label={STATUS_LABEL[c.status]} />
                  </div>
                  <p className="mt-1 block w-full truncate text-sm font-medium text-zinc-900">{c.title}</p>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {c.customerName}
                    {typeof c.amountUsd === "number" ? ` · ${formatUSD(c.amountUsd)}` : ""} · {formatRelative(c.createdAt)}
                  </p>
                </div>

                <div className="ml-2 shrink-0 text-right">
                  <span
                    className={`block text-xs font-medium tabular-nums ${
                      breached ? "text-rose-600" : "text-zinc-500"
                    }`}
                  >
                    {formatDueIn(slaDueAt(c))}
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

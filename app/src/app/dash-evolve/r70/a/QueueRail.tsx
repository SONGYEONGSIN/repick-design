"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Filter, Search, X } from "lucide-react";
import {
  REPORTS,
  reportEmployee,
  reportTotal,
  severityFromScore,
  usd,
  fmtDateShort,
  type Severity,
} from "./data";
import { FOCUS_RING, FOCUS_RING_INSET } from "./focus";
import { DropdownMenu, SeverityBadge, SortIcon } from "./ui";

type SortKey = "name" | "amount" | "risk";
type SortDir = "asc" | "desc";

const SEVERITY_FILTERS: Array<{ value: Severity | "all"; label: string }> = [
  { value: "all", label: "All severities" },
  { value: "critical", label: "Critical only" },
  { value: "high", label: "High only" },
  { value: "medium", label: "Medium only" },
  { value: "low", label: "Low only" },
];

export default function QueueRail({
  selectedId,
  onSelect,
}: {
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<Severity | "all">("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("risk");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = REPORTS.filter((r) => {
      const employee = reportEmployee(r);
      const severity = severityFromScore(r.riskScore);
      if (severityFilter !== "all" && severity !== severityFilter) return false;
      if (!q) return true;
      const haystack = `${r.id} ${employee.name} ${employee.department}`.toLowerCase();
      return haystack.includes(q);
    });
    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") cmp = reportEmployee(a).name.localeCompare(reportEmployee(b).name);
      else if (sortKey === "amount") cmp = reportTotal(a) - reportTotal(b);
      else cmp = a.riskScore - b.riskScore;
      return sortDir === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [query, severityFilter, sortKey, sortDir]);

  const totalFlagged = useMemo(() => rows.reduce((sum, r) => sum + reportTotal(r), 0), [rows]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "name" ? "asc" : "desc");
    }
  }

  function headerSort(key: SortKey): "ascending" | "descending" | "none" {
    if (key !== sortKey) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  }

  return (
    <div className="flex h-full min-w-0 flex-col">
      <div className="shrink-0 border-b border-white/10 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="text-base font-semibold text-zinc-50">Audit queue</h1>
          <span className="whitespace-nowrap text-xs font-normal tabular-nums text-zinc-400">{rows.length} flagged</span>
        </div>
        <p className="mt-1 text-xs font-normal tabular-nums text-zinc-400">{usd(totalFlagged)} pending manual review</p>

        <div className="mt-3 flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search aria-hidden="true" className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
            <label htmlFor="queue-search" className="sr-only">
              Search the audit queue by employee, department, or report ID
            </label>
            <input
              id="queue-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search reports…"
              className={`h-9 w-full min-w-0 rounded-md border border-white/10 bg-white/5 pl-8 pr-8 text-sm font-normal text-zinc-100 placeholder:text-zinc-400 ${FOCUS_RING}`}
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery("")}
                className={`absolute right-1.5 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded text-zinc-400 hover:bg-white/10 ${FOCUS_RING_INSET}`}
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            )}
          </div>
          <DropdownMenu
            label="Filter by severity"
            buttonLabel="Severity"
            icon={Filter}
            options={SEVERITY_FILTERS}
            value={severityFilter}
            onChange={setSeverityFilter}
            open={filterOpen}
            onOpenChange={setFilterOpen}
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <table className="w-full table-fixed border-collapse text-sm">
          <colgroup>
            <col style={{ width: "46%" }} />
            <col style={{ width: "27%" }} />
            <col style={{ width: "27%" }} />
          </colgroup>
          <thead className="sticky top-0 z-10 bg-zinc-950">
            <tr className="border-b border-white/10">
              <th scope="col" aria-sort={headerSort("name")} className="px-4 py-2 text-left font-medium text-zinc-400">
                <button type="button" onClick={() => toggleSort("name")} className={`flex items-center gap-1 whitespace-nowrap text-[11px] font-medium uppercase tracking-wide ${FOCUS_RING_INSET}`}>
                  Submitter
                  <SortIcon direction={sortKey === "name" ? sortDir : null} />
                </button>
              </th>
              <th scope="col" aria-sort={headerSort("amount")} className="px-2 py-2 text-right font-medium text-zinc-400">
                <button type="button" onClick={() => toggleSort("amount")} className={`flex w-full items-center justify-end gap-1 whitespace-nowrap text-[11px] font-medium uppercase tracking-wide ${FOCUS_RING_INSET}`}>
                  Amount
                  <SortIcon direction={sortKey === "amount" ? sortDir : null} />
                </button>
              </th>
              <th scope="col" aria-sort={headerSort("risk")} className="px-2 py-2 pr-4 text-right font-medium text-zinc-400">
                <button type="button" onClick={() => toggleSort("risk")} className={`flex w-full items-center justify-end gap-1 whitespace-nowrap text-[11px] font-medium uppercase tracking-wide ${FOCUS_RING_INSET}`}>
                  Risk
                  <SortIcon direction={sortKey === "risk" ? sortDir : null} />
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const employee = reportEmployee(r);
              const severity = severityFromScore(r.riskScore);
              const active = r.id === selectedId;
              return (
                <tr
                  key={r.id}
                  onClick={() => onSelect(r.id)}
                  aria-current={active ? "true" : undefined}
                  className={`cursor-pointer border-b border-white/5 ${active ? "bg-cyan-400/10" : "hover:bg-white/5"}`}
                >
                  <td className="min-w-0 px-4 py-2.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect(r.id);
                      }}
                      className={`flex w-full min-w-0 items-center gap-2.5 rounded text-left ${FOCUS_RING_INSET} ${active ? "border-l-2 border-cyan-400 pl-2" : "pl-2.5"}`}
                    >
                      <Image
                        src={`https://images.unsplash.com/photo-${employee.photoId}?q=80&w=96&auto=format&fit=crop`}
                        alt={`Portrait of ${employee.name}`}
                        width={28}
                        height={28}
                        className="size-7 shrink-0 rounded-full object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate text-sm ${active ? "font-medium text-zinc-50" : "font-normal text-zinc-200"}`}>{employee.name}</span>
                        <span className="block truncate text-xs font-normal text-zinc-400">
                          {employee.department} &middot; {fmtDateShort(r.submitted)}
                        </span>
                      </span>
                    </button>
                  </td>
                  <td className="whitespace-nowrap px-2 py-2.5 text-right text-sm font-normal tabular-nums text-zinc-200">{usd(reportTotal(r))}</td>
                  <td className="whitespace-nowrap px-2 py-2.5 pr-4 text-right">
                    <SeverityBadge severity={severity} short />
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-sm font-normal text-zinc-400">
                  No reports match this search and filter combination.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

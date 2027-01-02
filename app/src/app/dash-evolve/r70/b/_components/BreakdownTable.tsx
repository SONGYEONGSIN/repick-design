"use client";

import { useId, useMemo, useState } from "react";
import { ChevronDown, ChevronUp, ChevronsUpDown, Search, ArrowDown, ArrowUp } from "lucide-react";
import {
  TEAMS,
  SERVICES,
  REGIONS,
  STATUS_LABEL,
  filteredRows,
  formatUSD,
  formatPct,
  type LeafRow,
  type BudgetStatus,
} from "../data";
import { StatusBadge } from "./Badge";

type SortKey = "team" | "service" | "region" | "amount" | "delta" | "status";
type SortDir = "asc" | "desc";

const STATUS_FILTER_OPTIONS: Array<{ value: BudgetStatus | "all"; label: string }> = [
  { value: "all", label: "All statuses" },
  { value: "under", label: STATUS_LABEL.under },
  { value: "on-track", label: STATUS_LABEL["on-track"] },
  { value: "over", label: STATUS_LABEL.over },
];

const STATUS_RANK: Record<BudgetStatus, number> = { under: 0, "on-track": 1, over: 2 };

function teamOf(row: LeafRow) {
  return TEAMS.find((t) => t.id === row.teamId)!;
}
function serviceOf(row: LeafRow) {
  return SERVICES.find((s) => s.id === row.serviceId)!;
}
function regionOf(row: LeafRow) {
  return REGIONS.find((r) => r.id === row.regionId)!;
}

const COLUMNS: Array<{ key: SortKey; label: string; width: string; align?: "right" }> = [
  { key: "team", label: "Team", width: "15%" },
  { key: "service", label: "Service", width: "15%" },
  { key: "region", label: "Region", width: "13%" },
  { key: "amount", label: "Monthly spend", width: "17%", align: "right" },
  { key: "delta", label: "MoM", width: "15%", align: "right" },
  { key: "status", label: "Status", width: "25%" },
];

function SortIcon({ dir }: { dir: SortDir | null }) {
  if (dir === "asc") return <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />;
  if (dir === "desc") return <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />;
  return <ChevronsUpDown className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />;
}

export function BreakdownTable({ teamId }: { teamId: string | null }) {
  const listboxId = useId();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<BudgetStatus | "all">("all");
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("amount");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const rows = useMemo(() => {
    const base = filteredRows(teamId);
    const q = query.trim().toLowerCase();
    const matched = base.filter((row) => {
      if (statusFilter !== "all" && row.status !== statusFilter) return false;
      if (!q) return true;
      const haystack = `${teamOf(row).name} ${serviceOf(row).name} ${regionOf(row).name}`.toLowerCase();
      return haystack.includes(q);
    });
    const sorted = [...matched].sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "team":
          cmp = teamOf(a).name.localeCompare(teamOf(b).name);
          break;
        case "service":
          cmp = serviceOf(a).name.localeCompare(serviceOf(b).name);
          break;
        case "region":
          cmp = regionOf(a).name.localeCompare(regionOf(b).name);
          break;
        case "amount":
          cmp = a.amount - b.amount;
          break;
        case "delta":
          cmp = a.deltaPct - b.deltaPct;
          break;
        case "status":
          cmp = STATUS_RANK[a.status] - STATUS_RANK[b.status];
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [teamId, query, statusFilter, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "team" || key === "service" || key === "region" || key === "status" ? "asc" : "desc");
    }
  }

  return (
    <div>
      <div className="mb-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-sm font-semibold text-zinc-900">Line-item breakdown</h2>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative flex h-9 w-full items-center sm:w-56">
            <span className="sr-only">Search line items</span>
            <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search team, service, region…"
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white pl-8 pr-3 text-sm text-zinc-900 placeholder:text-zinc-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            />
          </label>

          <div className="relative">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={statusMenuOpen}
              aria-controls={listboxId}
              onClick={() => setStatusMenuOpen((v) => !v)}
              className="flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-700 hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              {STATUS_FILTER_OPTIONS.find((o) => o.value === statusFilter)?.label}
              <ChevronDown className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
            </button>
            {statusMenuOpen ? (
              <ul
                id={listboxId}
                role="listbox"
                aria-label="Filter by status"
                className="absolute right-0 top-[42px] z-20 w-44 rounded-lg border border-zinc-200 bg-white py-1 shadow-md"
              >
                {STATUS_FILTER_OPTIONS.map((opt) => (
                  <li key={opt.value}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={statusFilter === opt.value}
                      onClick={() => {
                        setStatusFilter(opt.value);
                        setStatusMenuOpen(false);
                      }}
                      className="block w-full px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50 focus-visible:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-700"
                    >
                      {opt.label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-zinc-500">No line items match this search.</p>
      ) : (
        <>
          {/* Real table — sm (≥640px) and up. table-fixed + colgroup % keeps every column inside
              the card with no horizontal scrollbar at any desktop width. */}
          <div className="hidden sm:block">
            <table className="w-full table-fixed border-collapse text-sm">
              <colgroup>
                {COLUMNS.map((c) => (
                  <col key={c.key} style={{ width: c.width }} />
                ))}
              </colgroup>
              <thead>
                <tr className="border-b border-zinc-200">
                  {COLUMNS.map((col) => {
                    const active = sortKey === col.key;
                    return (
                      <th
                        key={col.key}
                        scope="col"
                        aria-sort={active ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                        className={`py-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-500 ${col.align === "right" ? "text-right" : "text-left"}`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleSort(col.key)}
                          className={`-my-2 inline-flex items-center gap-1 rounded px-1 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${col.align === "right" ? "flex-row-reverse" : ""}`}
                        >
                          {col.label}
                          <SortIcon dir={active ? sortDir : null} />
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const team = teamOf(row);
                  const service = serviceOf(row);
                  const region = regionOf(row);
                  return (
                    <tr key={row.key} className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50">
                      <td className="py-2.5 pr-2">
                        <span className="block w-full truncate text-zinc-900">{team.short}</span>
                      </td>
                      <td className="py-2.5 pr-2">
                        <span className="block w-full truncate text-zinc-700">{service.short}</span>
                      </td>
                      <td className="py-2.5 pr-2">
                        <span className="block w-full truncate text-zinc-700">{region.short}</span>
                      </td>
                      <td className="py-2.5 text-right">
                        <span className="whitespace-nowrap font-medium tabular-nums text-zinc-900">{formatUSD(row.amount)}</span>
                      </td>
                      <td className="py-2.5 text-right">
                        <span className={`inline-flex items-center gap-0.5 whitespace-nowrap tabular-nums ${row.deltaPct < 0 ? "text-emerald-700" : "text-zinc-600"}`}>
                          {row.deltaPct < 0 ? <ArrowDown className="h-3 w-3" aria-hidden="true" /> : <ArrowUp className="h-3 w-3" aria-hidden="true" />}
                          {formatPct(Math.abs(row.deltaPct))}
                        </span>
                      </td>
                      <td className="py-2.5">
                        <StatusBadge status={row.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Compact row-cards — below sm. Stacking avoids the table ever needing a horizontal
              scroller on a phone-width screen (this page keeps zero overflow-x-auto containers). */}
          <ul className="space-y-2 sm:hidden">
            {rows.map((row) => {
              const team = teamOf(row);
              const service = serviceOf(row);
              const region = regionOf(row);
              return (
                <li key={row.key} className="rounded-lg border border-zinc-200 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="min-w-0 truncate text-sm font-medium text-zinc-900">
                      {team.short} · {service.short}
                    </span>
                    <span className="flex-shrink-0 whitespace-nowrap text-sm font-semibold tabular-nums text-zinc-900">
                      {formatUSD(row.amount)}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="flex-shrink-0 text-xs text-zinc-600">{region.short}</span>
                    <div className="flex flex-shrink-0 items-center gap-2">
                      <span className={`inline-flex flex-shrink-0 items-center gap-0.5 text-xs tabular-nums ${row.deltaPct < 0 ? "text-emerald-700" : "text-zinc-600"}`}>
                        {row.deltaPct < 0 ? <ArrowDown className="h-3 w-3" aria-hidden="true" /> : <ArrowUp className="h-3 w-3" aria-hidden="true" />}
                        {formatPct(Math.abs(row.deltaPct))}
                      </span>
                      <StatusBadge status={row.status} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

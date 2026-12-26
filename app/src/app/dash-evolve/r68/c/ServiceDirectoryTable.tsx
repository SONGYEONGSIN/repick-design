"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { Service, ServiceStatus } from "./data";
import { SERVICE_ORDER, fmtMs, fmtPct3 } from "./data";
import { Card, CardTitle, FOCUS, InspectableSparkline, SegmentedControl, StatusBadge } from "./ui";

type SortKey = "name" | "uptime" | "latency";
type SortDir = "asc" | "desc";
type StatusFilter = ServiceStatus | "all";

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "healthy", label: "Healthy" },
  { value: "degraded", label: "Degraded" },
  { value: "critical", label: "Critical" },
];

const TREND_LABEL = ["13d ago", "12d ago", "11d ago", "10d ago", "9d ago", "8d ago", "7d ago", "6d ago", "5d ago", "4d ago", "3d ago", "2d ago", "Yesterday", "Today"];

function avgLast(arr: number[], n: number): number {
  const slice = arr.slice(-n);
  return slice.length === 0 ? 0 : Math.round(slice.reduce((sum, v) => sum + v, 0) / slice.length);
}

function sortValue(s: Service, key: SortKey): string | number {
  if (key === "name") return s.name.toLowerCase();
  if (key === "uptime") return s.uptimeDaily[s.uptimeDaily.length - 1];
  return avgLast(s.latencyDaily, 7);
}

/**
 * Sortable + filterable service directory. Its sort/filter state is entirely local to this
 * component, and deliberately takes no `pinnedServiceId` prop at all — pinning a service in the
 * SLO grid above never reorders, filters or highlights a row here, and sorting or filtering this
 * table never touches the pinned incidents panel. The Trend column's hover/focus inspector (axis
 * B) is local to each individual row (see `InspectableSparkline`), so it is fully ephemeral on top
 * of that independence.
 */
export function ServiceDirectoryTable({ services }: { services: Service[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("uptime");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "name" ? "asc" : "asc");
    }
  }

  function ariaSortFor(key: SortKey): "ascending" | "descending" | "none" {
    if (sortKey !== key) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  }

  function sortIcon(key: SortKey) {
    if (sortKey !== key) return <ArrowUpDown className="h-3 w-3 shrink-0 text-zinc-400" aria-hidden="true" />;
    return sortDir === "asc" ? <ArrowUp className="h-3 w-3 shrink-0 text-teal-300" aria-hidden="true" /> : <ArrowDown className="h-3 w-3 shrink-0 text-teal-300" aria-hidden="true" />;
  }

  const ordered = SERVICE_ORDER.map((id) => services.find((s) => s.id === id)).filter((s): s is Service => Boolean(s));
  const filtered = ordered.filter((s) => statusFilter === "all" || s.status === statusFilter);
  const sorted = [...filtered].sort((a, b) => {
    const av = sortValue(a, sortKey);
    const bv = sortValue(b, sortKey);
    const diff = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv));
    return sortDir === "asc" ? diff : -diff;
  });

  return (
    <Card>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <CardTitle>Service directory</CardTitle>
          <p className="mt-0.5 text-xs font-normal text-zinc-400">
            Showing {sorted.length} of {ordered.length} services
          </p>
        </div>
        <SegmentedControl label="Filter services by status" options={STATUS_OPTIONS} value={statusFilter} onChange={setStatusFilter} />
      </div>

      {/* Mobile-only local scroll: below `sm` this table's six fixed-percentage columns become too
          narrow (in px) for their content — the Status badge, the 7-day uptime and P99 figures,
          and the 108px-wide trend sparkline — and overflow into neighboring cells. Giving the
          `<table>` itself (never a `<td>`/`<th>`, which has zero effect under `table-fixed`) a
          `min-w` keeps every column's real pixel width stable at mobile, while `sm:min-w-0` plus
          `sm:overflow-visible` make this a no-op at `sm` and above, where the table is already
          wide enough that the original percentages never overlap and desktop keeps its no-scroll
          behavior exactly as before. */}
      <div className="mt-4 min-w-0 overflow-x-auto sm:overflow-visible">
        <table className="w-full min-w-[900px] table-fixed border-collapse text-left sm:min-w-0">
          <caption className="sr-only">Service directory with owner, status, 7-day uptime, average P99 latency and a 14-day uptime trend for each service.</caption>
          <colgroup>
            <col style={{ width: "24%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "12%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "16%" }} />
          </colgroup>
          <thead>
            <tr className="border-b border-white/10">
              <th scope="col" aria-sort={ariaSortFor("name")} className="px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                <button type="button" onClick={() => toggleSort("name")} className={`-m-1.5 flex items-center gap-1 p-1.5 ${FOCUS}`}>
                  Service {sortIcon("name")}
                </button>
              </th>
              <th scope="col" className="px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                Owner
              </th>
              <th scope="col" className="px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                Status
              </th>
              <th scope="col" aria-sort={ariaSortFor("uptime")} className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                <button type="button" onClick={() => toggleSort("uptime")} className={`-m-1.5 ml-auto flex items-center gap-1 p-1.5 ${FOCUS}`}>
                  Uptime {sortIcon("uptime")}
                </button>
              </th>
              <th scope="col" aria-sort={ariaSortFor("latency")} className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                <button type="button" onClick={() => toggleSort("latency")} className={`-m-1.5 ml-auto flex items-center gap-1 p-1.5 ${FOCUS}`}>
                  P99 (7d) {sortIcon("latency")}
                </button>
              </th>
              <th scope="col" className="px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                Trend (14d)
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {sorted.map((service) => {
              const Icon = service.icon;
              const current = service.uptimeDaily[service.uptimeDaily.length - 1];
              const latency7d = avgLast(service.latencyDaily, 7);
              return (
                <tr key={service.id} className="hover:bg-white/[0.03]">
                  <td className="px-3 py-2.5 align-middle">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-zinc-400">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-zinc-50">{service.name}</span>
                        <span className="block truncate text-xs font-normal tabular-nums text-zinc-400">Target {fmtPct3(service.target)}</span>
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 align-middle">
                    <div className="flex min-w-0 items-center gap-2">
                      <Image
                        src={`https://images.unsplash.com/photo-${service.photoId}?q=80&w=64&auto=format&fit=crop`}
                        alt={`Portrait of ${service.owner}`}
                        width={28}
                        height={28}
                        className="h-7 w-7 shrink-0 rounded-full object-cover"
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-normal text-zinc-200">{service.owner}</span>
                        <span className="block truncate text-xs font-normal text-zinc-400">{service.role}</span>
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 align-middle">
                    <StatusBadge status={service.status} />
                  </td>
                  <td className="px-3 py-2.5 align-middle text-right text-sm font-medium tabular-nums text-zinc-50">{fmtPct3(current)}</td>
                  <td className="px-3 py-2.5 align-middle text-right text-sm font-medium tabular-nums text-zinc-50">{fmtMs(latency7d)}</td>
                  <td className="px-3 py-2.5 align-middle">
                    <InspectableSparkline values={service.uptimeDaily.slice(-14)} labels={TREND_LABEL} ariaLabel={`14-day uptime trend for ${service.name}, currently ${fmtPct3(current)}`} formatValue={fmtPct3} />
                  </td>
                </tr>
              );
            })}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-sm font-normal text-zinc-400">
                  No services match the current filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

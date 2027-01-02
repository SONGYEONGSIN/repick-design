"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { DISPUTE_TYPE_META, SEVERITY_META, FOCUS_RING } from "./ui";
import { DISPUTE_TYPE_ORDER, type DisputeType, type Severity, type Ticket } from "../lib/data";

type SortKey = "open" | "breached" | "avgHours";
type SortDir = "asc" | "desc";

const AVG_RESOLUTION_HOURS: Record<DisputeType, number> = {
  damaged: 14,
  authenticity: 22,
  "late-shipment": 9,
  "payment-hold": 11,
};

const SEVERITY_ORDER: Severity[] = ["critical", "high", "medium", "low"];

export function QueueRail({
  tickets,
  severityFilter,
  onToggleSeverity,
}: {
  tickets: Ticket[];
  severityFilter: Severity[];
  onToggleSeverity: (severity: Severity) => void;
}) {
  // Independent third axis: this table's own sort state and its own
  // "pinned" row, completely unrelated to the feed's selection or the
  // inspector's resolved ticket. Nothing here reads or writes selectedId.
  const [sortKey, setSortKey] = useState<SortKey>("open");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [pinnedType, setPinnedType] = useState<DisputeType | null>(null);

  const rows = useMemo(() => {
    const byType = DISPUTE_TYPE_ORDER.map((type) => {
      const openTickets = tickets.filter((t) => t.type === type && t.status !== "resolved");
      const breached = openTickets.filter((t) => t.slaState === "breached").length;
      return { type, open: openTickets.length, breached, avgHours: AVG_RESOLUTION_HOURS[type] };
    });
    const sorted = [...byType].sort((a, b) => {
      const diff = a[sortKey] - b[sortKey];
      return sortDir === "asc" ? diff : -diff;
    });
    return sorted;
  }, [tickets, sortKey, sortDir]);

  const totalOpen = rows.reduce((sum, r) => sum + r.open, 0);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  function sortIcon(key: SortKey) {
    if (sortKey !== key) return <ArrowUpDown className="h-3 w-3 text-zinc-400" aria-hidden="true" />;
    return sortDir === "asc" ? <ArrowUp className="h-3 w-3 text-orange-400" aria-hidden="true" /> : <ArrowDown className="h-3 w-3 text-orange-400" aria-hidden="true" />;
  }

  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-xl border border-white/10 bg-zinc-900/60 p-4">
        <h2 className="text-sm font-semibold text-zinc-50">Severity</h2>
        <p className="mt-0.5 text-xs font-normal text-zinc-400">Filter the case feed. Select none to show all.</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {SEVERITY_ORDER.map((sev) => {
            const meta = SEVERITY_META[sev];
            const active = severityFilter.includes(sev);
            const Icon = meta.icon;
            return (
              <button
                key={sev}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleSeverity(sev)}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
                  active ? "border-orange-500 bg-orange-500/15 text-orange-300" : "border-white/10 text-zinc-400 hover:border-white/25 hover:text-zinc-100"
                }`}
              >
                <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
                {meta.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="min-w-0 rounded-xl border border-white/10 bg-zinc-900/60 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold text-zinc-50">Queue breakdown</h2>
          <p className="whitespace-nowrap text-xs font-normal text-zinc-400">{totalOpen} open total</p>
        </div>
        <p className="mt-0.5 text-xs font-normal text-zinc-400">Click a row to pin it below the table. Click a header to sort.</p>

        <div className="mt-3 min-w-0 overflow-x-auto">
          <table className="w-full table-fixed border-collapse text-left">
            <colgroup>
              <col className="w-[28%]" />
              <col className="w-[20%]" />
              <col className="w-[26%]" />
              <col className="w-[26%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-white/10">
                <th scope="col" className="py-1.5 pr-2 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                  Type
                </th>
                <th scope="col" aria-sort={sortKey === "open" ? (sortDir === "asc" ? "ascending" : "descending") : "none"} className="py-1.5 pr-2">
                  <button type="button" onClick={() => toggleSort("open")} className={`flex min-h-6 flex-wrap items-center gap-x-1 gap-y-0 text-[11px] font-medium uppercase text-zinc-400 hover:text-zinc-200 ${FOCUS_RING}`}>
                    Open {sortIcon("open")}
                  </button>
                </th>
                <th scope="col" aria-sort={sortKey === "breached" ? (sortDir === "asc" ? "ascending" : "descending") : "none"} className="py-1.5 pr-2">
                  <button type="button" onClick={() => toggleSort("breached")} className={`flex min-h-6 flex-wrap items-center gap-x-1 gap-y-0 text-[11px] font-medium uppercase text-zinc-400 hover:text-zinc-200 ${FOCUS_RING}`}>
                    Breach {sortIcon("breached")}
                  </button>
                </th>
                <th scope="col" aria-sort={sortKey === "avgHours" ? (sortDir === "asc" ? "ascending" : "descending") : "none"} className="py-1.5">
                  <button type="button" onClick={() => toggleSort("avgHours")} className={`flex min-h-6 flex-wrap items-center gap-x-1 gap-y-0 text-[11px] font-medium uppercase text-zinc-400 hover:text-zinc-200 ${FOCUS_RING}`}>
                    Avg hrs{" "}
                    {sortIcon("avgHours")}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const meta = DISPUTE_TYPE_META[row.type];
                const Icon = meta.icon;
                const pinned = pinnedType === row.type;
                return (
                  <tr key={row.type} className={pinned ? "bg-orange-500/10" : ""}>
                    <th scope="row" className="py-0 pr-2 text-left font-normal">
                      <button
                        type="button"
                        onClick={() => setPinnedType((cur) => (cur === row.type ? null : row.type))}
                        aria-pressed={pinned}
                        className={`flex w-full items-center gap-1.5 whitespace-nowrap py-1.5 text-left text-xs font-medium text-zinc-200 ${FOCUS_RING}`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
                        <span className="truncate">{meta.label}</span>
                      </button>
                    </th>
                    <td className="whitespace-nowrap py-1.5 pr-2 text-xs font-medium tabular-nums text-zinc-200">{row.open}</td>
                    <td className={`whitespace-nowrap py-1.5 pr-2 text-xs font-medium tabular-nums ${row.breached > 0 ? "text-red-400" : "text-zinc-400"}`}>{row.breached}</td>
                    <td className="whitespace-nowrap py-1.5 text-xs font-medium tabular-nums text-zinc-400">{row.avgHours}h</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {pinnedType && (
          <div className="mt-3 rounded-lg border border-orange-500/30 bg-orange-500/10 px-3 py-2.5">
            <p className="text-xs font-semibold text-orange-300">{DISPUTE_TYPE_META[pinnedType].label} pinned</p>
            <p className="mt-0.5 text-xs font-normal text-zinc-300">
              Average resolution runs {AVG_RESOLUTION_HOURS[pinnedType]}h for this dispute type across the last quarter.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

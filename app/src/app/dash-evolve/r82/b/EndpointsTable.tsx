"use client";

import { useMemo, useState } from "react";
import { Card, CardHeader, SegmentedControl, SortIcon, StatusBadge, Avatar } from "./ui";
import { FOCUS_RING_INSET } from "./focus";
import { formatPercent } from "./format";
import type { EndpointRow, EndpointStatus } from "./types";

type SortKey = "name" | "status" | "successRate" | "lastDelivery";
type FilterValue = "all" | EndpointStatus;

const FILTER_OPTIONS: Array<{ value: FilterValue; label: string }> = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "paused", label: "Paused" },
  { value: "failing", label: "Failing" },
  { value: "draft", label: "Draft" },
];

const COLUMNS: Array<{ key: SortKey | "url" | "events" | "owner"; label: string; sortable: boolean; width: string }> = [
  { key: "name", label: "Endpoint", sortable: true, width: "32%" },
  { key: "events", label: "Events", sortable: false, width: "11%" },
  { key: "status", label: "Status", sortable: true, width: "13%" },
  { key: "successRate", label: "Success rate", sortable: true, width: "14%" },
  { key: "lastDelivery", label: "Last delivery", sortable: true, width: "14%" },
  { key: "owner", label: "Owner", sortable: false, width: "16%" },
];

export function EndpointsTable({ rows }: { rows: EndpointRow[] }) {
  const [filter, setFilter] = useState<FilterValue>("all");
  const [sortKey, setSortKey] = useState<SortKey>("lastDelivery");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const filtered = useMemo(() => (filter === "all" ? rows : rows.filter((r) => r.status === filter)), [rows, filter]);

  const sorted = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") cmp = a.name.localeCompare(b.name);
      else if (sortKey === "status") cmp = a.status.localeCompare(b.status);
      else if (sortKey === "successRate") cmp = a.successRate - b.successRate;
      else cmp = a.lastDeliverySort - b.lastDeliverySort;
      return sortDir === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [filtered, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  return (
    <Card className="col-span-12">
      <CardHeader
        title="Recent endpoints"
        description={`${sorted.length} of ${rows.length} endpoint${rows.length === 1 ? "" : "s"}`}
        action={<SegmentedControl label="Filter by status" value={filter} onChange={setFilter} options={FILTER_OPTIONS} />}
      />
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[720px] table-fixed border-collapse">
          <caption className="sr-only">Recent webhook endpoints, sortable by endpoint, status, success rate and last delivery</caption>
          <colgroup>
            {COLUMNS.map((c) => (
              <col key={c.key} style={{ width: c.width }} />
            ))}
          </colgroup>
          <thead>
            <tr className="border-b border-white/10">
              {COLUMNS.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={col.sortable && sortKey === col.key ? (sortDir === "asc" ? "ascending" : "descending") : col.sortable ? "none" : undefined}
                  className={`px-3 py-2.5 text-left text-[11px] font-medium uppercase tracking-wider text-zinc-400 ${
                    col.key === "successRate" ? "text-right" : ""
                  }`}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(col.key as SortKey)}
                      className={`${FOCUS_RING_INSET} inline-flex items-center gap-1 rounded font-medium uppercase tracking-wider text-zinc-400 hover:text-zinc-200 ${
                        col.key === "successRate" ? "flex-row-reverse" : ""
                      }`}
                    >
                      {col.label}
                      <SortIcon direction={sortKey === col.key ? sortDir : null} />
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={COLUMNS.length} className="px-3 py-10 text-center text-[13px] text-zinc-400">
                  No endpoints match this filter.
                </td>
              </tr>
            ) : (
              sorted.map((row) => (
                <tr key={row.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
                  <td className="px-3 py-3 align-top">
                    <p className="truncate text-[13px] font-medium text-zinc-100">{row.name}</p>
                    <p className="truncate text-[11.5px] text-zinc-400">{row.url.replace(/^https:\/\//, "")}</p>
                  </td>
                  <td className="px-3 py-3 align-top">
                    <span className="inline-flex items-center rounded-full bg-white/5 px-2 py-0.5 text-[11px] tabular-nums text-zinc-300">
                      {row.eventCount} events
                    </span>
                  </td>
                  <td className="px-3 py-3 align-top">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right align-top tabular-nums text-[13px] text-zinc-100">
                    {formatPercent(row.successRate)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 align-top text-[13px] text-zinc-300">{row.lastDelivery}</td>
                  <td className="px-3 py-3 align-top">
                    <div className="flex min-w-0 items-center gap-2">
                      <Avatar initials={row.owner.initials} name={row.owner.name} />
                      <span className="truncate text-[12.5px] text-zinc-300">{row.owner.name}</span>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useMemo, useState } from "react";
import { formatAgo, type LogEntry, type LogType } from "../lib/data";
import { FOCUS_RING, SegmentedControl } from "./ui";

type TypeFilter = "all" | LogType;

const TYPE_FILTERS: { id: TypeFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "system", label: "System" },
  { id: "reviewer", label: "Reviewer" },
  { id: "seller", label: "Seller" },
];

const TYPE_TAG: Record<LogType, string> = {
  system: "System",
  reviewer: "Reviewer",
  seller: "Seller",
};

/**
 * Sortable, filterable audit log for the currently selected application.
 * Scoped entirely to the `entries` prop the detail panel hands it — its own
 * sort direction and type filter are local state that resets naturally on
 * remount when the parent switches `key` per application (see DetailPanel).
 */
export function AuditLogTable({ entries, appId }: { entries: LogEntry[]; appId: string }) {
  const [asc, setAsc] = useState(false);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");

  const filtered = useMemo(() => (typeFilter === "all" ? entries : entries.filter((e) => e.type === typeFilter)), [entries, typeFilter]);

  const sorted = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => (asc ? a.hoursAgo - b.hoursAgo : b.hoursAgo - a.hoursAgo));
    return copy;
  }, [filtered, asc]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-zinc-900">Audit log</h3>
        <SegmentedControl ariaLabel="Filter audit log by actor type" value={typeFilter} onChange={setTypeFilter} options={TYPE_FILTERS} />
      </div>

      <div className="mt-3 w-full">
        <table className="w-full table-fixed border-collapse text-sm">
          <caption className="sr-only">Audit log for application {appId}</caption>
          <colgroup>
            <col className="w-[18%]" />
            <col className="w-[22%]" />
            <col className="w-[40%]" />
            <col className="w-[20%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-zinc-200">
              <th scope="col" aria-sort={asc ? "ascending" : "descending"} className="py-2 text-left align-middle">
                <button
                  type="button"
                  onClick={() => setAsc((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded px-1 text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-500 hover:text-zinc-900 ${FOCUS_RING}`}
                >
                  When
                  {asc ? <ArrowUp className="h-2.5 w-2.5" aria-hidden="true" /> : <ArrowDown className="h-2.5 w-2.5" aria-hidden="true" />}
                </button>
              </th>
              <th scope="col" className="py-2 text-left text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-500">
                Actor
              </th>
              <th scope="col" className="py-2 text-left text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-500">
                Event
              </th>
              <th scope="col" className="py-2 text-left text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-500">
                Type
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {sorted.map((e) => (
              <tr key={e.id} className="hover:bg-zinc-50">
                <td className="break-words py-2.5 pr-2 align-middle text-[13px] font-normal tabular-nums text-zinc-500">{formatAgo(e.hoursAgo)}</td>
                <td className="break-words py-2.5 pr-2 align-middle text-[13px] font-normal text-zinc-700">{e.actor}</td>
                <td className="break-words py-2.5 pr-2 align-middle text-[13px] font-normal text-zinc-900">{e.action}</td>
                <td className="break-words py-2.5 align-middle text-[13px] font-normal text-zinc-500">{TYPE_TAG[e.type]}</td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={4} className="py-6 text-center text-[13px] font-normal text-zinc-500">
                  No log entries match this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

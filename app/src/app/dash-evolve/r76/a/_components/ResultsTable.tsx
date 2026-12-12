"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { LogEvent } from "../data";
import { LevelBadge, ServiceBadge } from "./ui";

type SortField = "time" | "status" | "latencyMs";
type SortDir = "asc" | "desc";

export function ResultsTable({ events }: { events: LogEvent[] }) {
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  function toggleSort(field: SortField) {
    if (sortField !== field) {
      setSortField(field);
      setSortDir("asc");
    } else {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    }
  }

  const sorted = useMemo(() => {
    if (!sortField) return events;
    const copy = [...events];
    copy.sort((a, b) => {
      const av = a[sortField];
      const bv = b[sortField];
      const cmp = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv));
      return sortDir === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [events, sortField, sortDir]);

  function sortIcon(field: SortField) {
    if (sortField !== field) return <ArrowUpDown className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />;
    return sortDir === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
    );
  }

  function ariaSortFor(field: SortField): "ascending" | "descending" | "none" {
    if (sortField !== field) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  }

  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200">
      <table className="w-full table-fixed border-collapse text-sm">
        <caption className="sr-only">
          Log search results, {events.length} matching {events.length === 1 ? "event" : "events"}.
          Columns can be sorted by selecting a column header button.
        </caption>
        <colgroup>
          {/* Timestamp/Level/Status are always visible, so they carry two widths: a generous
              mobile share (only 4 columns compete for space below `sm`) and a smaller desktop
              share once Source/Latency/Region join in. Service/Latency/Region only ever need
              their one desktop-era width, since they render nowhere narrower than their
              breakpoint. Message is left auto so it always absorbs whatever is left over. */}
          <col className="w-[25%] sm:w-[10.5%]" />
          <col className="w-[27%] sm:w-[9.5%]" />
          <col style={{ width: "13%" }} className="hidden sm:table-column" />
          <col className="w-[16%] sm:w-[8%]" />
          <col style={{ width: "8.5%" }} className="hidden md:table-column" />
          <col style={{ width: "9.5%" }} className="hidden lg:table-column" />
          <col />
        </colgroup>
        <thead>
          <tr className="border-b border-zinc-200 bg-zinc-50">
            <th scope="col" aria-sort={ariaSortFor("time")} className="px-2 py-2.5 text-left sm:px-4">
              <button
                type="button"
                onClick={() => toggleSort("time")}
                className="inline-flex items-center gap-1 rounded text-xs font-medium text-zinc-600 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
              >
                Timestamp {sortIcon("time")}
              </button>
            </th>
            <th scope="col" className="px-2 py-2.5 text-left text-xs font-medium text-zinc-600 sm:px-4">
              Level
            </th>
            <th
              scope="col"
              className="hidden px-4 py-2.5 text-left text-xs font-medium text-zinc-600 sm:table-cell"
            >
              Source
            </th>
            <th scope="col" aria-sort={ariaSortFor("status")} className="px-2 py-2.5 text-right sm:px-4">
              <button
                type="button"
                onClick={() => toggleSort("status")}
                className="inline-flex items-center gap-1 rounded text-xs font-medium text-zinc-600 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
              >
                {sortIcon("status")} Status
              </button>
            </th>
            <th
              scope="col"
              aria-sort={ariaSortFor("latencyMs")}
              className="hidden px-4 py-2.5 text-right md:table-cell"
            >
              <button
                type="button"
                onClick={() => toggleSort("latencyMs")}
                className="inline-flex items-center gap-1 rounded text-xs font-medium text-zinc-600 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
              >
                {sortIcon("latencyMs")} Latency
              </button>
            </th>
            <th
              scope="col"
              className="hidden px-4 py-2.5 text-left text-xs font-medium text-zinc-600 lg:table-cell"
            >
              Region
            </th>
            <th scope="col" className="px-2 py-2.5 text-left text-xs font-medium text-zinc-600 sm:px-4">
              Message
            </th>
          </tr>
        </thead>
        <tbody>
          {sorted.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-4 py-10 text-center text-sm font-normal text-zinc-500">
                No events match these filters. Try removing a filter pill above.
              </td>
            </tr>
          ) : (
            sorted.map((e) => (
              <tr key={e.id} className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50">
                <td className="whitespace-nowrap px-2 py-2.5 font-normal tabular-nums text-zinc-700 sm:px-4">
                  {e.time}
                </td>
                <td className="px-2 py-2.5 sm:px-4">
                  <LevelBadge level={e.level} />
                </td>
                <td className="hidden px-4 py-2.5 sm:table-cell">
                  <ServiceBadge initials={e.serviceInitials} name={e.service} />
                </td>
                <td className="whitespace-nowrap px-2 py-2.5 text-right font-normal tabular-nums text-zinc-700 sm:px-4">
                  {e.status}
                </td>
                <td className="hidden whitespace-nowrap px-4 py-2.5 text-right font-normal tabular-nums text-zinc-700 md:table-cell">
                  {e.latencyMs} ms
                </td>
                <td className="hidden truncate px-4 py-2.5 font-normal text-zinc-700 lg:table-cell">
                  {e.region}
                </td>
                <td className="truncate px-2 py-2.5 font-normal text-zinc-700 sm:px-4">{e.message}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

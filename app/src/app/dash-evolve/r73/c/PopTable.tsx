"use client";

import { useMemo, useState } from "react";
import { ArrowUp, ArrowDown } from "lucide-react";
import { POPS, STATUS_LABEL, STATUS_STYLE } from "./data";
import { FOCUS_RING } from "./ui";

type SortDir = "asc" | "desc";

export default function PopTable() {
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const rows = useMemo(() => [...POPS].sort((a, b) => (sortDir === "desc" ? b.capacityPct - a.capacityPct : a.capacityPct - b.capacityPct)), [sortDir]);

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
      <div className="px-5 pt-5">
        <h2 className="text-[15px] font-semibold text-zinc-900">Edge PoP inventory</h2>
        <p className="mt-0.5 text-[13px] text-zinc-500">Raw per-facility appendix behind the regional rollups above.</p>
      </div>
      <div className="mt-3 px-2 pb-2 sm:px-3">
        <table className="w-full table-fixed border-collapse text-sm">
          <caption className="sr-only">Edge point-of-presence facilities, their status, latency, and capacity utilization</caption>
          <colgroup>
            {/* Tier's <col> is display:none in lockstep with its <th>/<td> below, not just
                visually hidden — a hidden table-cell whose <col> stays laid out would leave a
                dead gap instead of letting the remaining columns reclaim that width. */}
            <col className="w-[26%] sm:w-[34%]" />
            <col className="hidden sm:table-column sm:w-[16%]" />
            <col className="w-[30%] sm:w-[16%]" />
            <col className="w-[20%] sm:w-[16%]" />
            <col className="w-[24%] sm:w-[18%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-zinc-200 text-left text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              <th scope="col" className="px-3 py-2.5 font-medium">
                Facility
              </th>
              <th scope="col" className="hidden px-3 py-2.5 font-medium sm:table-cell">
                Tier
              </th>
              <th scope="col" className="px-3 py-2.5 font-medium">
                Status
              </th>
              <th scope="col" className="px-3 py-2.5 text-right font-medium">
                Latency
              </th>
              <th scope="col" aria-sort={sortDir === "desc" ? "descending" : "ascending"} className="px-3 py-2.5 text-right font-medium">
                <button
                  type="button"
                  onClick={() => setSortDir((d) => (d === "desc" ? "asc" : "desc"))}
                  className={`ml-auto flex items-center gap-1 rounded px-1 py-0.5 ${FOCUS_RING}`}
                >
                  Capacity
                  {sortDir === "desc" ? (
                    <ArrowDown className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <ArrowUp className="h-3 w-3" aria-hidden="true" />
                  )}
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {rows.map((p) => {
              const style = STATUS_STYLE[p.status];
              return (
                <tr key={p.id} className="hover:bg-zinc-50">
                  <td className="px-3 py-2.5">
                    <span className="block truncate text-zinc-900">{p.facility}</span>
                  </td>
                  <td className="hidden px-3 py-2.5 text-zinc-600 sm:table-cell">{p.tier}</td>
                  <td className="px-3 py-2.5">
                    <span className={`inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 text-xs font-medium ${style.badge}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
                      {STATUS_LABEL[p.status]}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums text-zinc-700">{p.latencyMs}ms</td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums text-zinc-700">{p.capacityPct}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

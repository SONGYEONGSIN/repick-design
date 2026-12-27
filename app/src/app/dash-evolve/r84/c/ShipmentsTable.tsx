"use client";

import { useMemo, useState } from "react";
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import type { Shipment, Vendor } from "./data";
import { numberFormat } from "./data";
import { ShipmentStatusBadge } from "./ui";

type SortKey = "receivedDate" | "units" | "grade";
type SortDirection = "asc" | "desc";

const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "receivedDate", label: "Received" },
  { key: "units", label: "Units" },
  { key: "grade", label: "Grade" },
];

/** Recent shipments for the selected vendor. Sort state here is local to this table only. */
export function ShipmentsTable({ vendor }: { vendor: Vendor }) {
  const [sortKey, setSortKey] = useState<SortKey>("receivedDate");
  const [direction, setDirection] = useState<SortDirection>("desc");

  const rows = useMemo(() => {
    const copy = [...vendor.shipments];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "units") cmp = a.units - b.units;
      else if (sortKey === "grade") cmp = a.grade.localeCompare(b.grade);
      else cmp = vendor.shipments.indexOf(b) - vendor.shipments.indexOf(a); // array is authored newest-first; ascending = oldest first
      return direction === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [vendor, sortKey, direction]);

  const totalUnits = vendor.shipments.reduce((sum, s) => sum + s.units, 0);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setDirection("desc");
    }
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[32rem] table-fixed text-sm">
        <colgroup>
          <col className="w-[30%]" />
          <col className="w-[22%]" />
          <col className="w-[16%]" />
          <col className="w-[16%]" />
          <col className="w-[16%]" />
        </colgroup>
        <thead>
          <tr className="border-b border-white/10 text-left text-xs text-zinc-400">
            <th scope="col" className="py-2 pr-2 font-medium">Lot</th>
            {COLUMNS.map((column) => {
              const sorted = column.key === sortKey;
              const ariaSort = sorted ? (direction === "asc" ? "ascending" : "descending") : "none";
              return (
                <th key={column.key} scope="col" aria-sort={ariaSort} className="py-2 pr-2 font-medium">
                  <button
                    type="button"
                    onClick={() => toggleSort(column.key)}
                    className="flex items-center gap-1 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                  >
                    {column.label}
                    {sorted ? (
                      direction === "asc" ? (
                        <ArrowUp className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <ArrowDown className="h-3 w-3" aria-hidden="true" />
                      )
                    ) : (
                      <ArrowUpDown className="h-3 w-3 text-zinc-400" aria-hidden="true" />
                    )}
                  </button>
                </th>
              );
            })}
            <th scope="col" className="py-2 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((shipment: Shipment) => (
            <tr key={shipment.id} className="border-b border-white/5 last:border-0 hover:bg-white/5">
              <td className="py-2.5 pr-2 font-medium text-zinc-100 whitespace-nowrap">{shipment.lotCode}</td>
              <td className="py-2.5 pr-2 text-zinc-300 whitespace-nowrap">{shipment.receivedDate}</td>
              <td className="py-2.5 pr-2 text-zinc-300 whitespace-nowrap">{numberFormat.format(shipment.units)}</td>
              <td className="py-2.5 pr-2 text-zinc-300 whitespace-nowrap">{shipment.grade}</td>
              <td className="py-2.5 whitespace-nowrap">
                <ShipmentStatusBadge status={shipment.status} />
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={2} className="pt-2 text-xs text-zinc-400">Last {rows.length} shipments</td>
            <td className="pt-2 text-xs font-medium text-zinc-200 whitespace-nowrap">{numberFormat.format(totalUnits)} units</td>
            <td colSpan={2} />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

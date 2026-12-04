"use client";

import { useState } from "react";
import Image from "next/image";
import { MapPin } from "lucide-react";
import type { Sku } from "./data";
import { onHand, units, warehouseOf } from "./data";
import { FOCUS_RING_INSET } from "./focus";
import { ProgressBar } from "./ui";

type SortKey = "onHand" | "warehouse";

/**
 * Hover axis #2, fully independent of the pin AND of the chart's hover axis.
 *
 * `hoveredWarehouseId` is its own local `useState`, separate from `TrendChart`'s `hoveredIndex`
 * and from the parent's `pinnedSkuId`. It drives one shared inspector panel rendered once below
 * the table (never a tooltip floating per-row inside the table itself, which would inflate the
 * table's own scrollWidth even while invisible). Nothing in this file ever calls `onPin`.
 */
export default function LocationTable({ sku }: { sku: Sku }) {
  const [sortKey, setSortKey] = useState<SortKey>("onHand");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [hoveredWarehouseId, setHoveredWarehouseId] = useState<string | null>(null);

  const total = onHand(sku);
  const rows = sku.locations
    .map((l) => ({ ...l, warehouse: warehouseOf(l.warehouseId), pct: total > 0 ? (l.onHand / total) * 100 : 0 }))
    .sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortKey === "warehouse") return a.warehouse.name.localeCompare(b.warehouse.name) * dir;
      return (a.onHand - b.onHand) * dir;
    });

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  const inspected = hoveredWarehouseId ? rows.find((r) => r.warehouseId === hoveredWarehouseId) ?? null : null;

  return (
    <div className="min-w-0">
      {/* `relative` here gives the sr-only <caption> below a containing block inside this
         clipping scroller — without it the caption's absolute position escapes to an ancestor
         outside the clip and silently pollutes document.scrollWidth at mobile widths. */}
      <div className="relative min-w-0 overflow-x-auto rounded-lg border border-white/10">
        <table className="w-full min-w-[420px] table-fixed border-collapse text-sm">
          <caption className="sr-only font-normal">Location breakdown for {sku.name}, {rows.length} warehouses</caption>
          <colgroup>
            <col className="w-[60%] sm:w-[40%]" />
            <col className="w-[40%] sm:w-[20%]" />
            <col className="hidden sm:table-column sm:w-[40%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-white/10 bg-white/5">
              <th
                scope="col"
                aria-sort={sortKey === "warehouse" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wide text-zinc-400"
              >
                <button type="button" onClick={() => toggleSort("warehouse")} className={`${FOCUS_RING_INSET} rounded-sm font-medium uppercase tracking-wide`}>
                  Warehouse
                </button>
              </th>
              <th
                scope="col"
                aria-sort={sortKey === "onHand" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wide text-zinc-400"
              >
                <button type="button" onClick={() => toggleSort("onHand")} className={`${FOCUS_RING_INSET} rounded-sm font-medium uppercase tracking-wide`}>
                  On hand
                </button>
              </th>
              <th scope="col" className="hidden px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wide text-zinc-400 sm:table-cell">
                Share
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const isHovered = hoveredWarehouseId === r.warehouseId;
              return (
                <tr
                  key={r.warehouseId}
                  tabIndex={0}
                  onMouseEnter={() => setHoveredWarehouseId(r.warehouseId)}
                  onMouseLeave={() => setHoveredWarehouseId((cur) => (cur === r.warehouseId ? null : cur))}
                  onFocus={() => setHoveredWarehouseId(r.warehouseId)}
                  onBlur={() => setHoveredWarehouseId((cur) => (cur === r.warehouseId ? null : cur))}
                  className={`${FOCUS_RING_INSET} border-b border-white/5 last:border-b-0 ${isHovered ? "bg-white/[0.06]" : ""}`}
                >
                  <th scope="row" className="px-3 py-2 text-left font-normal text-zinc-100">
                    <span className="flex items-center gap-1.5">
                      <MapPin aria-hidden="true" className="size-3.5 shrink-0 text-zinc-500" />
                      <span className="block min-w-0 truncate">
                        {r.warehouse.name} <span className="font-normal text-zinc-400">({r.warehouse.code})</span>
                      </span>
                    </span>
                  </th>
                  <td className="whitespace-nowrap px-3 py-2 text-right font-normal tabular-nums text-zinc-100">{units(r.onHand)}</td>
                  <td className="hidden px-3 py-2 sm:table-cell">
                    <span className="flex items-center gap-2">
                      <ProgressBar value={r.pct} className="w-20" />
                      <span className="whitespace-nowrap text-xs font-normal tabular-nums text-zinc-400">{r.pct.toFixed(0)}%</span>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* The one shared inspector for this hover axis, always rendered in-flow below the table
         so it never contributes to the table's own scroll width. */}
      <div className="mt-3 flex min-w-0 items-center gap-2.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5">
        {inspected ? (
          <>
            <Image
              src={`https://images.unsplash.com/photo-${inspected.warehouse.photoId}?q=80&w=96&auto=format&fit=crop`}
              alt={`Portrait of ${inspected.warehouse.managerName}`}
              width={28}
              height={28}
              className="size-7 shrink-0 rounded-full object-cover"
            />
            <span className="min-w-0 flex-1">
              <span className="block w-full truncate text-sm font-medium text-zinc-100">{inspected.warehouse.managerName}</span>
              <span className="block w-full truncate text-xs font-normal text-zinc-400">
                {inspected.warehouse.managerRole} - {inspected.warehouse.region}
              </span>
            </span>
            <span className="shrink-0 whitespace-nowrap text-xs font-normal tabular-nums text-zinc-400">{units(inspected.onHand)} on hand</span>
          </>
        ) : (
          <span className="text-sm font-normal text-zinc-400">Hover or focus a location row to see its manager and regional share.</span>
        )}
      </div>
    </div>
  );
}

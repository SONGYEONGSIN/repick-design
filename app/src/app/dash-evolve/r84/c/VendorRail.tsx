"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown } from "lucide-react";
import { VENDORS, initials, statusCopy, type Vendor, type VendorStatus } from "./data";
import { InitialMark, VendorStatusBadge } from "./ui";

type StatusFilter = "all" | VendorStatus;
type SortMode = "renewal" | "name";

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: statusCopy.active.label },
  { value: "expiring", label: statusCopy.expiring.label },
  { value: "lapsed", label: statusCopy.lapsed.label },
];

/**
 * The rail owns its OWN filter/sort state — independent of which vendor is selected. Selecting a
 * row only ever calls `onSelect(vendor.id)`; it never reaches into the detail pane's data.
 */
export function VendorRail({
  selectedId,
  onSelect,
  className = "",
}: {
  selectedId: string;
  onSelect: (id: string) => void;
  className?: string;
}) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortMode, setSortMode] = useState<SortMode>("renewal");

  const rows = useMemo(() => {
    const filtered = statusFilter === "all" ? VENDORS : VENDORS.filter((v) => v.status === statusFilter);
    const sorted = [...filtered].sort((a, b) => {
      if (sortMode === "name") return a.name.localeCompare(b.name);
      return a.daysToRenewal - b.daysToRenewal;
    });
    return sorted;
  }, [statusFilter, sortMode]);

  return (
    <div className={`${className} w-full flex-col border-white/10 lg:w-96 lg:shrink-0 lg:border-r`}>
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
        <h2 className="text-sm font-semibold text-zinc-50">Vendors</h2>
        <span className="text-xs text-zinc-400">{rows.length} of {VENDORS.length}</span>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-4 py-3">
        <label className="sr-only" htmlFor="vendor-status-filter">
          Filter vendors by contract status
        </label>
        <select
          id="vendor-status-filter"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
          className="rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setSortMode((mode) => (mode === "renewal" ? "name" : "renewal"))}
          className="ml-auto flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-300 transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        >
          <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
          Sort: {sortMode === "renewal" ? "Renewal date" : "Name"}
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {rows.length === 0 ? (
          <p className="px-4 py-6 text-sm text-zinc-400">No vendors match this filter.</p>
        ) : (
          <div className="divide-y divide-white/5">
            {rows.map((vendor) => (
              <VendorRow key={vendor.id} vendor={vendor} selected={vendor.id === selectedId} onSelect={onSelect} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function VendorRow({
  vendor,
  selected,
  onSelect,
}: {
  vendor: Vendor;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const metricLabel =
    vendor.status === "lapsed"
      ? `Lapsed ${Math.abs(vendor.daysToRenewal)}d ago`
      : vendor.status === "expiring"
        ? `Renews in ${vendor.daysToRenewal}d`
        : `Quality ${vendor.currentQualityScore}`;

  return (
    <button
      type="button"
      aria-current={selected ? "true" : undefined}
      onClick={() => onSelect(vendor.id)}
      className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-400 ${
        selected ? "bg-indigo-500/10" : "hover:bg-white/5"
      }`}
    >
      <InitialMark name={vendor.name} text={initials(vendor.name)} tone={selected ? "accent" : "neutral"} className="h-9 w-9 text-xs" />
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-sm font-medium ${selected ? "text-indigo-200" : "text-zinc-100"}`}>
          {vendor.name}
        </span>
        <span className="block truncate text-xs text-zinc-400">{vendor.category}</span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1">
        <VendorStatusBadge status={vendor.status} />
        <span className="whitespace-nowrap text-[11px] text-zinc-400">{metricLabel}</span>
      </span>
    </button>
  );
}

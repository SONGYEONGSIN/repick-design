"use client";

import { useMemo, useState } from "react";
import { STATUS_META, TERRITORIES, VEHICLES, stopCountSummary } from "./data";
import { Segmented, Surface } from "./ui";

type Filter = "all" | "active" | "delayed";

function territoryName(id: string): string {
  return TERRITORIES.find((t) => t.id === id)?.name ?? id;
}

export function FleetRail({ selectedVehicleId, onSelectVehicle }: { selectedVehicleId: string; onSelectVehicle: (id: string) => void }) {
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(() => {
    if (filter === "all") return VEHICLES;
    if (filter === "delayed") return VEHICLES.filter((v) => v.status === "delayed");
    return VEHICLES.filter((v) => v.status !== "idle");
  }, [filter]);

  return (
    <Surface padded={false} className="flex h-full flex-col overflow-hidden">
      <div className="border-b border-zinc-200 px-4 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[13px] font-semibold text-zinc-900">Fleet</h2>
          <span className="text-[11px] font-medium tabular-nums text-zinc-600">
            {filtered.length} / {VEHICLES.length}
          </span>
        </div>
        <div className="mt-2">
          <Segmented
            ariaLabel="Filter fleet list"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All" },
              { value: "active", label: "Active" },
              { value: "delayed", label: "Delayed" },
            ]}
          />
        </div>
      </div>

      <ul className="min-h-0 flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <li className="px-4 py-8 text-center text-[12.5px] text-zinc-600">No vehicles match this filter.</li>
        ) : (
          filtered.map((v) => {
            const meta = STATUS_META[v.status];
            const selected = v.id === selectedVehicleId;
            const { open } = stopCountSummary(v);
            return (
              <li key={v.id} className="border-b border-zinc-100 last:border-b-0">
                <button
                  type="button"
                  onClick={() => onSelectVehicle(v.id)}
                  aria-current={selected ? "true" : undefined}
                  className={`flex w-full items-center gap-2.5 px-4 py-2.5 text-left transition-colors focus-visible:outline focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                    selected ? "border-l-2 border-indigo-600 bg-indigo-50 pl-[14px]" : "border-l-2 border-transparent hover:bg-zinc-50"
                  }`}
                >
                  <span className={`size-2 shrink-0 rounded-full ${meta.dot}`} aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-1.5">
                      <span className="truncate font-mono text-[12px] font-medium text-zinc-900">{v.id}</span>
                      <span className={`shrink-0 text-[10.5px] font-medium ${meta.text}`}>{meta.label}</span>
                    </span>
                    <span className="mt-0.5 flex items-center justify-between gap-1.5 text-[11px] text-zinc-600">
                      <span className="min-w-0 truncate">{territoryName(v.territoryId)}</span>
                      <span className="shrink-0 tabular-nums">
                        <span className="font-medium text-zinc-900">{open}</span> open
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })
        )}
      </ul>
    </Surface>
  );
}

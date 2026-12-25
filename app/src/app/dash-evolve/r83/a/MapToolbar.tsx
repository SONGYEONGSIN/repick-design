"use client";

import { Package, Percent, Truck } from "lucide-react";
import { ACTIVE_VEHICLES, FLEET_CAPACITY_PCT, FLEET_ON_TIME_PCT, OPEN_STOPS, TOTAL_VEHICLES, formatPercent } from "./data";
import { Segmented } from "./ui";

export type MapLayer = "capacity" | "ontime";

export function MapToolbar({ layer, onLayerChange }: { layer: MapLayer; onLayerChange: (l: MapLayer) => void }) {
  return (
    <div className="flex h-[44px] shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-b border-zinc-200 bg-white px-4">
      <Segmented
        ariaLabel="Map layer"
        value={layer}
        onChange={onLayerChange}
        options={[
          { value: "capacity", label: "Capacity" },
          { value: "ontime", label: "On-time" },
        ]}
      />
      <div className="hidden h-5 w-px bg-zinc-200 sm:block" aria-hidden="true" />
      <dl className="flex items-center gap-4 text-[12px] text-zinc-600">
        <div className="flex items-center gap-1.5">
          <dt className="flex items-center gap-1.5">
            <Truck className="size-3.5 text-indigo-600" aria-hidden="true" />
            <span className="sr-only">Active vehicles</span>
          </dt>
          <dd className="flex items-center gap-1.5 font-medium tabular-nums text-zinc-900">
            <span>{ACTIVE_VEHICLES}</span>
            <span className="font-normal text-zinc-600">/ {TOTAL_VEHICLES} active</span>
          </dd>
        </div>
        <div className="hidden items-center gap-1.5 sm:flex">
          <dt className="flex items-center gap-1.5">
            <Percent className="size-3.5 text-indigo-600" aria-hidden="true" />
            <span className="sr-only">Fleet on-time rate</span>
          </dt>
          <dd className="flex items-center gap-1.5 font-medium tabular-nums text-zinc-900">
            <span>{formatPercent(FLEET_ON_TIME_PCT)}</span>
            <span className="font-normal text-zinc-600">on-time</span>
          </dd>
        </div>
        <div className="hidden items-center gap-1.5 md:flex">
          <dt className="flex items-center gap-1.5">
            <Package className="size-3.5 text-indigo-600" aria-hidden="true" />
            <span className="sr-only">Open stops</span>
          </dt>
          <dd className="flex items-center gap-1.5 font-medium tabular-nums text-zinc-900">
            <span>{OPEN_STOPS}</span>
            <span className="font-normal text-zinc-600">open stops</span>
          </dd>
        </div>
        <div className="hidden items-center gap-1.5 lg:flex">
          <dt className="sr-only">Average cargo capacity</dt>
          <dd className="flex items-center gap-1.5 font-medium tabular-nums text-zinc-900">
            <span>{FLEET_CAPACITY_PCT}%</span>
            <span className="font-normal text-zinc-600">avg capacity</span>
          </dd>
        </div>
      </dl>
    </div>
  );
}

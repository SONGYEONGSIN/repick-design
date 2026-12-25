"use client";

import { AlertTriangle, Moon, Navigation, Pause, Undo2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useId } from "react";
import { FRINGE_AXIAL, MAP_VIEW_H, MAP_VIEW_W, axialToPixel, hexPoints } from "./geo";
import {
  STATUS_META, TERRITORIES, TERRITORY_METRICS, VEHICLES, formatPercent, type Vehicle,
} from "./data";
import type { MapLayer } from "./MapToolbar";
import { Surface, SurfaceHeader } from "./ui";

function tierFillClass(value: number, kind: "count" | "pct"): string {
  if (kind === "count") {
    if (value <= 0) return "fill-indigo-50";
    if (value === 1) return "fill-indigo-100";
    if (value === 2) return "fill-indigo-200";
    if (value === 3) return "fill-indigo-300";
    return "fill-indigo-400";
  }
  if (value < 70) return "fill-indigo-50";
  if (value < 80) return "fill-indigo-100";
  if (value < 90) return "fill-indigo-200";
  if (value < 95) return "fill-indigo-300";
  return "fill-indigo-400";
}

const TIER_SWATCHES = ["bg-indigo-50", "bg-indigo-100", "bg-indigo-200", "bg-indigo-300", "bg-indigo-400"];

export function MapCanvas({
  selectedVehicleId,
  onSelectVehicle,
  layer,
}: {
  selectedVehicleId: string;
  onSelectVehicle: (id: string) => void;
  layer: MapLayer;
}) {
  const titleId = useId();
  const selected = VEHICLES.find((v) => v.id === selectedVehicleId) ?? null;
  const selectedTerritory = selected ? TERRITORIES.find((t) => t.id === selected.territoryId) : null;

  return (
    <Surface padded={false} className="flex h-full flex-col overflow-hidden">
      <div className="border-b border-zinc-200 px-4 py-2.5">
        <SurfaceHeader
          className=""
          headingId={titleId}
          title="Pacific Northwest service area"
          description={"7 territories \u00b7 14 vehicles plotted live"}
          action={
            <div className="hidden items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-[11px] text-zinc-600 sm:flex">
              <span className="font-medium text-zinc-700">{layer === "capacity" ? "Fill = active vehicles" : "Fill = on-time rate"}</span>
              <span className="flex items-center gap-0.5" aria-hidden="true">
                {TIER_SWATCHES.map((c) => (
                  <span key={c} className={`size-2.5 rounded-sm ${c}`} />
                ))}
              </span>
              <span>{"low \u2192 high"}</span>
            </div>
          }
        />
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center bg-zinc-50/60 p-1.5">
        {/*
          Fixed-pixel map box, not a fluid aspect-ratio box: the box is
          exactly MOBILE_MAP_PX_W x MOBILE_MAP_PX_H below `xl`, and exactly
          DESKTOP_MAP_PX_W x DESKTOP_MAP_PX_H (1:1 with the SVG viewBox) at
          `xl` and above. Two discrete, known scale factors — see geo.ts and
          the candidate's concept note for the hand-traced pairwise marker
          distances this guarantees at every tested viewport width.
        */}
        <div className="relative h-[314px] w-[340px] shrink-0 xl:h-[384px] xl:w-[416px]">
          <MapSurface
            titleId={titleId}
            layer={layer}
            selected={selected}
            selectedTerritory={selectedTerritory ?? null}
            selectedVehicleId={selectedVehicleId}
            onSelectVehicle={onSelectVehicle}
          />
        </div>
      </div>

      {/* Screen-reader equivalent of the persistent territory labels drawn above. */}
      <ul className="sr-only">
        {TERRITORIES.map((t) => {
          const metrics = TERRITORY_METRICS.find((m) => m.territoryId === t.id)!;
          return (
            <li key={t.id}>
              {t.name}: {metrics.vehicleCount} vehicles, {formatPercent(metrics.onTimePct)} on-time.
            </li>
          );
        })}
      </ul>
    </Surface>
  );
}

function MapSurface({
  titleId,
  layer,
  selected,
  selectedTerritory,
  selectedVehicleId,
  onSelectVehicle,
}: {
  titleId: string;
  layer: MapLayer;
  selected: Vehicle | null;
  selectedTerritory: { id: string } | null;
  selectedVehicleId: string;
  onSelectVehicle: (id: string) => void;
}) {
  return (
    <div className="absolute inset-0">
      <svg
        viewBox={`0 0 ${MAP_VIEW_W} ${MAP_VIEW_H}`}
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 h-full w-full"
        role="img"
        aria-labelledby={titleId}
      >
        {/* Fringe cells: decorative out-of-coverage context, no information. */}
        {FRINGE_AXIAL.map(([q, r], i) => {
          const { x, y } = axialToPixel(q, r);
          return (
            <polygon
              key={`fringe-${i}`}
              points={hexPoints(x, y)}
              className="fill-zinc-50 stroke-zinc-200"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
          );
        })}

        {/* Named territories. */}
        {TERRITORIES.map((t) => {
          const metrics = TERRITORY_METRICS.find((m) => m.territoryId === t.id)!;
          const value = layer === "capacity" ? metrics.vehicleCount : metrics.onTimePct;
          const kind = layer === "capacity" ? "count" : "pct";
          const isSelectedTerritory = selectedTerritory?.id === t.id;
          return (
            <g key={t.id}>
              <polygon
                points={hexPoints(t.x, t.y)}
                className={`${tierFillClass(value, kind)} ${isSelectedTerritory ? "stroke-indigo-600" : "stroke-indigo-300"} transition-colors duration-200`}
                strokeWidth={isSelectedTerritory ? 2.5 : 1.25}
              />
              <text x={t.x} y={t.y - 16} textAnchor="middle" className="fill-zinc-900 text-[9.5px] font-semibold">
                {t.name}
              </text>
              <text x={t.x} y={t.y - 5} textAnchor="middle" className="fill-zinc-900 text-[8.5px] font-medium tabular-nums">
                {layer === "capacity" ? `${metrics.vehicleCount} active` : `${formatPercent(metrics.onTimePct)} on-time`}
              </text>
            </g>
          );
        })}

        {/* Route trace for the selected vehicle's next stop. */}
        {selected ? (
          <g>
            <line
              x1={selected.x}
              y1={selected.y}
              x2={selected.nextStop.x}
              y2={selected.nextStop.y}
              className="stroke-indigo-600"
              strokeWidth={1.75}
              strokeDasharray="5 4"
              strokeLinecap="round"
            />
            <rect
              x={selected.nextStop.x - 4}
              y={selected.nextStop.y - 4}
              width={8}
              height={8}
              transform={`rotate(45 ${selected.nextStop.x} ${selected.nextStop.y})`}
              className="fill-white stroke-indigo-600"
              strokeWidth={1.75}
            />
            <text x={selected.nextStop.x + 8} y={selected.nextStop.y + 3} className="fill-indigo-700 text-[8.5px] font-medium">
              Next stop
            </text>
          </g>
        ) : null}
      </svg>

      {/* Vehicle markers: real HTML buttons layered over the SVG so focus
          styles paint on the focused element itself (never an SVG sibling).
          Their coordinates come from `VEHICLES[].x/.y`, which already passed
          through `enforceMinSeparation` in data.ts. */}
      <div className="absolute inset-0">
        {VEHICLES.map((v) => (
          <VehicleMarker key={v.id} vehicle={v} selected={v.id === selectedVehicleId} onSelect={() => onSelectVehicle(v.id)} />
        ))}
      </div>
    </div>
  );
}

const STATUS_ICON: Record<Vehicle["status"], LucideIcon> = {
  en_route: Navigation,
  delayed: AlertTriangle,
  on_break: Pause,
  idle: Moon,
  returning: Undo2,
};

function VehicleMarker({ vehicle, selected, onSelect }: { vehicle: Vehicle; selected: boolean; onSelect: () => void }) {
  const meta = STATUS_META[vehicle.status];
  const left = (vehicle.x / MAP_VIEW_W) * 100;
  const top = (vehicle.y / MAP_VIEW_H) * 100;
  const StatusIcon = STATUS_ICON[vehicle.status];

  return (
    <div
      className={`group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center hover:z-20 focus-within:z-20 ${
        selected ? "z-10" : "z-0"
      }`}
      style={{ left: `${left}%`, top: `${top}%` }}
    >
      {/* `size-6 -m-1` gives this button a true 24x24 hit area (the WCAG
          minimum) while the negative margin cancels the added box out of the
          flex flow, so the visual 16px icon stays exactly where it was and
          dense marker clusters don't shift. The id/name label below is
          decorative + pointer-events-none so it never counts as obscuring a
          neighboring marker's hit area (it's already in this button's
          aria-label). Coordinates are spaced >=36.9 user-units apart (see
          geo.ts / the concept note), so no two of these 24px hit-boxes ever
          overlap at any supported viewport. */}
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        aria-label={`${vehicle.id}, ${vehicle.driver}, ${meta.label}`}
        className="relative flex size-6 -m-1 items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        <span className="relative flex size-4 items-center justify-center">
          {selected ? <span className="absolute size-4 rounded-full border-2 border-indigo-600 bg-white" aria-hidden="true" /> : null}
          <span className={`relative size-2.5 rounded-full border border-white ${meta.dot} shadow-sm`} aria-hidden="true" />
        </span>
      </button>
      <span
        aria-hidden="true"
        className={`pointer-events-none mt-0.5 flex items-center gap-0.5 whitespace-nowrap rounded px-1 text-[9px] font-medium leading-tight ${
          selected ? "bg-indigo-600 text-white" : "bg-white/90 text-zinc-700 group-hover:bg-white"
        }`}
      >
        <StatusIcon className={`size-2.5 ${selected ? "text-white" : "text-zinc-500"}`} aria-hidden="true" />
        {vehicle.id}
      </span>
    </div>
  );
}

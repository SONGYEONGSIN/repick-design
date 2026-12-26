"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Gauge, MapPin } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import {
  STATUS_META, STOP_STATUS_META, TERRITORIES, TREND_HOURS, VEHICLES, formatEta, stopCountSummary, type Stop, type StopStatus,
} from "./data";
import { Eyebrow, ProgressBar, Segmented, StatusBadge, Surface, Tabs } from "./ui";
import { TrendChart } from "./TrendChart";

type DetailTab = "overview" | "stops";
type StopFilter = "all" | StopStatus;
type SortKey = "label" | "eta" | "status";
type SortDir = "asc" | "desc";

const STATUS_ORDER: Record<StopStatus, number> = { delayed: 0, pending: 1, completed: 2 };

export function DetailPanel({
  selectedVehicleId,
  activeTab,
  onTabChange,
}: {
  selectedVehicleId: string;
  activeTab: DetailTab;
  onTabChange: (t: DetailTab) => void;
}) {
  const vehicle = VEHICLES.find((v) => v.id === selectedVehicleId) ?? VEHICLES[0];
  const territory = TERRITORIES.find((t) => t.id === vehicle.territoryId);
  const meta = STATUS_META[vehicle.status];
  const { open, total } = stopCountSummary(vehicle);

  const [stopFilter, setStopFilter] = useState<StopFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("eta");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const rows = useMemo(() => {
    const filtered = stopFilter === "all" ? vehicle.stops : vehicle.stops.filter((s) => s.status === stopFilter);
    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "label") cmp = a.label.localeCompare(b.label);
      else if (sortKey === "eta") cmp = (a.etaMin ?? 9999) - (b.etaMin ?? 9999);
      else cmp = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      return sortDir === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [vehicle, stopFilter, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  function sortIndicator(key: SortKey) {
    if (sortKey !== key) return <ArrowUpDown className="size-3 text-zinc-400" aria-hidden="true" />;
    return sortDir === "asc" ? <ArrowUp className="size-3 text-indigo-600" aria-hidden="true" /> : <ArrowDown className="size-3 text-indigo-600" aria-hidden="true" />;
  }

  function ariaSortFor(key: SortKey): "ascending" | "descending" | "none" {
    if (sortKey !== key) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  }

  return (
    <Surface padded={false} className="flex h-full flex-col overflow-hidden">
      <div className="border-b border-zinc-200 px-4 pt-3">
        <div className="flex items-start gap-2.5">
          <span className="relative size-9 shrink-0 overflow-hidden rounded-full bg-zinc-100">
            <Image
              src={`https://images.unsplash.com/photo-${vehicle.photoId}?q=80&w=72&auto=format&fit=crop&crop=faces`}
              alt=""
              fill
              sizes="36px"
              className="object-cover"
            />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13.5px] font-semibold text-zinc-900">{vehicle.driver}</p>
            <p className="flex items-center gap-1.5 text-[11.5px] text-zinc-600">
              <span className="font-mono">{vehicle.id}</span>
              <span aria-hidden="true">·</span>
              <MapPin className="size-3" aria-hidden="true" />
              <span className="truncate">{territory?.name}</span>
            </p>
          </div>
          <StatusBadge dotClassName={meta.dot} textClassName={meta.text} label={meta.label} />
        </div>
        <Tabs
          idPrefix="detail"
          value={activeTab}
          onChange={onTabChange}
          tabs={[
            { value: "overview", label: "Overview" },
            { value: "stops", label: `Stops (${open}/${total})` },
          ]}
        />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {activeTab === "overview" ? (
          <div id="detail-panel-overview" role="tabpanel" aria-labelledby="detail-tab-overview" className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Surface className="!p-3">
                <Eyebrow>Speed</Eyebrow>
                <p className="mt-1 text-[18px] font-semibold tabular-nums text-zinc-900">
                  {vehicle.speedMph} <span className="text-[11px] font-medium text-zinc-600">mph</span>
                </p>
              </Surface>
              <Surface className="!p-3">
                <Eyebrow>Open stops</Eyebrow>
                <p className="mt-1 text-[18px] font-semibold tabular-nums text-zinc-900">
                  {open} <span className="text-[11px] font-medium text-zinc-600">of {total}</span>
                </p>
              </Surface>
            </div>

            <Surface className="!p-3">
              <ProgressBar pct={vehicle.cargoLoadPct} label="Cargo capacity used" />
            </Surface>

            <div>
              <div className="mb-2 flex items-center gap-1.5">
                <Gauge className="size-3.5 text-indigo-600" aria-hidden="true" />
                <Eyebrow>On-time rate, last 8 hours</Eyebrow>
              </div>
              <TrendChart title="On-time rate" values={vehicle.onTimeTrend} labels={TREND_HOURS} formatValue={(v) => `${v}%`} />
            </div>
          </div>
        ) : (
          <div id="detail-panel-stops" role="tabpanel" aria-labelledby="detail-tab-stops" className="flex h-full flex-col">
            <div className="mb-3">
              <Segmented
                ariaLabel="Filter stops by status"
                value={stopFilter}
                onChange={setStopFilter}
                options={[
                  { value: "all", label: "All" },
                  { value: "pending", label: "Pending" },
                  { value: "delayed", label: "Delayed" },
                  { value: "completed", label: "Done" },
                ]}
              />
            </div>
            <table className="w-full table-fixed border-collapse text-left">
              <caption className="sr-only">
                Stops for {vehicle.id}, {vehicle.driver}, sorted by {sortKey}, {sortDir === "asc" ? "ascending" : "descending"}.
              </caption>
              <colgroup>
                <col style={{ width: "50%" }} />
                <col style={{ width: "22%" }} />
                <col style={{ width: "28%" }} />
              </colgroup>
              <thead>
                <tr className="border-b border-zinc-200">
                  <th scope="col" aria-sort={ariaSortFor("label")} className="pb-2 pr-1 align-bottom">
                    <button type="button" onClick={() => toggleSort("label")} className="flex items-center gap-1 whitespace-nowrap rounded text-[11px] font-medium uppercase tracking-wider text-zinc-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
                      Stop {sortIndicator("label")}
                    </button>
                  </th>
                  <th scope="col" aria-sort={ariaSortFor("eta")} className="pb-2 pr-1 text-right align-bottom">
                    <button type="button" onClick={() => toggleSort("eta")} className="ml-auto flex items-center gap-1 whitespace-nowrap rounded text-[11px] font-medium uppercase tracking-wider text-zinc-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
                      ETA {sortIndicator("eta")}
                    </button>
                  </th>
                  <th scope="col" aria-sort={ariaSortFor("status")} className="pb-2 align-bottom">
                    <button type="button" onClick={() => toggleSort("status")} className="flex items-center gap-1 whitespace-nowrap rounded text-[11px] font-medium uppercase tracking-wider text-zinc-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
                      Status {sortIndicator("status")}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-[12.5px] text-zinc-600">
                      No stops match this filter.
                    </td>
                  </tr>
                ) : (
                  rows.map((s: Stop) => {
                    const sMeta = STOP_STATUS_META[s.status];
                    return (
                      <tr key={s.id} className="border-b border-zinc-100 last:border-b-0 hover:bg-zinc-50">
                        <td className="py-2 pr-1 align-top text-[12px] leading-snug text-zinc-900">
                          <span className="line-clamp-2">{s.label}</span>
                        </td>
                        <td className="whitespace-nowrap py-2 pr-1 text-right align-top text-[12px] tabular-nums text-zinc-700">{formatEta(s.etaMin)}</td>
                        <td className="whitespace-nowrap py-2 align-top">
                          <span className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[10.5px] font-medium ${sMeta.className}`}>{sMeta.label}</span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Surface>
  );
}

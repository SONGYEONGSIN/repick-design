"use client";

import { Pin, PinOff } from "lucide-react";
import type { LogEvent } from "../data";
import { formatHourRange } from "../lib/aggregate";

/**
 * Reads the `pinnedHour` axis only — no other widget on the page reads this value, and this
 * component never reads `hovered` (Histogram's own local crosshair state). That keeps the pin
 * axis's blast radius limited to exactly this one card.
 */
export function BucketDetailCard({
  pinnedHour,
  events,
  onClear,
}: {
  pinnedHour: number | null;
  events: LogEvent[];
  onClear: () => void;
}) {
  if (pinnedHour === null) {
    return (
      <div className="flex h-full flex-col items-start justify-center gap-2 rounded-lg border border-dashed border-zinc-300 px-4 py-6 text-center">
        <Pin className="h-5 w-5 text-zinc-400" aria-hidden="true" />
        <p className="text-sm font-normal text-zinc-500">
          Click a bar on the chart to pin its details here.
        </p>
      </div>
    );
  }

  const bucketEvents = events.filter((e) => e.hour === pinnedHour);
  const total = bucketEvents.length;
  const errorCount = bucketEvents.filter((e) => e.level === "error").length;
  const rate = total === 0 ? 0 : Math.round((errorCount / total) * 100);

  const serviceCounts = new Map<string, number>();
  for (const e of bucketEvents) {
    serviceCounts.set(e.service, (serviceCounts.get(e.service) ?? 0) + 1);
  }
  let topService: string | null = null;
  let topCount = 0;
  for (const [service, count] of serviceCounts) {
    if (count > topCount) {
      topService = service;
      topCount = count;
    }
  }

  return (
    <div className="flex h-full flex-col gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-800">
          <Pin className="h-3.5 w-3.5" aria-hidden="true" />
          Pinned {formatHourRange(pinnedHour)}
        </span>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100 hover:text-blue-900 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
        >
          <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
          Clear
        </button>
      </div>

      <dl className="grid grid-cols-2 gap-3">
        <div>
          <dt className="text-xs font-medium text-blue-700">Events</dt>
          <dd className="mt-0.5 text-lg font-semibold tabular-nums text-zinc-900">{total}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-blue-700">Error rate</dt>
          <dd className="mt-0.5 text-lg font-semibold tabular-nums text-zinc-900">{rate}%</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-blue-700">Errors</dt>
          <dd className="mt-0.5 text-sm font-normal tabular-nums text-zinc-700">{errorCount}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-blue-700">Top source</dt>
          <dd className="mt-0.5 truncate text-sm font-normal text-zinc-700">
            {topService ?? "—"}
          </dd>
        </div>
      </dl>
    </div>
  );
}

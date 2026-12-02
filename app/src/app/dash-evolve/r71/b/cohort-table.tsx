"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ArrowUp, ArrowDown, ArrowUpDown, Pin, PinOff } from "lucide-react";
import { FOCUS_RING_CARD } from "./ui";
import {
  TARGET_CONVERSION_PCT,
  OWNERS,
  cohortConversionPct,
  isBelowTarget,
  formatCount,
  formatPct,
  formatSignedPts,
  formatWeekRange,
  type WeekCohort,
} from "./data";

type SortKey = "weekStart" | "signedUp" | "verified" | "onboarded" | "activated" | "paid" | "conversion";
type SortDir = "asc" | "desc";
type Filter = "all" | "belowTarget";

interface Row extends WeekCohort {
  conversionPct: number;
}

interface CohortTableProps {
  cohorts: WeekCohort[];
  periodAvgConversionPct: number;
  pinnedWeek: string | null;
  onPinWeek: (weekStart: string | null) => void;
}

function sortValue(r: Row, key: SortKey): number | string {
  switch (key) {
    case "weekStart":
      return r.weekStart;
    case "conversion":
      return r.conversionPct;
    default:
      return r[key];
  }
}

function columnLabel(key: SortKey): string {
  switch (key) {
    case "weekStart":
      return "Week";
    case "signedUp":
      return "Signed up";
    case "verified":
      return "Verified";
    case "onboarded":
      return "Onboarded";
    case "activated":
      return "Activated";
    case "paid":
      return "Paid";
    case "conversion":
      return "Conversion";
  }
}

export function CohortTable({ cohorts, periodAvgConversionPct, pinnedWeek, onPinWeek }: CohortTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("weekStart");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [filter, setFilter] = useState<Filter>("all");
  const [hoveredWeek, setHoveredWeek] = useState<string | null>(null);

  const rows = useMemo<Row[]>(
    () => cohorts.map((w) => ({ ...w, conversionPct: cohortConversionPct(w) })),
    [cohorts]
  );

  const filtered = useMemo(
    () => (filter === "belowTarget" ? rows.filter(isBelowTarget) : rows),
    [rows, filter]
  );

  const sorted = useMemo(() => {
    const copy = [...filtered];
    const dir = sortDir === "asc" ? 1 : -1;
    copy.sort((a, b) => {
      const va = sortValue(a, sortKey);
      const vb = sortValue(b, sortKey);
      if (typeof va === "string" || typeof vb === "string") return String(va).localeCompare(String(vb)) * dir;
      return (va - vb) * dir;
    });
    return copy;
  }, [filtered, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  function sortIcon(key: SortKey) {
    if (key !== sortKey) return <ArrowUpDown className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />;
    return sortDir === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
    );
  }

  function ariaSortFor(key: SortKey): "ascending" | "descending" | "none" {
    if (key !== sortKey) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  }

  const pinnedRow = rows.find((r) => r.weekStart === pinnedWeek) ?? null;
  const hoveredRow = rows.find((r) => r.weekStart === hoveredWeek) ?? null;

  const headerCell = (key: SortKey, align: "left" | "right" = "right", hideMobile = false) => (
    <th
      key={key}
      scope="col"
      aria-sort={ariaSortFor(key)}
      className={`${hideMobile ? "hidden sm:table-cell" : ""} ${align === "left" ? "text-left" : "text-right"} px-3 py-2.5`}
    >
      <button
        type="button"
        onClick={() => toggleSort(key)}
        className={`inline-flex h-8 items-center gap-1.5 rounded-md px-1.5 text-xs font-bold uppercase tracking-wide text-zinc-400 hover:text-zinc-100 ${FOCUS_RING_CARD} ${
          align === "right" ? "flex-row-reverse" : ""
        }`}
      >
        <span>{columnLabel(key)}</span>
        {sortIcon(key)}
      </button>
    </th>
  );

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 px-5 py-4">
        <div>
          <h2 className="text-sm font-bold text-zinc-100">Weekly cohorts</h2>
          <p className="mt-0.5 text-xs text-zinc-400" aria-live="polite">
            {hoveredRow
              ? `${formatWeekRange(hoveredRow.weekStart)} — avg ${hoveredRow.avgDaysToPaid.toFixed(1)} days from signup to paid`
              : "Hover or focus a row for its average days to paid."}
          </p>
        </div>
        <div role="group" aria-label="Filter cohorts" className="inline-flex h-9 shrink-0 rounded-md border border-zinc-800 bg-zinc-950 p-0.5">
          {(["all", "belowTarget"] as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`h-8 rounded-[5px] px-3 text-xs font-medium ${FOCUS_RING_CARD} ${
                filter === f ? "bg-amber-400 text-zinc-950" : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              {f === "all" ? "All cohorts" : `Below ${TARGET_CONVERSION_PCT.toFixed(0)}% target`}
            </button>
          ))}
        </div>
      </div>

      {pinnedRow && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 bg-amber-400/5 px-5 py-3 text-xs">
          <p className="text-zinc-300">
            Pinned: <span className="font-medium text-amber-300">{formatWeekRange(pinnedRow.weekStart)}</span> converted at{" "}
            <span className="font-medium tabular-nums text-zinc-100">{formatPct(pinnedRow.conversionPct, 2)}</span>, vs the{" "}
            {cohorts.length}-week average of{" "}
            <span className="font-medium tabular-nums text-zinc-100">{formatPct(periodAvgConversionPct, 2)}</span> (
            {formatSignedPts(pinnedRow.conversionPct - periodAvgConversionPct, 2)}).
          </p>
          <button
            type="button"
            onClick={() => onPinWeek(null)}
            className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 ${FOCUS_RING_CARD}`}
          >
            <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
            Unpin
          </button>
        </div>
      )}

      <div className="px-2 pb-2 sm:px-3">
        <table className="w-full table-fixed border-collapse text-sm sm:min-w-[560px]">
          <caption className="sr-only">
            Weekly signup cohorts for the selected period, with stage counts and signup-to-paid conversion rate. Click a row to pin
            it for comparison against the period average.
          </caption>
          <colgroup>
            <col className="w-[22%]" />
            <col className="w-[9%]" />
            <col className="hidden sm:table-column sm:w-[9%]" />
            <col className="hidden sm:table-column sm:w-[9%]" />
            <col className="w-[9%]" />
            <col className="w-[9%]" />
            <col className="hidden lg:table-column lg:w-[15%]" />
            <col className="w-[12%]" />
            <col className="w-[6%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-zinc-800">
              {headerCell("weekStart", "left")}
              {headerCell("signedUp")}
              {headerCell("verified", "right", true)}
              {headerCell("onboarded", "right", true)}
              {headerCell("activated")}
              {headerCell("paid")}
              <th scope="col" className="hidden px-3 py-2.5 text-left lg:table-cell">
                <span className="inline-flex h-8 items-center px-1.5 text-xs font-bold uppercase tracking-wide text-zinc-400">
                  Owner
                </span>
              </th>
              {headerCell("conversion")}
              <th scope="col" className="px-2 py-2.5">
                <span className="sr-only">Pin row</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/70">
            {sorted.map((r) => {
              const isPinned = r.weekStart === pinnedWeek;
              return (
                <tr
                  key={r.weekStart}
                  onMouseEnter={() => setHoveredWeek(r.weekStart)}
                  onMouseLeave={() => setHoveredWeek((cur) => (cur === r.weekStart ? null : cur))}
                  className={`cursor-pointer transition-colors motion-reduce:transition-none ${
                    isPinned ? "bg-amber-400/10" : "hover:bg-zinc-800/50"
                  }`}
                  onClick={() => onPinWeek(isPinned ? null : r.weekStart)}
                >
                  <td className="px-3 py-2.5 text-left">
                    <span className="block w-full truncate whitespace-nowrap font-medium text-zinc-200">
                      {formatWeekRange(r.weekStart)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-zinc-300">{formatCount(r.signedUp)}</td>
                  <td className="hidden px-3 py-2.5 text-right tabular-nums text-zinc-400 sm:table-cell">
                    {formatCount(r.verified)}
                  </td>
                  <td className="hidden px-3 py-2.5 text-right tabular-nums text-zinc-400 sm:table-cell">
                    {formatCount(r.onboarded)}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-zinc-300">{formatCount(r.activated)}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-zinc-300">{formatCount(r.paid)}</td>
                  <td className="hidden px-3 py-2.5 text-left lg:table-cell">
                    {(() => {
                      const owner = OWNERS[r.ownerIndex];
                      return (
                        <span className="flex min-w-0 items-center gap-2">
                          <Image
                            src={`https://picsum.photos/seed/${owner.avatarSeed}/48/48`}
                            alt=""
                            width={20}
                            height={20}
                            className="h-5 w-5 shrink-0 rounded-full"
                          />
                          <span className="block min-w-0 truncate whitespace-nowrap text-zinc-300">{owner.name}</span>
                        </span>
                      );
                    })()}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ${
                        isBelowTarget(r) ? "bg-rose-400/10 text-rose-300" : "bg-emerald-400/10 text-emerald-300"
                      }`}
                    >
                      {formatPct(r.conversionPct, 2)}
                    </span>
                  </td>
                  <td className="px-2 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPinWeek(isPinned ? null : r.weekStart);
                      }}
                      aria-pressed={isPinned}
                      aria-label={isPinned ? `Unpin week of ${formatWeekRange(r.weekStart)}` : `Pin week of ${formatWeekRange(r.weekStart)}`}
                      className={`flex h-8 w-8 items-center justify-center rounded-md ${FOCUS_RING_CARD} ${
                        isPinned ? "text-amber-400" : "text-zinc-400 hover:text-zinc-300"
                      }`}
                    >
                      {isPinned ? <Pin className="h-4 w-4" aria-hidden="true" /> : <PinOff className="h-4 w-4" aria-hidden="true" />}
                    </button>
                  </td>
                </tr>
              );
            })}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={9} className="px-3 py-8 text-center text-sm text-zinc-400">
                  No cohorts in this window fall below the target.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

"use client";

import { useId, useMemo, useState } from "react";
import { ArrowUp, ArrowDown, ArrowUpDown, Pin, PinOff } from "lucide-react";
import { CHANNELS, WEEKS, type Flight } from "../lib/data";
import { formatCurrency } from "../lib/format";
import { PacingBadge, StatusBadge } from "./Badge";

const ACCENT = "#F97316";

type SortKey = "budget" | "spent" | "pacing" | "ends";
type SortDir = "asc" | "desc";

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) return <ArrowUpDown className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />;
  return dir === "asc" ? (
    <ArrowUp className="h-3.5 w-3.5 text-zinc-50" aria-hidden="true" />
  ) : (
    <ArrowDown className="h-3.5 w-3.5 text-zinc-50" aria-hidden="true" />
  );
}

function channelLabel(id: Flight["channel"]): string {
  return CHANNELS.find((c) => c.id === id)?.label ?? id;
}

export function FlightTable({
  flights,
  pinnedId,
  onTogglePin,
  compact,
}: {
  flights: Flight[];
  pinnedId: string | null;
  onTogglePin: (id: string) => void;
  // Density is a separate, display-only axis from selection (pin/hover):
  // it reshapes row padding and nothing else, and it lives only here.
  compact: boolean;
}) {
  const cellPadY = compact ? "py-1.5" : "py-3";
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const captionId = useId();

  const sorted = useMemo(() => {
    if (!sortKey) return flights;
    const copy = [...flights];
    copy.sort((a, b) => {
      const av = sortKey === "ends" ? a.weekEnd : sortKey === "budget" ? a.budget : sortKey === "spent" ? a.spent : a.pacing;
      const bv = sortKey === "ends" ? b.weekEnd : sortKey === "budget" ? b.budget : sortKey === "spent" ? b.spent : b.pacing;
      return sortDir === "asc" ? av - bv : bv - av;
    });
    return copy;
  }, [flights, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir("desc");
    } else {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    }
  }

  function ariaSortFor(key: SortKey): "ascending" | "descending" | "none" {
    if (sortKey !== key) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  }

  const captionText = `All flights, ${flights.length} shown, ${sortKey ? `sorted by ${sortKey} ${sortDir}` : "unsorted"}.`;

  return (
    <section aria-labelledby="flights-heading" className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="flights-heading" className="text-sm font-medium text-zinc-50">
          All flights
        </h2>
        <span className="text-xs font-normal text-zinc-400 tabular-nums">{flights.length} flights</span>
      </div>

      {/* Mobile (<sm): stacked cards, no table markup — a 7-column
          percentage table has no room at 390px, so it gets its own layout
          instead of being squeezed (and this means the table's desktop
          wrapper below is the only candidate for a scroller, and even that
          one never actually needs to scroll — see colgroup budget note). */}
      <div className="mt-4 flex flex-col gap-3 sm:hidden">
        {sorted.map((flight) => (
          <div key={flight.id} className="rounded-xl border border-white/10 bg-zinc-900 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-2">
                <button
                  type="button"
                  aria-pressed={pinnedId === flight.id}
                  aria-label={`${pinnedId === flight.id ? "Unpin" : "Pin"} ${flight.name}`}
                  onClick={() => onTogglePin(flight.id)}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/10 bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ outlineColor: ACCENT }}
                >
                  {pinnedId === flight.id ? (
                    <Pin className="h-3.5 w-3.5" style={{ color: "#FDBA74" }} aria-hidden="true" />
                  ) : (
                    <PinOff className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                  )}
                </button>
                <span className="block min-w-0 truncate text-sm font-medium text-zinc-50">{flight.name}</span>
              </span>
              <StatusBadge status={flight.status} />
            </div>
            <p className="mt-2 text-xs font-normal text-zinc-400">{channelLabel(flight.channel)}</p>
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <span className="whitespace-nowrap text-sm font-medium tabular-nums text-zinc-50">
                {formatCurrency(flight.spent)} <span className="font-normal text-zinc-400">/ {formatCurrency(flight.budget)}</span>
              </span>
              <PacingBadge pacing={flight.pacing} />
            </div>
            <p className="mt-2 whitespace-nowrap text-xs font-normal tabular-nums text-zinc-400">
              Ends {WEEKS[flight.weekEnd - 1]?.label}
            </p>
          </div>
        ))}
        {sorted.length === 0 && (
          <div className="rounded-xl border border-white/10 p-6 text-center text-sm font-normal text-zinc-400">
            No flights match this filter.
          </div>
        )}
      </div>

      {/* Desktop (sm+): the real table. No overflow-x-auto wrapper — the
          colgroup percentages below are budgeted against this shell's
          narrowest required width (1280px) minus the sidebar, main
          padding, this card's padding, and every cell's own px-3 padding,
          so it never needs to scroll in the first place. */}
      <div className="mt-4 hidden sm:block">
        <table className="w-full table-fixed border-collapse">
          <caption id={captionId} className="sr-only">
            {captionText}
          </caption>
          <colgroup>
            <col style={{ width: "24%" }} />
            <col style={{ width: "13%" }} />
            <col style={{ width: "12%" }} />
            <col style={{ width: "12%" }} />
            <col style={{ width: "15%" }} />
            <col style={{ width: "13%" }} />
            <col style={{ width: "11%" }} />
          </colgroup>
          <thead>
            <tr className="border-b border-white/10">
              <th scope="col" className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                Flight
              </th>
              <th scope="col" className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                Channel
              </th>
              <th scope="col" aria-sort={ariaSortFor("budget")} className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                <button
                  type="button"
                  onClick={() => toggleSort("budget")}
                  className="inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ outlineColor: ACCENT }}
                >
                  Budget
                  <SortIcon active={sortKey === "budget"} dir={sortDir} />
                </button>
              </th>
              <th scope="col" aria-sort={ariaSortFor("spent")} className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                <button
                  type="button"
                  onClick={() => toggleSort("spent")}
                  className="inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ outlineColor: ACCENT }}
                >
                  Spent
                  <SortIcon active={sortKey === "spent"} dir={sortDir} />
                </button>
              </th>
              <th scope="col" aria-sort={ariaSortFor("pacing")} className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                <button
                  type="button"
                  onClick={() => toggleSort("pacing")}
                  className="inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ outlineColor: ACCENT }}
                >
                  Pacing
                  <SortIcon active={sortKey === "pacing"} dir={sortDir} />
                </button>
              </th>
              <th scope="col" className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                Status
              </th>
              <th scope="col" aria-sort={ariaSortFor("ends")} className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                <button
                  type="button"
                  onClick={() => toggleSort("ends")}
                  className="inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ outlineColor: ACCENT }}
                >
                  Ends
                  <SortIcon active={sortKey === "ends"} dir={sortDir} />
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((flight) => {
              const isPinned = pinnedId === flight.id;
              return (
                <tr
                  key={flight.id}
                  className="border-b border-white/5 last:border-0 hover:bg-zinc-800/50"
                  style={isPinned ? { backgroundColor: `${ACCENT}0D` } : undefined}
                >
                  <td className={`px-3 ${cellPadY} text-sm`}>
                    <span className="flex min-w-0 items-center gap-2">
                      <button
                        type="button"
                        aria-pressed={isPinned}
                        aria-label={`${isPinned ? "Unpin" : "Pin"} ${flight.name}`}
                        onClick={() => onTogglePin(flight.id)}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2"
                        style={{ outlineColor: ACCENT }}
                      >
                        {isPinned ? (
                          <Pin className="h-3.5 w-3.5" style={{ color: "#FDBA74" }} aria-hidden="true" />
                        ) : (
                          <PinOff className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                        )}
                      </button>
                      <span className="block min-w-0 truncate font-medium text-zinc-50">{flight.name}</span>
                    </span>
                  </td>
                  <td className={`px-3 ${cellPadY} text-sm text-zinc-300`}>
                    <span className="block min-w-0 truncate font-normal">{channelLabel(flight.channel)}</span>
                  </td>
                  <td className={`whitespace-nowrap px-3 ${cellPadY} text-right text-sm font-medium tabular-nums text-zinc-50`}>
                    {formatCurrency(flight.budget)}
                  </td>
                  <td className={`whitespace-nowrap px-3 ${cellPadY} text-right text-sm font-normal tabular-nums text-zinc-300`}>
                    {formatCurrency(flight.spent)}
                  </td>
                  <td className={`px-3 ${cellPadY} text-sm`}>
                    <PacingBadge pacing={flight.pacing} />
                  </td>
                  <td className={`px-3 ${cellPadY} text-sm`}>
                    <StatusBadge status={flight.status} />
                  </td>
                  <td className={`whitespace-nowrap px-3 ${cellPadY} text-sm font-normal tabular-nums text-zinc-300`}>
                    {WEEKS[flight.weekEnd - 1]?.label}
                  </td>
                </tr>
              );
            })}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-sm font-normal text-zinc-400">
                  No flights match this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { CHANNELS, WEEKS, type Flight } from "../lib/data";
import { formatCurrency } from "../lib/format";
import { PacingBadge, StatusBadge } from "./Badge";

const ACCENT = "#F97316";

function channelLabel(id: Flight["channel"]): string {
  return CHANNELS.find((c) => c.id === id)?.label ?? id;
}

// Default-collapsed, width-reclaiming when closed: this component renders
// nothing (zero width, zero DOM) until `open` is true, rather than always
// mounting a 3rd permanent column — the app shell stays a 2-pane layout
// (nav + main) with this as an overlay, never a persistent 3-pane split.
export function DetailDrawer({
  open,
  flight,
  onClose,
}: {
  open: boolean;
  flight: Flight | null;
  onClose: () => void;
}) {
  if (!open || !flight) return null;
  return <DetailDrawerPanel flight={flight} onClose={onClose} />;
}

function DetailDrawerPanel({ flight, onClose }: { flight: Flight; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const maxWeekly = Math.max(1, ...flight.weekly.map((w) => w.amount));

  useEffect(() => {
    const id = requestAnimationFrame(() => closeRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, []);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close flight detail"
        onClick={onClose}
        className="fixed inset-0 bg-black/50"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Flight detail: ${flight.name}`}
        onKeyDown={handleKeyDown}
        className="relative flex h-full w-full max-w-sm flex-col overflow-y-auto border-l border-white/10 bg-zinc-950 p-5 shadow-xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">{channelLabel(flight.channel)}</p>
            <p className="mt-1 line-clamp-2 text-lg font-semibold text-zinc-50">{flight.name}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close flight detail"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/10 text-zinc-400 hover:bg-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ outlineColor: ACCENT }}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <StatusBadge status={flight.status} />
          <PacingBadge pacing={flight.pacing} />
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3">
          <div>
            <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Owner</dt>
            <dd className="mt-1 block w-full truncate text-sm font-medium text-zinc-50">{flight.owner}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Flight window</dt>
            <dd className="mt-1 whitespace-nowrap text-sm font-medium tabular-nums text-zinc-50">
              {WEEKS[flight.weekStart - 1]?.label} – {WEEKS[flight.weekEnd - 1]?.label}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Budget</dt>
            <dd className="mt-1 whitespace-nowrap text-sm font-medium tabular-nums text-zinc-50">{formatCurrency(flight.budget)}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Spent to date</dt>
            <dd className="mt-1 whitespace-nowrap text-sm font-medium tabular-nums text-zinc-50">{formatCurrency(flight.spent)}</dd>
          </div>
        </dl>

        <p className="mt-5 text-xs font-medium uppercase tracking-wide text-zinc-400">Next milestone</p>
        <p className="mt-1 text-sm font-normal text-zinc-300">{flight.milestone}</p>

        <p className="mt-6 text-xs font-medium uppercase tracking-wide text-zinc-400">Weekly spend</p>
        <div className="mt-3 flex items-end gap-1" style={{ height: "96px" }}>
          {flight.weekly.map((point) => {
            const heightPct = Math.round((point.amount / maxWeekly) * 10000) / 100;
            return (
              <div key={point.week} className="flex flex-1 flex-col items-center justify-end gap-1" title={`Week of ${WEEKS[point.week - 1]?.label}`}>
                <div
                  className="w-full rounded-sm"
                  style={{ height: `${Math.max(heightPct, 2)}%`, backgroundColor: point.amount > 0 ? ACCENT : "rgba(255,255,255,0.1)" }}
                />
                {flight.weekly.length <= 6 && (
                  <span className="whitespace-nowrap text-[9px] font-normal text-zinc-400">{WEEKS[point.week - 1]?.label}</span>
                )}
              </div>
            );
          })}
        </div>
        <p className="mt-3 whitespace-nowrap text-xs font-normal tabular-nums text-zinc-400">
          {formatCurrency(flight.spent)} spent across {flight.weekly.length} {flight.weekly.length === 1 ? "week" : "weeks"}
        </p>
      </div>
    </div>
  );
}

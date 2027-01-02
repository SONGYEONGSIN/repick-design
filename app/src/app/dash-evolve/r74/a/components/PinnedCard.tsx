"use client";

import { forwardRef } from "react";
import { Building2, User, Wallet, Flag, PanelRightOpen } from "lucide-react";
import { CHANNELS, type Flight } from "../lib/data";
import { formatCurrency } from "../lib/format";
import { PacingBadge, StatusBadge } from "./Badge";

const ACCENT = "#F97316";

function channelLabel(id: Flight["channel"]): string {
  return CHANNELS.find((c) => c.id === id)?.label ?? id;
}

// Pin is an independent, narrowly-scoped axis: clicking a flight bar or a
// table row's pin icon updates ONLY this card (plus a thin highlight on the
// bar/row itself) — it never recomputes the timeline or the table's own
// data. Hover/focus on a bar is a *different* state entirely (see
// Timeline's `hoverId`), which this card never reads.
export const PinnedCard = forwardRef<HTMLButtonElement, { flight: Flight | null; onOpenDetail: () => void }>(
  function PinnedCard({ flight, onOpenDetail }, ref) {
    return (
      <section aria-labelledby="pinned-heading" className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="pinned-heading" className="text-sm font-medium text-zinc-50">
            Pinned flight
          </h2>
          {flight && <StatusBadge status={flight.status} />}
        </div>

        {!flight ? (
          <p className="mt-4 text-sm font-normal text-zinc-400">
            Click a flight bar on the schedule, or a flight&rsquo;s pin icon in the table, to keep its detail here.
          </p>
        ) : (
          <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <p className="line-clamp-2 min-w-0 text-base font-semibold text-zinc-50 lg:w-56 lg:shrink-0">{flight.name}</p>

            <dl className="grid min-w-0 grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4 lg:flex-1">
              <div>
                <dt className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                  <Building2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                  Channel
                </dt>
                <dd className="mt-1 block w-full truncate text-sm font-medium text-zinc-50">{channelLabel(flight.channel)}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                  <User className="h-3 w-3 shrink-0" aria-hidden="true" />
                  Owner
                </dt>
                <dd className="mt-1 block w-full truncate text-sm font-medium text-zinc-50">{flight.owner}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                  <Wallet className="h-3 w-3 shrink-0" aria-hidden="true" />
                  Budget
                </dt>
                <dd className="mt-1 whitespace-nowrap text-sm font-medium tabular-nums text-zinc-50">
                  {formatCurrency(flight.spent)} <span className="font-normal text-zinc-400">/ {formatCurrency(flight.budget)}</span>
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                  <Flag className="h-3 w-3 shrink-0" aria-hidden="true" />
                  Pacing
                </dt>
                <dd className="mt-1">
                  <PacingBadge pacing={flight.pacing} />
                </dd>
              </div>
            </dl>

            <div className="flex min-w-0 flex-col gap-3 lg:w-64 lg:shrink-0">
              <p className="text-xs font-normal text-zinc-400">{flight.milestone}</p>
              <button
                ref={ref}
                type="button"
                onClick={onOpenDetail}
                className="inline-flex h-9 w-fit items-center gap-2 rounded-lg border px-3 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ borderColor: `${ACCENT}4D`, color: "#FDBA74", outlineColor: ACCENT }}
              >
                <PanelRightOpen className="h-3.5 w-3.5" aria-hidden="true" />
                View full detail
              </button>
            </div>
          </div>
        )}
      </section>
    );
  }
);

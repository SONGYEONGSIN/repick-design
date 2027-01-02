"use client";

import { ArrowDown, ArrowUp, Layers, Server, CreditCard, TrendingUp, Database, Smartphone, Search } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { TEAMS, TEAM_HISTORY, GRAND_TOTAL, GRAND_DELTA_PCT, formatCompactUSD, formatPct, teamTotal, teamPriorTotal } from "../data";
import { Sparkline } from "./Sparkline";

const TEAM_ICON: Record<string, LucideIcon> = {
  platform: Server,
  payments: CreditCard,
  growth: TrendingUp,
  data: Database,
  mobile: Smartphone,
  search: Search,
};

function DeltaTag({ pct }: { pct: number }) {
  // A smaller bill is the good outcome here, so a decrease gets the accent; an increase (the more
  // common case as usage grows) stays neutral rather than borrowing the "over budget" warning tone.
  const decreased = pct < 0;
  const Icon = decreased ? ArrowDown : ArrowUp;
  return (
    <span className={`inline-flex flex-shrink-0 items-center gap-0.5 text-xs font-medium tabular-nums ${decreased ? "text-emerald-700" : "text-zinc-600"}`}>
      <Icon className="h-3 w-3" aria-hidden="true" />
      {formatPct(Math.abs(pct))}
    </span>
  );
}

export function CostCenterRail({
  focusedTeamId,
  onSelect,
}: {
  focusedTeamId: string | null;
  onSelect: (teamId: string | null) => void;
}) {
  return (
    <nav aria-label="Cost centers" className="min-w-0 lg:w-[320px] lg:flex-shrink-0">
      <h2 className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
        Cost centers
      </h2>
      <ul className="space-y-1.5">
        <li>
          <button
            type="button"
            aria-current={focusedTeamId === null ? "true" : undefined}
            onClick={() => onSelect(null)}
            className={`flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
              focusedTeamId === null
                ? "border-emerald-600 bg-emerald-50"
                : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50"
            }`}
          >
            <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-zinc-900">All cost centers</span>
              <span className="mt-0.5 flex flex-wrap items-center gap-2">
                <span className="flex-shrink-0 text-sm font-semibold tabular-nums text-zinc-900">{formatCompactUSD(GRAND_TOTAL)}</span>
                <DeltaTag pct={GRAND_DELTA_PCT} />
              </span>
            </span>
          </button>
        </li>
        {TEAMS.map((team) => {
          const Icon = TEAM_ICON[team.id];
          const amount = teamTotal(team.id);
          const prior = teamPriorTotal(team.id);
          const deltaPct = ((amount - prior) / prior) * 100;
          const active = focusedTeamId === team.id;
          return (
            <li key={team.id}>
              <button
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => onSelect(active ? null : team.id)}
                className={`flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                  active
                    ? "border-emerald-600 bg-emerald-50"
                    : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50"
                }`}
              >
                <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-zinc-900">{team.name}</span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-2">
                    <span className="flex-shrink-0 text-sm font-semibold tabular-nums text-zinc-900">{formatCompactUSD(amount)}</span>
                    <DeltaTag pct={deltaPct} />
                  </span>
                </span>
                <Sparkline values={TEAM_HISTORY[team.id]} />
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

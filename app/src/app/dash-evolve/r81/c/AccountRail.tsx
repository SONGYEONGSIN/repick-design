"use client";

import { AlertTriangle, CircleCheck, Eye } from "lucide-react";
import { ACCOUNTS, arrAtRisk, healthScore, riskTierOf, type RiskTier } from "./data";
import { formatCurrencyCompact } from "./format";
import { FOCUS_RING, FilterChip } from "./ui";

const TIER_OPTIONS: { value: RiskTier | "all"; label: string }[] = [
  { value: "all", label: "All tiers" },
  { value: "critical", label: "Critical" },
  { value: "watch", label: "Watch" },
  { value: "healthy", label: "Healthy" },
];

const TIER_ICON: Record<RiskTier, typeof AlertTriangle> = {
  critical: AlertTriangle,
  watch: Eye,
  healthy: CircleCheck,
};

const TIER_DOT: Record<RiskTier, string> = {
  critical: "bg-rose-600",
  watch: "bg-amber-600",
  healthy: "bg-emerald-600",
};

const TIER_TEXT: Record<RiskTier, string> = {
  critical: "text-rose-700",
  watch: "text-amber-700",
  healthy: "text-emerald-700",
};

/**
 * The auxiliary rail — "the book of business this report draws from". It is deliberately
 * subordinate to the report column (no dominant chart of its own, no table): a tier filter plus a
 * plain switch-list, so the shell's full viewport width is put to real use without the macro shape
 * becoming a split dashboard.
 */
export function AccountRail({
  selectedId,
  onSelect,
  tierFilter,
  onTierFilterChange,
}: {
  selectedId: string;
  onSelect: (id: string) => void;
  tierFilter: RiskTier | "all";
  onTierFilterChange: (tier: RiskTier | "all") => void;
}) {
  const rows = ACCOUNTS.map((a) => ({ account: a, score: healthScore(a), tier: riskTierOf(healthScore(a)) })).filter(
    (r) => tierFilter === "all" || r.tier === tierFilter,
  );

  const counts: Record<RiskTier, number> = { critical: 0, watch: 0, healthy: 0 };
  for (const a of ACCOUNTS) counts[riskTierOf(healthScore(a))]++;

  return (
    <div className="flex h-full w-full min-w-0 flex-col">
      <div className="px-4 pb-3 pt-5">
        <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">Book of business</p>
        <p className="mt-1 text-sm text-zinc-600">
          {ACCOUNTS.length} accounts · {counts.critical} critical · {counts.watch} watch
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 px-4 pb-3" role="group" aria-label="Filter accounts by risk tier">
        {TIER_OPTIONS.map((opt) => (
          <FilterChip key={opt.value} selected={tierFilter === opt.value} onClick={() => onTierFilterChange(opt.value)}>
            {opt.label}
          </FilterChip>
        ))}
      </div>

      <ul role="list" aria-label="Accounts" className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2.5 pb-4">
        {rows.length === 0 && (
          <li className="px-2.5 py-6 text-center text-sm text-zinc-500">No accounts in this tier.</li>
        )}
        {rows.map(({ account, score, tier }) => {
          const Icon = TIER_ICON[tier];
          const selected = account.id === selectedId;
          return (
            <li key={account.id}>
              <button
                type="button"
                aria-current={selected ? "true" : undefined}
                onClick={() => onSelect(account.id)}
                className={`flex w-full min-w-0 items-center gap-2.5 rounded-lg border px-2.5 py-2.5 text-left transition-colors duration-150 ${FOCUS_RING} ${
                  selected ? "border-violet-700 bg-white" : "border-transparent bg-white hover:border-zinc-200 hover:bg-zinc-50"
                }`}
              >
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${TIER_DOT[tier]}`} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className={`block truncate text-sm ${selected ? "font-bold text-zinc-900" : "font-medium text-zinc-700"}`}>
                    {account.name}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-500">
                    <Icon className={`h-3 w-3 shrink-0 ${TIER_TEXT[tier]}`} aria-hidden="true" />
                    <span className="truncate">
                      {account.segment} · {formatCurrencyCompact(arrAtRisk(account))} at risk
                    </span>
                  </span>
                </span>
                <span
                  className="shrink-0 text-sm font-bold tabular-nums text-zinc-900"
                  style={{ fontFamily: "var(--font-display-grotesk)" }}
                >
                  {score}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

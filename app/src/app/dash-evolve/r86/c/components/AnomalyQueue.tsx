"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, ArrowDownRight, ArrowUpDown, ArrowUpRight, Check, Search } from "lucide-react";
import type { Anomaly, AnomalyStatus } from "../lib/data";
import { formatSignedCurrency, STATUS_LABEL } from "../lib/data";
import { BORDER, FOCUS, HOVER_ROW, TEXT_AUX, TEXT_PRIMARY, TRANSITION, cx } from "../lib/tokens";
import { Badge, CardHead } from "./ui";

type SortKey = "date" | "delta";
type FilterKey = "all" | AnomalyStatus;

const FILTER_OPTIONS: { id: FilterKey; label: string }[] = [
  { id: "all", label: "All statuses" },
  { id: "open", label: "Open" },
  { id: "investigating", label: "Investigating" },
  { id: "resolved", label: "Resolved" },
];

export function DeltaTag({ cents }: { cents: number }) {
  const over = cents >= 0;
  const Icon = over ? ArrowUpRight : ArrowDownRight;
  return (
    <span className="inline-flex items-center gap-1 text-[13px] font-medium tabular-nums text-rose-300">
      <Icon size={13} aria-hidden="true" className="shrink-0" />
      {formatSignedCurrency(cents, 0)}
    </span>
  );
}

export function StatusTag({ status }: { status: AnomalyStatus }) {
  if (status === "open") {
    return (
      <Badge Icon={AlertTriangle} className="border-rose-500/30 bg-rose-500/10 text-rose-300">
        {STATUS_LABEL.open}
      </Badge>
    );
  }
  if (status === "investigating") {
    return (
      <Badge Icon={Search} className="text-zinc-300">
        {STATUS_LABEL.investigating}
      </Badge>
    );
  }
  return (
    <Badge Icon={Check} className="text-zinc-300">
      {STATUS_LABEL.resolved}
    </Badge>
  );
}

export function AnomalyQueue({
  anomalies,
  pinnedAnomalyId,
  onPinAnomaly,
}: {
  anomalies: Anomaly[];
  pinnedAnomalyId: string | null;
  onPinAnomaly: (id: string) => void;
}) {
  const [sortBy, setSortBy] = useState<SortKey>("date");
  const [filterBy, setFilterBy] = useState<FilterKey>("all");

  const rows = useMemo(() => {
    const filtered = filterBy === "all" ? anomalies : anomalies.filter((a) => a.status === filterBy);
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === "delta") return Math.abs(b.deltaCents) - Math.abs(a.deltaCents);
      return b.dayIndex - a.dayIndex; // most recent first
    });
    return sorted;
  }, [anomalies, filterBy, sortBy]);

  return (
    <div className="flex flex-col gap-3">
      <CardHead
        id="anomaly-queue-heading"
        title="Flagged queue"
        hint="Every payout currently outside the expected margin/fee calculation, across the full window."
        action={
          <button
            type="button"
            onClick={() => setSortBy((s) => (s === "date" ? "delta" : "date"))}
            className={cx("inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium", BORDER, "bg-white/[0.04] text-zinc-300 hover:text-zinc-50", TRANSITION, FOCUS)}
            aria-label={`Sort: ${sortBy === "date" ? "Most recent" : "Largest delta"} — activate to sort by ${sortBy === "date" ? "largest delta" : "most recent"} instead`}
          >
            <ArrowUpDown size={13} aria-hidden="true" />
            {sortBy === "date" ? "Most recent" : "Largest delta"}
          </button>
        }
      />

      <label className="flex items-center gap-2 text-xs font-medium text-zinc-300">
        <span className={cx("shrink-0", TEXT_AUX)}>Filter</span>
        <select
          value={filterBy}
          onChange={(e) => setFilterBy(e.target.value as FilterKey)}
          className={cx("h-9 min-w-0 flex-1 rounded-lg border bg-white/[0.04] px-2 text-xs font-medium text-zinc-50", BORDER, FOCUS)}
        >
          {FILTER_OPTIONS.map((opt) => (
            <option key={opt.id} value={opt.id} className="bg-zinc-900 text-zinc-50">
              {opt.label}
            </option>
          ))}
        </select>
      </label>

      <p className={cx("text-[11px] font-normal", TEXT_AUX)} aria-live="polite">
        Showing {rows.length} of {anomalies.length} flagged payouts
      </p>

      <ul aria-labelledby="anomaly-queue-heading" className="flex max-h-[360px] flex-col gap-1.5 overflow-y-auto pr-0.5">
        {rows.length === 0 && (
          <li className={cx("rounded-xl border border-dashed px-3 py-6 text-center text-xs font-normal", BORDER, TEXT_AUX)}>No flagged payouts match this filter.</li>
        )}
        {rows.map((a) => {
          const isPinned = a.id === pinnedAnomalyId;
          return (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => onPinAnomaly(a.id)}
                aria-current={isPinned ? "true" : undefined}
                className={cx(
                  "flex w-full min-w-0 items-center gap-3 rounded-xl border px-3 py-2.5 text-left",
                  TRANSITION,
                  FOCUS,
                  isPinned ? "border-rose-400/50 bg-rose-500/10" : cx(BORDER, "bg-white/[0.02]", HOVER_ROW),
                )}
              >
                <div className="min-w-0 flex-1">
                  <p className={cx("whitespace-nowrap text-sm font-medium", TEXT_PRIMARY)}>{a.dateLabel}</p>
                  <p className={cx("truncate text-[11px] font-normal", TEXT_AUX)}>{a.batchId}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <DeltaTag cents={a.deltaCents} />
                  <StatusTag status={a.status} />
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

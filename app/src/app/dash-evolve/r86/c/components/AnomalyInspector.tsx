"use client";

import { ArrowDownRight, ArrowUpRight, Calendar, Crosshair, Hash, Scale, UserRound } from "lucide-react";
import type { Anomaly } from "../lib/data";
import { formatSignedCurrency, initialsOf, NEXT_STATUS } from "../lib/data";
import { BORDER, FOCUS, TEXT_AUX, TEXT_PRIMARY, TEXT_SECONDARY, TRANSITION, cx } from "../lib/tokens";
import { CardHead, EmptyState, InitialsAvatar } from "./ui";
import { StatusTag } from "./AnomalyQueue";

/**
 * The single resolved-object consumer in the selection chain: the chart and the queue list only
 * ever receive `pinnedAnomalyId` (a raw string) so they can self-highlight; this panel is the one
 * place the fully-resolved `Anomaly` record is threaded to, per the round's selection architecture.
 */
export function AnomalyInspector({ anomaly, onAdvanceStatus }: { anomaly: Anomaly | null; onAdvanceStatus: (id: string) => void }) {
  if (!anomaly) {
    return (
      <div className="flex flex-col gap-3">
        <CardHead title="Case detail" hint="Select a flagged payout from the chart or the queue to inspect it." />
        <EmptyState
          Icon={Crosshair}
          title="Nothing pinned yet"
          body="Click a marked point on the chart, or a row in the queue, to see expected vs. actual totals and triage status here."
        />
      </div>
    );
  }

  const next = NEXT_STATUS[anomaly.status];
  const DirectionIcon = anomaly.direction === "over" ? ArrowUpRight : ArrowDownRight;

  return (
    <div className="flex flex-col gap-3" aria-live="polite">
      <CardHead title="Case detail" hint={`${anomaly.dateLabel} · ${anomaly.batchId}`} action={<StatusTag status={anomaly.status} />} />

      <dl className="divide-y divide-white/10">
        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className={cx("flex items-center gap-1.5 text-xs font-medium", TEXT_AUX)}>
            <Calendar size={13} aria-hidden="true" />
            Date
          </dt>
          <dd className={cx("whitespace-nowrap text-sm font-medium tabular-nums", TEXT_PRIMARY)}>{anomaly.dateLabel}</dd>
        </div>

        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className={cx("flex items-center gap-1.5 text-xs font-medium", TEXT_AUX)}>
            <Hash size={13} aria-hidden="true" />
            Batch
          </dt>
          <dd className={cx("whitespace-nowrap text-sm font-medium tabular-nums", TEXT_PRIMARY)}>{anomaly.batchId}</dd>
        </div>

        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className={cx("flex items-center gap-1.5 text-xs font-medium", TEXT_AUX)}>
            <Scale size={13} aria-hidden="true" />
            Delta from expected
          </dt>
          <dd className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold tabular-nums text-rose-300">
            <DirectionIcon size={14} aria-hidden="true" />
            {formatSignedCurrency(anomaly.deltaCents, 0)}
            <span className={cx("text-xs font-normal", TEXT_AUX)}>({anomaly.direction === "over" ? "overpaid" : "underpaid"})</span>
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className={cx("flex items-center gap-1.5 text-xs font-medium", TEXT_AUX)}>
            <UserRound size={13} aria-hidden="true" />
            Flagged by
          </dt>
          <dd className="flex items-center gap-2">
            <InitialsAvatar initials={initialsOf(anomaly.flaggedBy)} size={22} />
            <span className={cx("whitespace-nowrap text-sm font-medium", TEXT_PRIMARY)}>{anomaly.flaggedBy}</span>
          </dd>
        </div>
      </dl>

      <div>
        <p className={cx("text-[11px] font-medium uppercase tracking-[0.08em]", TEXT_AUX)}>Investigator note</p>
        <p className={cx("mt-1 text-sm font-normal leading-relaxed", TEXT_SECONDARY)}>{anomaly.note}</p>
      </div>

      {anomaly.status === "resolved" ? (
        <p className={cx("rounded-lg border px-3 py-2 text-xs font-medium", BORDER, "bg-white/[0.03] text-zinc-300")}>
          Resolved in {anomaly.resolvedInDays} day{anomaly.resolvedInDays === 1 ? "" : "s"}.
        </p>
      ) : (
        next && (
          <button
            type="button"
            onClick={() => onAdvanceStatus(anomaly.id)}
            className={cx("inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-zinc-50 text-sm font-semibold text-zinc-900 hover:bg-white", TRANSITION, FOCUS)}
          >
            {next === "investigating" ? "Start investigating" : "Mark resolved"}
          </button>
        )
      )}
    </div>
  );
}

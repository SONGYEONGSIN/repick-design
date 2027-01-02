"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { AlertTriangle, CheckCircle2, Clock3, PackageCheck, ShieldAlert, Wallet, X } from "lucide-react";
import type { Batch } from "../lib/data";
import { formatMoneyCents, formatShortDate, netCents, STATUS_LABEL } from "../lib/data";
import { ACCENT_SURFACE, ACCENT_TEXT_STRONG, FOCUS, NUM, STATUS_DISPUTED, STATUS_PENDING, STATUS_SETTLED, TEXT_AUX, TEXT_PRIMARY, TEXT_SECONDARY, cx } from "../lib/tokens";
import { InitialsAvatar, Progress, Tabs } from "./ui";

const STATUS_ICON = { settled: CheckCircle2, pending: Clock3, disputed: AlertTriangle } as const;
const STATUS_BADGE_CLASS = { settled: STATUS_SETTLED, pending: STATUS_PENDING, disputed: STATUS_DISPUTED } as const;

function timelineFor(b: Batch): { label: string; detail: string; Icon: typeof PackageCheck }[] {
  const base: { label: string; detail: string; Icon: typeof PackageCheck }[] = [
    { label: `Batch opened — ${formatShortDate(b.batchDate)}`, detail: `${b.items} order line items rolled up for ${b.seller}.`, Icon: PackageCheck },
    { label: "Platform fees calculated", detail: `${formatMoneyCents(b.feesCents)} in platform fees applied against gross sales.`, Icon: Wallet },
  ];
  if (b.refundCents > 0) {
    base.push({ label: "Refunds / chargebacks deducted", detail: `${formatMoneyCents(b.refundCents)} netted out before payout.`, Icon: ShieldAlert });
  }
  if (b.status === "settled") {
    base.push({ label: "Batch settled", detail: `Net payout of ${formatMoneyCents(netCents(b))} released after ${b.settlementHours ?? "—"} hours of review.`, Icon: CheckCircle2 });
  } else if (b.status === "pending") {
    base.push({ label: "Awaiting ops review", detail: "Held for manual reconciliation check before release.", Icon: Clock3 });
  } else {
    base.push({ label: "Flagged as disputed", detail: "Seller has contested a fee or refund line on this batch — payout held.", Icon: AlertTriangle });
  }
  return base;
}

export function BatchInspector({ batch, onClose, triggerRef }: { batch: Batch | null; onClose: () => void; triggerRef?: RefObject<HTMLElement | null> }) {
  const [tab, setTab] = useState<"breakdown" | "timeline">("breakdown");
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = batch != null;

  // Reset to the Breakdown tab whenever the panel transitions from closed to
  // open. Adjusted during render via a state-mirror (not a ref -- this
  // repo's lint config also forbids reading/writing ref.current during
  // render) and not inside an effect, per React's own "adjust state during
  // render" guidance -- the focus/keydown wiring below stays in an effect
  // since those are genuine external-system syncs.
  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open && tab !== "breakdown") setTab("breakdown");
  }

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open || !triggerRef?.current) return;
    triggerRef.current.focus();
  }, [open, triggerRef]);

  if (!batch) return null;

  const net = netCents(batch);
  const StatusIcon = STATUS_ICON[batch.status];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" tabIndex={-1} aria-label="Close batch inspector" onClick={onClose} className="fixed inset-0 bg-zinc-900/40" />
      <div role="dialog" aria-modal="true" aria-labelledby="inspector-title" className="relative flex h-full w-full max-w-md flex-col border-l border-zinc-200 bg-white shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-zinc-200 p-5">
          <div className="flex min-w-0 items-center gap-3">
            <InitialsAvatar initials={batch.initials} size={40} tone="accent" />
            <div className="min-w-0">
              <h2 id="inspector-title" className={cx("truncate text-sm font-semibold", TEXT_PRIMARY)}>
                {batch.seller}
              </h2>
              <p className={cx("mt-0.5 font-mono text-xs", NUM, TEXT_AUX)}>
                {batch.id} · {formatShortDate(batch.batchDate)}
              </p>
            </div>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close batch inspector" className={cx("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900", FOCUS)}>
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 pt-4">
          <span className={cx("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium", STATUS_BADGE_CLASS[batch.status])}>
            <StatusIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {STATUS_LABEL[batch.status]}
          </span>
          <p className={cx("mt-3 text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_AUX)}>Net payout</p>
          <p className={cx("text-2xl font-semibold leading-tight", NUM, ACCENT_TEXT_STRONG)}>{formatMoneyCents(net)}</p>
        </div>

        <div className="mt-4 px-5">
          <Tabs idBase="inspector" tabs={[{ id: "breakdown", label: "Breakdown" }, { id: "timeline", label: "Timeline" }]} activeId={tab} onChange={(id) => setTab(id as "breakdown" | "timeline")} />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {tab === "breakdown" ? (
            <div role="tabpanel" id="inspector-panel-breakdown" aria-labelledby="inspector-tab-breakdown" className="space-y-4">
              <div className={cx("rounded-xl border border-zinc-200 p-3", ACCENT_SURFACE)}>
                <div className="flex items-center justify-between text-sm">
                  <span className={cx("font-medium", TEXT_SECONDARY)}>Gross sales</span>
                  <span className={cx("font-semibold", NUM, TEXT_PRIMARY)}>{formatMoneyCents(batch.grossCents)}</span>
                </div>
              </div>
              <Progress label="Platform fees" valuePct={(batch.feesCents / batch.grossCents) * 100} detail={`${formatMoneyCents(batch.feesCents)} (${((batch.feesCents / batch.grossCents) * 100).toFixed(1)}%)`} />
              <Progress label="Refunds / chargebacks" valuePct={(batch.refundCents / batch.grossCents) * 100} detail={`${formatMoneyCents(batch.refundCents)} (${((batch.refundCents / batch.grossCents) * 100).toFixed(1)}%)`} />
              <Progress label="Net to seller" valuePct={(net / batch.grossCents) * 100} detail={`${formatMoneyCents(net)} (${((net / batch.grossCents) * 100).toFixed(1)}%)`} />
              <div className="rounded-xl border border-zinc-200 p-3">
                <p className={cx("text-xs font-medium", TEXT_SECONDARY)}>{batch.items} order line items in this batch.</p>
                <p className={cx("mt-1 text-xs font-normal leading-relaxed", TEXT_AUX)}>
                  Gross sales minus platform fees minus refunds/chargebacks equals the net payout shown above — the three progress bars always sum to 100% of gross.
                </p>
              </div>
            </div>
          ) : (
            <div role="tabpanel" id="inspector-panel-timeline" aria-labelledby="inspector-tab-timeline">
              <ol className="space-y-4">
                {timelineFor(batch).map((step, i) => {
                  const Icon = step.Icon;
                  return (
                    <li key={i} className="flex gap-3">
                      <span className={cx("flex h-7 w-7 shrink-0 items-center justify-center rounded-full", ACCENT_SURFACE, ACCENT_TEXT_STRONG)}>
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 pt-0.5">
                        <p className={cx("text-sm font-medium", TEXT_PRIMARY)}>{step.label}</p>
                        <p className={cx("mt-0.5 text-xs font-normal leading-relaxed", TEXT_AUX)}>{step.detail}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

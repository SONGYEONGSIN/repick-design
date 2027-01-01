"use client";

import { AlertTriangle, Check, MessageCircleQuestion, X } from "lucide-react";
import { AuditLogTable } from "./AuditLogTable";
import { FOCUS_RING, StageBadge, StatusBadge, StepRow, TierTag } from "./ui";
import { riskTier, type Application, type DecisionAction } from "../lib/data";

function FactRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-500">{label}</p>
      <p className="mt-0.5 truncate text-sm font-medium text-zinc-900">{value}</p>
    </div>
  );
}

/**
 * Full detail for exactly one application. Everything here is scoped to the
 * `application` prop — giving `AuditLogTable` a `key={application.id}` means
 * its own sort/filter state resets cleanly on every selection change instead
 * of silently carrying over (e.g. a sort direction left on from the
 * previous application).
 */
export function DetailPanel({ application, onDecide }: { application: Application; onDecide: (id: string, action: DecisionAction) => void }) {
  const resolved = application.status === "approved" || application.status === "rejected";
  const catalogPct = Math.round((application.catalogReviewed / application.catalogTotal) * 100);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-zinc-900">{application.sellerName}</h2>
              <span className="font-mono text-xs font-normal tabular-nums text-zinc-500">{application.id}</span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <StatusBadge status={application.status} />
              <StageBadge stage={application.stage} />
              <TierTag tier={riskTier(application.riskScore)} score={application.riskScore} />
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <FactRow label="Category" value={application.category} />
          <FactRow label="Submitted" value={application.submittedLabel} />
          <FactRow label="Reviewer" value={application.reviewer} />
          <FactRow
            label={resolved ? "Decision time" : "SLA"}
            value={
              resolved ? (
                <span className="tabular-nums">{application.decisionHours}h to decide</span>
              ) : application.slaHoursRemaining !== null && application.slaHoursRemaining < 0 ? (
                <span className="tabular-nums text-violet-700">{Math.abs(application.slaHoursRemaining)}h overdue</span>
              ) : (
                <span className="tabular-nums">{application.slaHoursRemaining}h left</span>
              )
            }
          />
        </div>

        <div className="mt-5 rounded-lg border border-zinc-200 p-3.5">
          <h3 className="text-sm font-semibold text-zinc-900">Verification checklist</h3>
          <div className="mt-1 divide-y divide-zinc-100">
            <StepRow label="Identity document" state={application.identity} />
            <StepRow label="Banking details" state={application.banking} />
            <div className="flex items-center justify-between gap-2 py-1.5">
              <span className="text-sm font-normal text-zinc-700">Catalog sample</span>
              <span className="flex items-center gap-2">
                <span className="h-1.5 w-20 overflow-hidden rounded-full bg-zinc-100" role="progressbar" aria-valuenow={catalogPct} aria-valuemin={0} aria-valuemax={100} aria-label="Catalog sample reviewed">
                  <span className="block h-full rounded-full bg-violet-600" style={{ width: `${catalogPct}%` }} />
                </span>
                <span className="text-xs font-medium tabular-nums text-zinc-700">
                  {application.catalogReviewed}/{application.catalogTotal}
                </span>
              </span>
            </div>
          </div>
        </div>

        {application.flags.length > 0 && (
          <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50 p-3.5">
            <h3 className="text-sm font-semibold text-zinc-900">Flags</h3>
            <ul className="mt-2 flex flex-col gap-2">
              {application.flags.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-sm font-normal text-zinc-700">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-700" aria-hidden="true" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {resolved ? (
            <p className="text-xs font-normal text-zinc-500">This application is resolved — see the audit log below for the full decision history.</p>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onDecide(application.id, "approve")}
                className={`flex h-9 items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 text-sm font-semibold text-white hover:bg-violet-700 ${FOCUS_RING}`}
              >
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Approve
              </button>
              <button
                type="button"
                onClick={() => onDecide(application.id, "request_info")}
                className={`flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 px-3.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 ${FOCUS_RING}`}
              >
                <MessageCircleQuestion className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Request info
              </button>
              <button
                type="button"
                onClick={() => onDecide(application.id, "reject")}
                className={`flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 px-3.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 ${FOCUS_RING}`}
              >
                <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Reject
              </button>
            </>
          )}
        </div>

        <div className="mt-6 border-t border-zinc-200 pt-4">
          <AuditLogTable key={application.id} entries={application.log} appId={application.id} />
        </div>
      </div>
    </div>
  );
}

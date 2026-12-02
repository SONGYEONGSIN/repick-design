"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  CornerDownRight,
  Gauge,
  History,
  Scale,
  ShieldAlert,
} from "lucide-react";
import {
  CATEGORY_LABEL,
  CaseItem,
  STATUS_LABEL,
  Status,
  buildTimeline,
  isBreached,
  slaDueAt,
  ANALYSTS,
} from "./data";
import { Avatar, Card, CategoryBadge, FOCUS_RING, SeverityBadge, SortIcon, StatusBadge } from "./ui";
import { formatAbsolute, formatDueIn, formatRelative, formatUSD } from "./format";

interface RightPanelProps {
  cases: CaseItem[];
  focused: CaseItem;
  onFocus: (id: string) => void;
  onUpdateStatus: (id: string, status: Status) => void;
  onUpdateAssignee: (id: string, assignee: string | null) => void;
}

type HistorySort = "recent" | "id";

function riskTone(score: number): { text: string; bar: string } {
  if (score >= 70) return { text: "text-rose-700", bar: "bg-rose-600" };
  if (score >= 40) return { text: "text-amber-700", bar: "bg-amber-500" };
  return { text: "text-emerald-700", bar: "bg-emerald-600" };
}

export function RightPanel({ cases, focused, onFocus, onUpdateStatus, onUpdateAssignee }: RightPanelProps) {
  const [historySort, setHistorySort] = useState<HistorySort>("recent");
  const [lastAction, setLastAction] = useState<string | null>(null);

  const breached = isBreached(focused);
  const risk = riskTone(focused.riskScore);
  const timeline = buildTimeline(focused);

  const customerCases = useMemo(
    () => cases.filter((c) => c.customerId === focused.customerId && c.id !== focused.id),
    [cases, focused.customerId, focused.id]
  );
  const sortedCustomerCases = useMemo(() => {
    const list = [...customerCases];
    if (historySort === "recent") {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else {
      list.sort((a, b) => a.id.localeCompare(b.id));
    }
    return list;
  }, [customerCases, historySort]);

  function act(status: Status, label: string) {
    onUpdateStatus(focused.id, status);
    setLastAction(`${focused.id} marked ${label}`);
  }

  return (
    <div className="flex min-w-0 flex-col gap-4 lg:h-full lg:overflow-y-auto">
      <p className="sr-only" aria-live="polite">
        {lastAction}
      </p>

      <Card>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-medium tabular-nums text-zinc-500">{focused.id}</p>
            <h2 className="mt-0.5 text-base font-semibold leading-snug text-zinc-900">{focused.title}</h2>
          </div>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <CategoryBadge category={focused.category} label={CATEGORY_LABEL[focused.category]} />
          <SeverityBadge severity={focused.severity} label={focused.severity} />
          <StatusBadge status={focused.status} label={STATUS_LABEL[focused.status]} />
        </div>
        <p className="mt-3 text-sm text-zinc-600">{focused.summary}</p>

        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-zinc-100 pt-4">
          <div>
            <dt className="flex items-center gap-1 text-xs text-zinc-500">
              <Gauge className="h-3.5 w-3.5" aria-hidden="true" /> Risk score
            </dt>
            <dd className={`mt-1 text-lg font-semibold tabular-nums ${risk.text}`}>
              {focused.riskScore}
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100" aria-hidden="true">
                <div className={`h-full rounded-full ${risk.bar}`} style={{ width: `${focused.riskScore}%` }} />
              </div>
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 text-xs text-zinc-500">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" /> SLA
            </dt>
            <dd className={`mt-1 text-lg font-semibold tabular-nums ${breached ? "text-rose-700" : "text-zinc-900"}`}>
              {formatDueIn(slaDueAt(focused))}
              <span className="mt-1 block text-xs font-normal text-zinc-500">
                Due {formatAbsolute(slaDueAt(focused))}
              </span>
            </dd>
          </div>
          {typeof focused.amountUsd === "number" && (
            <div>
              <dt className="text-xs text-zinc-500">Amount</dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums text-zinc-900">{formatUSD(focused.amountUsd)}</dd>
            </div>
          )}
          <div>
            <dt className="text-xs text-zinc-500">Opened</dt>
            <dd className="mt-1 text-sm text-zinc-700">{formatAbsolute(focused.createdAt)}</dd>
          </div>
        </dl>
      </Card>

      <Card>
        <h2 className="text-sm font-semibold text-zinc-900">Assignment &amp; actions</h2>
        <label className="mt-3 block">
          <span className="mb-1 block text-xs text-zinc-500">Assignee</span>
          <select
            value={focused.assignee ?? ""}
            onChange={(e) => onUpdateAssignee(focused.id, e.target.value === "" ? null : e.target.value)}
            className={`h-9 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-sm text-zinc-900 ${FOCUS_RING}`}
          >
            <option value="">Unassigned</option>
            {ANALYSTS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </label>

        <div className="mt-3 flex flex-wrap gap-2">
          {(focused.status === "open" || focused.status === "in_review") && (
            <>
              <button
                type="button"
                onClick={() => act("escalated", "escalated")}
                className={`flex h-9 items-center gap-1.5 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white hover:bg-rose-700 ${FOCUS_RING}`}
              >
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                Escalate
              </button>
              <button
                type="button"
                onClick={() => act("resolved", "resolved")}
                className={`flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700 ${FOCUS_RING}`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Resolve
              </button>
              <button
                type="button"
                onClick={() => act("snoozed", "snoozed")}
                className={`flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Snooze
              </button>
            </>
          )}
          {focused.status === "escalated" && (
            <>
              <button
                type="button"
                onClick={() => act("resolved", "resolved")}
                className={`flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700 ${FOCUS_RING}`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Resolve
              </button>
              <button
                type="button"
                onClick={() => act("snoozed", "snoozed")}
                className={`flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Snooze
              </button>
            </>
          )}
          {(focused.status === "resolved" || focused.status === "snoozed") && (
            <button
              type="button"
              onClick={() => act("open", "reopened")}
              className={`flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
            >
              <CornerDownRight className="h-3.5 w-3.5" aria-hidden="true" />
              Reopen
            </button>
          )}
        </div>
      </Card>

      <Card>
        <h2 className="text-sm font-semibold text-zinc-900">Customer</h2>
        <div className="mt-3 flex items-center gap-3">
          <Avatar seed={`tern-customer-${focused.customerId}`} name={focused.customerName} size={36} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-zinc-900">{focused.customerName}</p>
            <p className="truncate text-xs text-zinc-500">{focused.customerId}</p>
          </div>
        </div>

        {sortedCustomerCases.length > 0 ? (
          <div className="mt-4">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                {sortedCustomerCases.length} other case{sortedCustomerCases.length === 1 ? "" : "s"} on file
              </p>
            </div>
            <table className="mt-2 w-full min-w-[160px] table-fixed border-collapse text-xs">
              <caption className="sr-only">Other cases for {focused.customerName}</caption>
              <colgroup>
                <col className="w-[55%]" />
                <col className="w-[45%]" />
              </colgroup>
              <thead>
                <tr className="border-b border-zinc-100 text-left text-zinc-500">
                  <th scope="col" className="py-1.5 font-medium" aria-sort={historySort === "id" ? "ascending" : "none"}>
                    <button
                      type="button"
                      onClick={() => setHistorySort("id")}
                      className={`flex items-center gap-1 rounded ${FOCUS_RING}`}
                    >
                      Case
                      <SortIcon direction={historySort === "id" ? "asc" : "none"} />
                    </button>
                  </th>
                  <th scope="col" className="py-1.5 font-medium" aria-sort={historySort === "recent" ? "descending" : "none"}>
                    <button
                      type="button"
                      onClick={() => setHistorySort("recent")}
                      className={`flex items-center gap-1 rounded ${FOCUS_RING}`}
                    >
                      Opened
                      <SortIcon direction={historySort === "recent" ? "desc" : "none"} />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedCustomerCases.map((c) => (
                  <tr key={c.id} className="border-b border-zinc-50 last:border-0">
                    <td className="py-1.5">
                      <button
                        type="button"
                        onClick={() => onFocus(c.id)}
                        className={`block w-full truncate text-left font-medium text-teal-700 hover:underline ${FOCUS_RING}`}
                      >
                        {c.id}
                      </button>
                    </td>
                    <td className="py-1.5">
                      <span className="block w-full truncate text-zinc-600">{formatRelative(c.createdAt)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 text-xs text-zinc-500">No other cases on file for this customer.</p>
        )}
      </Card>

      <Card>
        <h2 className="flex items-center gap-1.5 text-sm font-semibold text-zinc-900">
          <History className="h-4 w-4 text-zinc-400" aria-hidden="true" />
          Activity timeline
        </h2>
        <ol className="mt-3 space-y-3">
          {timeline.map((event, i) => (
            <li key={i} className="flex gap-2.5">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-zinc-800">{event.action}</p>
                <p className="text-xs text-zinc-500">
                  {event.actor} · {formatAbsolute(event.at)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}

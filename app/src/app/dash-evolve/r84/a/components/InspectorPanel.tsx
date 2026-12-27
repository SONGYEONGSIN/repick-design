"use client";

import { useState } from "react";
import { PackageSearch, History, Link2, ArrowUpRight } from "lucide-react";
import { Avatar, DISPUTE_TYPE_META, MetaBadge, SEVERITY_META, SLA_META, STATUS_META, SegmentedControl, FOCUS_RING } from "./ui";
import { Sparkline } from "./Sparkline";
import { formatUsd } from "../lib/format";
import {
  EVENTS_BY_TICKET,
  RELATED_CASES,
  SPARKLINE_BY_TYPE,
  SPARKLINE_DAY_LABELS,
  type Ticket,
} from "../lib/data";

type InspectorTab = "details" | "timeline" | "related";

const TAB_OPTIONS: { value: InspectorTab; label: string }[] = [
  { value: "details", label: "Details" },
  { value: "timeline", label: "Timeline" },
  { value: "related", label: "Related" },
];

export function InspectorPanel({ ticket }: { ticket: Ticket }) {
  // Inspector keeps its own tab preference — resolved purely from the
  // (separately-resolved) selected ticket object passed in as a prop, and
  // never written back into the feed's selection or the queue rail's sort.
  const [tab, setTab] = useState<InspectorTab>("details");

  const typeMeta = DISPUTE_TYPE_META[ticket.type];
  const sevMeta = SEVERITY_META[ticket.severity];
  const slaMeta = SLA_META[ticket.slaState];
  const statusMeta = STATUS_META[ticket.status];
  const TypeIcon = typeMeta.icon;
  const events = EVENTS_BY_TICKET[ticket.id] ?? [];
  const related = RELATED_CASES[ticket.id] ?? [];

  return (
    <div className="flex min-w-0 flex-col rounded-xl border border-white/10 bg-zinc-900/60">
      <div className="border-b border-white/10 px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
          <TypeIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
          {typeMeta.label}
        </div>
        <p className="mt-0.5 min-w-0 truncate text-sm font-semibold text-zinc-50">{ticket.caseNumber} · {ticket.itemTitle}</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <MetaBadge label={sevMeta.label} icon={sevMeta.icon} textClass={sevMeta.textClass} bgClass={sevMeta.bgClass} />
          <MetaBadge label={`SLA: ${ticket.slaLabel}`} icon={slaMeta.icon} textClass={slaMeta.textClass} bgClass={slaMeta.bgClass} />
          <MetaBadge label={statusMeta.label} icon={statusMeta.icon} textClass={statusMeta.textClass} bgClass={statusMeta.bgClass} />
        </div>
      </div>

      <div className="border-b border-white/10 px-4 py-2.5 sm:px-5">
        <SegmentedControl label="Inspector section" options={TAB_OPTIONS} value={tab} onChange={setTab} />
      </div>

      <div className="min-w-0 flex-1 px-4 py-4 sm:px-5">
        {tab === "details" && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex min-w-0 items-center gap-2 rounded-lg border border-white/10 bg-zinc-950/40 p-3">
                <Avatar name={ticket.buyer.name} photoId={ticket.buyer.photoId} size={28} />
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Buyer</p>
                  <p className="min-w-0 truncate text-sm font-medium text-zinc-100">{ticket.buyer.name}</p>
                </div>
              </div>
              <div className="flex min-w-0 items-center gap-2 rounded-lg border border-white/10 bg-zinc-950/40 p-3">
                <Avatar name={ticket.seller.name} photoId={ticket.seller.photoId} size={28} />
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Seller</p>
                  <p className="min-w-0 truncate text-sm font-medium text-zinc-100">{ticket.seller.name}</p>
                </div>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                  <Link2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                  Order
                </dt>
                <dd className="mt-0.5 whitespace-nowrap font-medium text-zinc-100">{ticket.orderId}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Disputed amount</dt>
                <dd className="mt-0.5 whitespace-nowrap font-semibold tabular-nums text-zinc-50">{formatUsd(ticket.amountCents)}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Opened</dt>
                <dd className="mt-0.5 font-medium text-zinc-100">{ticket.openedLabel}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Escalation</dt>
                <dd className="mt-0.5 font-medium text-zinc-100">{ticket.escalated ? "Escalated to senior review" : "Not escalated"}</dd>
              </div>
            </dl>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Summary</p>
              <p className="mt-1 text-sm font-normal leading-relaxed text-zinc-300">{ticket.summary}</p>
            </div>

            <Sparkline data={SPARKLINE_BY_TYPE[ticket.type]} dayLabels={SPARKLINE_DAY_LABELS} seriesLabel={`${typeMeta.label} volume, last 14 days`} />

            <div className="flex flex-col gap-2">
              <button type="button" className={`flex h-10 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-orange-500 px-3 text-xs font-semibold text-zinc-950 hover:bg-orange-400 ${FOCUS_RING}`}>
                <PackageSearch className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Request evidence
              </button>
              <button type="button" className={`flex h-10 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-white/10 px-3 text-xs font-semibold text-zinc-200 hover:bg-white/[0.06] ${FOCUS_RING}`}>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Escalate to L2
              </button>
            </div>
          </div>
        )}

        {tab === "timeline" && (
          <div>
            {events.length === 0 ? (
              <p className="flex items-center gap-2 text-sm font-normal text-zinc-400">
                <History className="h-4 w-4 shrink-0" aria-hidden="true" />
                No timeline events recorded yet for this case.
              </p>
            ) : (
              <ol className="flex flex-col gap-4">
                {events.map((event, i) => (
                  <li key={`${ticket.id}-${i}`} className="relative pl-5">
                    <span className="absolute left-0 top-1 h-2 w-2 rounded-full bg-orange-500" aria-hidden="true" />
                    {i < events.length - 1 && <span className="absolute -bottom-4 left-[3px] top-3 w-px bg-white/10" aria-hidden="true" />}
                    <p className="text-xs font-medium text-zinc-400">{event.timeLabel} · {event.actor}</p>
                    <p className="mt-0.5 text-sm font-normal text-zinc-200">{event.description}</p>
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}

        {tab === "related" && (
          <div>
            {related.length === 0 ? (
              <p className="text-sm font-normal text-zinc-400">No related cases on file for this buyer or seller.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {related.map((rc) => {
                  const rcMeta = DISPUTE_TYPE_META[rc.type];
                  const RcIcon = rcMeta.icon;
                  return (
                    <li key={rc.caseNumber} className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-zinc-950/40 px-3 py-2.5">
                      <div className="flex min-w-0 items-center gap-2">
                        <RcIcon className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="min-w-0 truncate text-xs font-medium text-zinc-100">{rc.caseNumber} · {rcMeta.label}</p>
                          <p className="min-w-0 truncate text-[11px] font-normal text-zinc-400">{rc.dateLabel} · {rc.outcome}</p>
                        </div>
                      </div>
                      <span className="shrink-0 whitespace-nowrap text-xs font-semibold tabular-nums text-zinc-200">{formatUsd(rc.amountCents)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

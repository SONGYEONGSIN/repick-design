"use client";

import { Radio } from "lucide-react";
import { Avatar, DISPUTE_TYPE_META, MetaBadge, SEVERITY_META, SLA_META, STATUS_META, SegmentedControl, FOCUS_RING } from "./ui";
import { formatUsd } from "../lib/format";
import type { Ticket } from "../lib/data";

export type FeedView = "active" | "escalated" | "resolved";

export const FEED_VIEW_OPTIONS: { value: FeedView; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "escalated", label: "Escalated" },
  { value: "resolved", label: "Resolved today" },
];

export function TicketFeed({
  tickets,
  view,
  onViewChange,
  resultCount,
  selectedId,
  onSelect,
  compact,
}: {
  tickets: Ticket[];
  view: FeedView;
  onViewChange: (view: FeedView) => void;
  resultCount: number;
  selectedId: string;
  onSelect: (id: string) => void;
  compact: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col rounded-xl border border-white/10 bg-zinc-900/60">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-500/15 text-orange-400">
            <Radio className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-zinc-50">Case feed</p>
            <p className="text-xs font-normal text-zinc-400">{resultCount} case{resultCount === 1 ? "" : "s"} in view</p>
          </div>
        </div>
        <SegmentedControl label="Case feed view" options={FEED_VIEW_OPTIONS} value={view} onChange={onViewChange} />
      </div>

      <div className="min-w-0 divide-y divide-white/5">
        {tickets.length === 0 && (
          <p className="px-4 py-10 text-center text-sm font-normal text-zinc-400 sm:px-5">No cases match this view and filter combination.</p>
        )}
        {tickets.map((ticket) => {
          const selected = ticket.id === selectedId;
          const typeMeta = DISPUTE_TYPE_META[ticket.type];
          const sevMeta = SEVERITY_META[ticket.severity];
          const slaMeta = SLA_META[ticket.slaState];
          const statusMeta = STATUS_META[ticket.status];
          const TypeIcon = typeMeta.icon;
          return (
            <button
              key={ticket.id}
              type="button"
              aria-current={selected ? "true" : undefined}
              onClick={() => onSelect(ticket.id)}
              className={`flex w-full min-w-0 items-start gap-3 px-4 text-left transition-colors motion-reduce:transition-none sm:px-5 ${FOCUS_RING} ${
                compact ? "py-2.5" : "py-3.5"
              } ${selected ? "bg-orange-500/10" : "hover:bg-white/[0.04]"}`}
            >
              <span className={`mt-0.5 h-full w-0.5 shrink-0 self-stretch rounded-full ${selected ? "bg-orange-500" : "bg-transparent"}`} aria-hidden="true" />
              <Avatar name={ticket.buyer.name} photoId={ticket.buyer.photoId} size={compact ? 28 : 34} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="whitespace-nowrap text-sm font-semibold text-zinc-50">{ticket.caseNumber}</span>
                  <span className="min-w-0 truncate text-sm font-normal text-zinc-400">{ticket.itemTitle}</span>
                </div>
                <p className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-normal text-zinc-400">
                  <span className="flex min-w-0 shrink items-center gap-1">
                    <TypeIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="min-w-0 truncate">{typeMeta.label}</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">{ticket.buyer.name}</span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">{ticket.openedLabel}</span>
                </p>
                {!compact && <p className="mt-1.5 line-clamp-2 text-xs font-normal text-zinc-400">{ticket.summary}</p>}
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <MetaBadge label={sevMeta.label} icon={sevMeta.icon} textClass={sevMeta.textClass} bgClass={sevMeta.bgClass} />
                  <MetaBadge label={`SLA: ${ticket.slaLabel}`} icon={slaMeta.icon} textClass={slaMeta.textClass} bgClass={slaMeta.bgClass} />
                  <MetaBadge label={statusMeta.label} icon={statusMeta.icon} textClass={statusMeta.textClass} bgClass={statusMeta.bgClass} />
                </div>
              </div>
              <span className="shrink-0 whitespace-nowrap text-right text-sm font-semibold tabular-nums text-zinc-50">{formatUsd(ticket.amountCents)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

import { ArrowLeft, Mail } from "lucide-react";
import type { Ticket } from "./data";
import { formatMinutes, percentFmt } from "./data";
import { Card, CardTitle, ChannelIcon, FOCUS_RING, InitialsAvatar, PriorityBadge, SlaChip, StatusBadge } from "./ui";
import { ResponseSparkline } from "./ResponseSparkline";

export function DetailPane({ ticket, onBack }: { ticket: Ticket; onBack: () => void }) {
  return (
    <div className="h-full min-w-0 overflow-y-auto">
      <div className="p-4 sm:p-6">
        <button
          type="button"
          onClick={onBack}
          className={`mb-3 inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[13px] font-medium text-zinc-400 hover:text-zinc-100 lg:hidden ${FOCUS_RING}`}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to tickets
        </button>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[12px] font-normal tabular-nums text-zinc-400">{ticket.id}</p>
            <h2 className="mt-0.5 text-[20px] font-semibold text-zinc-50">{ticket.subject}</h2>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
            <SlaChip breached={ticket.slaBreached} label={ticket.slaLabel} />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-12 gap-3">
          <Card className="col-span-12 min-w-0 sm:col-span-6">
            <CardTitle>Customer</CardTitle>
            <div className="mt-2.5 flex items-center gap-2.5">
              <InitialsAvatar initials={ticket.contact.split(" ").map((p) => p[0]).join("").slice(0, 2)} />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-zinc-50">{ticket.contact}</p>
                <p className="truncate text-[12px] font-normal text-zinc-400">{ticket.company}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[12px] font-normal text-zinc-400">
              <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="min-w-0 truncate">{ticket.contactEmail}</span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-[12px] font-normal text-zinc-400">
              <ChannelIcon channel={ticket.channel} />
              <span>Reported via {ticket.channel.toLowerCase()}</span>
            </div>
          </Card>

          <Card className="col-span-12 min-w-0 sm:col-span-6">
            <CardTitle>Handling</CardTitle>
            <dl className="mt-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[12px] font-normal text-zinc-400">Assignee</dt>
                <dd className="flex items-center gap-1.5 text-[13px] font-medium text-zinc-50">
                  <InitialsAvatar initials={ticket.assigneeInitials} size="h-5 w-5" />
                  {ticket.assignee}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[12px] font-normal text-zinc-400">First response</dt>
                <dd className="text-[13px] font-medium tabular-nums text-zinc-50">
                  {formatMinutes(ticket.firstResponseMinutes)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[12px] font-normal text-zinc-400">Last updated</dt>
                <dd className="whitespace-nowrap text-[13px] font-medium tabular-nums text-zinc-50">
                  {ticket.updatedLabel}
                </dd>
              </div>
              {ticket.csat !== null ? (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[12px] font-normal text-zinc-400">CSAT</dt>
                  <dd className="text-[13px] font-medium tabular-nums text-zinc-50">{percentFmt.format(ticket.csat)}</dd>
                </div>
              ) : null}
            </dl>
          </Card>

          <Card className="col-span-12 min-w-0">
            <CardTitle>Response trend</CardTitle>
            <div className="mt-2.5">
              <ResponseSparkline valuesHours={ticket.responseHistoryHours} ticketId={ticket.id} />
            </div>
          </Card>

          <Card className="col-span-12 min-w-0">
            <CardTitle>Conversation</CardTitle>
            <ol className="mt-3 space-y-3">
              {ticket.messages.map((m, i) => (
                <li key={i} className="flex min-w-0 gap-2.5">
                  <InitialsAvatar
                    initials={m.author.split(" ").map((p) => p[0]).join("").slice(0, 2)}
                    tone={m.role === "agent" ? "bg-emerald-500/15 text-emerald-400" : "bg-white/10 text-zinc-200"}
                  />
                  <div className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-[13px] font-medium text-zinc-50">
                        {m.author}
                        <span className="ml-1.5 text-[11px] font-normal text-zinc-400">
                          {m.role === "agent" ? "Agent" : "Customer"}
                        </span>
                      </span>
                      <span className="whitespace-nowrap text-[11px] font-normal tabular-nums text-zinc-400">
                        {m.atLabel}
                      </span>
                    </div>
                    <p className="mt-1 max-w-[640px] text-[13px] font-normal leading-relaxed text-zinc-300">
                      {m.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </div>
  );
}

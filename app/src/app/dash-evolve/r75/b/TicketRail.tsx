"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Star } from "lucide-react";
import type { Status, Ticket } from "./data";
import { ChannelIcon, FOCUS_RING, PriorityBadge, SegmentedControl, StatusBadge } from "./ui";

export type SortKey = "updated" | "priority";
export type SortDir = "asc" | "desc";
export type StatusFilter = "all" | Status;

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "Open", label: "Open" },
  { value: "Pending", label: "Pending" },
  { value: "Resolved", label: "Resolved" },
];

function SortButton({
  label,
  active,
  dir,
  onClick,
}: {
  label: string;
  active: boolean;
  dir: SortDir;
  onClick: () => void;
}) {
  const Icon = active ? (dir === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium uppercase tracking-wide transition-colors ${FOCUS_RING} ${
        active ? "text-emerald-400" : "text-zinc-400 hover:text-zinc-100"
      }`}
    >
      {label}
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
    </button>
  );
}

export function TicketRail({
  tickets,
  selectedId,
  pinnedIds,
  statusFilter,
  sortKey,
  sortDir,
  onSelect,
  onTogglePin,
  onStatusFilterChange,
  onSort,
}: {
  tickets: Ticket[];
  selectedId: string | null;
  pinnedIds: Set<string>;
  statusFilter: StatusFilter;
  sortKey: SortKey;
  sortDir: SortDir;
  onSelect: (id: string) => void;
  onTogglePin: (id: string) => void;
  onStatusFilterChange: (f: StatusFilter) => void;
  onSort: (key: SortKey) => void;
}) {
  return (
    <div className="flex h-full min-w-0 flex-col">
      <div className="shrink-0 space-y-3 border-b border-white/10 p-3">
        <h2 className="sr-only">Tickets</h2>
        <SegmentedControl
          label="Filter by status"
          options={STATUS_OPTIONS}
          value={statusFilter}
          onChange={onStatusFilterChange}
        />
        <div className="flex items-center gap-1">
          <span className="text-[11px] font-normal text-zinc-400">Sort</span>
          <SortButton label="Updated" active={sortKey === "updated"} dir={sortDir} onClick={() => onSort("updated")} />
          <SortButton label="Priority" active={sortKey === "priority"} dir={sortDir} onClick={() => onSort("priority")} />
        </div>
      </div>

      <ul className="min-h-0 flex-1 overflow-y-auto" aria-label="Ticket list">
        {tickets.length === 0 ? (
          <li className="px-4 py-10 text-center text-[13px] font-normal text-zinc-400">
            No tickets match this filter.
          </li>
        ) : (
          tickets.map((t) => {
            const active = t.id === selectedId;
            const pinned = pinnedIds.has(t.id);
            return (
              <li key={t.id} className="relative border-b border-white/5">
                <button
                  type="button"
                  aria-current={active ? "true" : undefined}
                  onClick={() => onSelect(t.id)}
                  className={`block w-full min-w-0 px-4 py-3 pr-10 text-left transition-colors ${FOCUS_RING} ${
                    active ? "bg-emerald-500/10" : "hover:bg-white/5"
                  }`}
                  style={active ? { boxShadow: "inset 2px 0 0 0 #34d399" } : undefined}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-zinc-50">{t.subject}</span>
                    <StatusBadge status={t.status} />
                  </span>
                  <span className="mt-1 flex min-w-0 items-center gap-1.5 text-[12px] font-normal text-zinc-400">
                    <span className="min-w-0 truncate">{t.company}</span>
                    <ChannelIcon channel={t.channel} className="h-3 w-3" />
                    <span className="ml-auto shrink-0 whitespace-nowrap tabular-nums">{t.updatedLabel}</span>
                  </span>
                  <span className="mt-1.5 flex items-center gap-1.5">
                    <PriorityBadge priority={t.priority} />
                  </span>
                </button>
                <button
                  type="button"
                  aria-pressed={pinned}
                  aria-label={pinned ? `Unpin ${t.id}` : `Pin ${t.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onTogglePin(t.id);
                  }}
                  className={`absolute right-2 top-3 flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-white/10 ${FOCUS_RING}`}
                >
                  <Star
                    className={`h-4 w-4 ${pinned ? "fill-emerald-400 text-emerald-400" : "text-zinc-400"}`}
                    aria-hidden="true"
                  />
                </button>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}

"use client";

import { CircleDashed } from "lucide-react";
import { STATUS_META, STATUS_ORDER, clientName, DISCIPLINE_META, itemsForStatus, fmtDateShort, assigneeById, type Deliverable } from "../lib/data";
import { FOCUS, InitialsBadge } from "./ui";

export function BoardView({
  items,
  selectedItemId,
  onSelectItem,
  hoveredStatus,
  onHoverStatus,
}: {
  items: Deliverable[];
  selectedItemId: string | null;
  onSelectItem: (id: string) => void;
  hoveredStatus: string | null;
  onHoverStatus: (key: string | null) => void;
}) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {STATUS_ORDER.map((status) => {
        const meta = STATUS_META[status];
        const columnItems = itemsForStatus(items, status);
        const isHovered = hoveredStatus === status;
        return (
          <section
            key={status}
            aria-labelledby={`col-${status}-heading`}
            className={`flex min-w-0 flex-col rounded-xl border p-2.5 transition-colors motion-reduce:transition-none ${
              isHovered ? "border-teal-400/50 bg-teal-500/[0.04]" : "border-white/10 bg-white/[0.02]"
            }`}
          >
            <div onMouseEnter={() => onHoverStatus(status)} onMouseLeave={() => onHoverStatus(null)} className="mb-2 flex w-full min-w-0 items-center justify-between gap-2 rounded-lg px-1.5 py-1">
              <h3 id={`col-${status}-heading`} className="min-w-0 truncate text-sm font-semibold text-zinc-50">
                {meta.label}
              </h3>
              <button
                type="button"
                onFocus={() => onHoverStatus(status)}
                onBlur={() => onHoverStatus(null)}
                aria-label={`${columnItems.length} deliverables in ${meta.label} — highlight this column's total in the rollup strip above`}
                className={`${FOCUS} shrink-0 rounded-md px-1.5 py-0.5 tabular-nums text-xs font-normal text-zinc-500 hover:text-zinc-300`}
              >
                {columnItems.length}
              </button>
            </div>

            <div className="flex min-w-0 flex-col gap-2 overflow-y-auto pr-0.5" style={{ maxHeight: 460 }}>
              {columnItems.length === 0 && (
                <p className="flex items-center gap-1.5 px-1.5 py-2 text-xs font-normal text-zinc-500">
                  <CircleDashed aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                  No deliverables
                </p>
              )}
              {columnItems.map((item) => {
                const assignee = assigneeById(item.assigneeId);
                const discMeta = DISCIPLINE_META[item.discipline];
                const isSelected = item.id === selectedItemId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectItem(item.id)}
                    className={`${FOCUS} flex w-full min-w-0 flex-col gap-1.5 rounded-lg border p-2.5 text-left ${
                      isSelected ? "border-teal-400/70 bg-teal-500/[0.08]" : "border-white/10 bg-zinc-900 hover:border-white/20 hover:bg-white/[0.03]"
                    }`}
                  >
                    <span className="min-w-0 truncate text-sm font-medium text-zinc-50">{item.title}</span>
                    <span className="min-w-0 truncate text-xs font-normal text-zinc-400">{clientName(item.clientId)}</span>
                    <span className="flex min-w-0 items-center justify-between gap-2 pt-0.5">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${discMeta.dotClass}`} />
                        <span className="truncate text-[11px] font-normal text-zinc-400">{discMeta.label}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1.5">
                        <span className="whitespace-nowrap text-[11px] font-normal tabular-nums text-zinc-500">{fmtDateShort(item.dueDate)}</span>
                        {assignee && <InitialsBadge initials={assignee.initials} title={assignee.name} />}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

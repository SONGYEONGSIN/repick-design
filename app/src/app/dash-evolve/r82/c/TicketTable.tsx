"use client";

import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { useMemo, useState } from "react";
import {
  PRIORITY_RANK,
  STATUS_LABEL,
  type Priority,
  type TicketRow,
  type TicketStatus,
} from "./data";
import { Badge, FOCUS_RING } from "./ui";

type SortKey = "subject" | "priority" | "status" | "updated";
type SortDir = "asc" | "desc";

const COLUMNS: { key: SortKey; label: string; width: string }[] = [
  { key: "subject", label: "Ticket", width: "46%" },
  { key: "priority", label: "Priority", width: "16%" },
  { key: "status", label: "Status", width: "16%" },
  { key: "updated", label: "Updated", width: "22%" },
];

const STATUS_TONE: Record<TicketStatus, "connected" | "syncing" | "neutral"> = {
  open: "connected",
  pending: "syncing",
  waiting: "neutral",
};

export function TicketTable({ tickets }: { tickets: TicketRow[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("priority");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const sorted = useMemo(() => {
    const copy = [...tickets];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "subject") cmp = a.subject.localeCompare(b.subject);
      else if (sortKey === "priority")
        cmp = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      else if (sortKey === "status") cmp = a.status.localeCompare(b.status);
      else cmp = a.rank - b.rank;
      return sortDir === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [tickets, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  function ariaSortFor(key: SortKey): "ascending" | "descending" | "none" {
    if (key !== sortKey) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200">
      <table className="w-full min-w-[520px] table-fixed border-collapse text-sm">
        <colgroup>
          {COLUMNS.map((c) => (
            <col key={c.key} style={{ width: c.width }} />
          ))}
        </colgroup>
        <thead>
          <tr className="border-b border-zinc-200 bg-zinc-50">
            {COLUMNS.map((c) => (
              <th
                key={c.key}
                scope="col"
                aria-sort={ariaSortFor(c.key)}
                className="px-3 py-2.5 text-left"
              >
                <button
                  type="button"
                  onClick={() => toggleSort(c.key)}
                  className={`flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-zinc-500 hover:text-zinc-800 ${FOCUS_RING}`}
                >
                  {c.label}
                  {sortKey === c.key ? (
                    sortDir === "asc" ? (
                      <ArrowUp className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <ArrowDown className="h-3 w-3" aria-hidden="true" />
                    )
                  ) : (
                    <ChevronsUpDown
                      className="h-3 w-3 text-zinc-300"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((t) => (
            <tr
              key={t.id}
              className="border-b border-zinc-100 last:border-0 hover:bg-sky-50/40"
            >
              <td className="px-3 py-2.5">
                <p className="truncate font-semibold text-zinc-800">
                  {t.subject}
                </p>
                <p className="truncate text-xs text-zinc-600">
                  {t.id} &middot; {t.customer}
                </p>
              </td>
              <td className="px-3 py-2.5">
                <Badge tone={t.priority}>{priorityLabel(t.priority)}</Badge>
              </td>
              <td className="px-3 py-2.5">
                <Badge tone={STATUS_TONE[t.status]}>
                  {STATUS_LABEL[t.status]}
                </Badge>
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-zinc-600">
                {t.updated}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function priorityLabel(p: Priority): string {
  return p[0].toUpperCase() + p.slice(1);
}

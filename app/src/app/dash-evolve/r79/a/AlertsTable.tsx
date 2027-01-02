"use client";

import { ArrowUpDown, ChevronDown, ChevronUp, Pin, PinOff } from "lucide-react";
import { useMemo, useState } from "react";
import type { Alert } from "./data";
import { RESPONDERS } from "./data";
import { BORDER, FOCUS, HOVER_BG, HOVER_ROW, STATUS_BADGE, TEXT_AUX, TEXT_MUTED, TEXT_PRIMARY, TRANSITION, cx } from "./tokens";
import { Avatar, Card, CardHead, Segmented } from "./ui";

type SortKey = "alert" | "fired" | "status";
type SortDir = "asc" | "desc";
type FilterId = "all" | "firing" | "resolved";
const FILTERS: { id: FilterId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "firing", label: "Firing" },
  { id: "resolved", label: "Resolved" },
];

function SortHeader({ label, active, dir, onClick }: { label: string; active: boolean; dir: SortDir; onClick: () => void }) {
  const Icon = !active ? ArrowUpDown : dir === "asc" ? ChevronUp : ChevronDown;
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx("flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.05em]", TRANSITION, FOCUS, active ? "text-amber-300" : TEXT_AUX, "hover:text-zinc-50")}
    >
      {label}
      <Icon size={12} aria-hidden="true" />
    </button>
  );
}

export default function AlertsTable({
  incidentId,
  alerts,
  pinnedAlertId,
  onTogglePin,
}: {
  incidentId: string;
  alerts: Alert[];
  pinnedAlertId: string | null;
  onTogglePin: (incidentId: string, alert: Alert) => void;
}) {
  const [filter, setFilter] = useState<FilterId>("all");
  const [sortKey, setSortKey] = useState<SortKey>("fired");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  const rows = useMemo(() => {
    const filtered = filter === "all" ? alerts : alerts.filter((a) => a.status === filter);
    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "alert") cmp = a.title.localeCompare(b.title);
      if (sortKey === "fired") cmp = a.firedRank - b.firedRank;
      if (sortKey === "status") cmp = a.status.localeCompare(b.status);
      return sortDir === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [alerts, filter, sortKey, sortDir]);

  const ariaSortFor = (key: SortKey): "ascending" | "descending" | "none" => (sortKey !== key ? "none" : sortDir === "asc" ? "ascending" : "descending");

  return (
    <Card>
      <CardHead
        title="Linked alerts"
        hint={`${alerts.length} alerts tied to ${incidentId}.`}
        action={<Segmented options={FILTERS} value={filter} onChange={setFilter} ariaLabel="Filter alerts" />}
      />
      <div className="mt-3 overflow-hidden rounded-xl border border-white/10">
        <table className="w-full table-fixed border-collapse text-sm">
          <caption className="sr-only">Alerts linked to incident {incidentId}, sortable by alert, fired time, or status.</caption>
          <thead>
            <tr className={cx("border-b text-left", BORDER)}>
              <th scope="col" aria-sort={ariaSortFor("alert")} className="px-3 py-2.5">
                <SortHeader label="Alert" active={sortKey === "alert"} dir={sortDir} onClick={() => toggleSort("alert")} />
              </th>
              <th scope="col" className="hidden w-[150px] px-3 py-2.5 xl:table-cell">
                <span className={cx("text-[11px] font-medium uppercase tracking-[0.05em]", TEXT_AUX)}>Owner</span>
              </th>
              <th scope="col" aria-sort={ariaSortFor("fired")} className="hidden w-[100px] whitespace-nowrap px-3 py-2.5 sm:table-cell">
                <SortHeader label="Fired" active={sortKey === "fired"} dir={sortDir} onClick={() => toggleSort("fired")} />
              </th>
              <th scope="col" aria-sort={ariaSortFor("status")} className="w-[92px] whitespace-nowrap px-3 py-2.5 sm:w-[104px]">
                <SortHeader label="Status" active={sortKey === "status"} dir={sortDir} onClick={() => toggleSort("status")} />
              </th>
              <th scope="col" className="w-[48px] px-3 py-2.5 text-right">
                <span className={cx("text-[11px] font-medium uppercase tracking-[0.05em]", TEXT_AUX)}>Pin</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => {
              const owner = a.owner ? RESPONDERS[a.owner] : null;
              const isPinned = pinnedAlertId === a.id;
              return (
                <tr key={a.id} className={cx("border-b last:border-b-0", BORDER, HOVER_ROW, TRANSITION)}>
                  <td className="px-3 py-2.5">
                    <p className={cx("line-clamp-1 break-words font-normal", TEXT_PRIMARY)}>{a.title}</p>
                    <p className={cx("mt-0.5 truncate text-[11px] font-normal", TEXT_AUX)}>
                      {a.source}
                      <span className="sm:hidden"> · {a.firedLabel} UTC</span>
                    </p>
                  </td>
                  <td className="hidden px-3 py-2.5 xl:table-cell">
                    {owner ? (
                      <span className="flex items-center gap-1.5">
                        <Avatar photoId={owner.avatarId} alt={owner.name} size={20} />
                        <span className={cx("truncate text-xs font-normal", TEXT_MUTED)}>{owner.name}</span>
                      </span>
                    ) : (
                      <span className={cx("text-xs font-normal", TEXT_AUX)}>Unassigned</span>
                    )}
                  </td>
                  <td className={cx("hidden whitespace-nowrap px-3 py-2.5 text-xs font-normal tabular-nums sm:table-cell", TEXT_MUTED)}>{a.firedLabel} UTC</td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    <span className={cx("inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium leading-none", STATUS_BADGE[a.status === "firing" ? "triggered" : "resolved"])}>
                      {a.status === "firing" ? "Firing" : "Resolved"}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => onTogglePin(incidentId, a)}
                      aria-pressed={isPinned}
                      aria-label={isPinned ? `Unpin ${a.title}` : `Pin ${a.title}`}
                      className={cx("ml-auto grid h-8 w-8 place-items-center rounded-lg", isPinned ? "text-amber-300" : TEXT_AUX, HOVER_BG, TRANSITION, FOCUS)}
                    >
                      {isPinned ? <Pin size={14} aria-hidden="true" fill="currentColor" /> : <PinOff size={14} aria-hidden="true" />}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

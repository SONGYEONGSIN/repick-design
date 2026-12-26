"use client";

import { ArrowUpDown, ChevronDown, Clock3, Layers, Siren } from "lucide-react";
import { useMemo, useState } from "react";
import type { Incident } from "./data";
import { RESPONDERS } from "./data";
import { BORDER, FOCUS, HOVER_ROW, PANEL_BG, SEVERITY_BADGE, SEVERITY_LABEL, STATUS_BADGE, STATUS_LABEL, SURFACE_INSET, TEXT_AUX, TEXT_MUTED, TEXT_PRIMARY, TRANSITION, cx } from "./tokens";
import { Avatar, Segmented, Sparkline, useOutsideClose } from "./ui";

type FilterId = "all" | "open" | "resolved";
const FILTERS: { id: FilterId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "open", label: "Open" },
  { id: "resolved", label: "Resolved" },
];

type SortId = "severity" | "recent" | "service";
const SORTS: { id: SortId; label: string }[] = [
  { id: "severity", label: "Severity" },
  { id: "recent", label: "Most recent" },
  { id: "service", label: "Service A–Z" },
];
const SEVERITY_RANK: Record<string, number> = { critical: 0, major: 1, minor: 2 };

export default function IncidentList({
  incidents,
  selectedId,
  onSelect,
  onHoverChange,
}: {
  incidents: Incident[];
  selectedId: string;
  onSelect: (id: string) => void;
  onHoverChange: (incident: Incident | null) => void;
}) {
  const [filter, setFilter] = useState<FilterId>("all");
  const [sort, setSort] = useState<SortId>("severity");
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useOutsideClose(sortOpen, () => setSortOpen(false));

  const openCount = incidents.filter((i) => i.status !== "resolved").length;

  const visible = useMemo(() => {
    let list = incidents;
    if (filter === "open") list = list.filter((i) => i.status !== "resolved");
    if (filter === "resolved") list = list.filter((i) => i.status === "resolved");
    const sorted = [...list];
    if (sort === "severity") sorted.sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]);
    if (sort === "service") sorted.sort((a, b) => a.service.localeCompare(b.service));
    // "recent" keeps the data's own reverse-chronological authoring order (newest
    // incident first), which is already how INCIDENTS is declared in data.ts.
    return sorted;
  }, [incidents, filter, sort]);

  return (
    <div className={cx("flex h-full min-h-0 flex-col rounded-2xl border", BORDER, PANEL_BG)}>
      <div className={cx("flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-4 py-3", BORDER)}>
        <div className="min-w-0">
          <h1 className={cx("text-base font-semibold tracking-tight", TEXT_PRIMARY)}>Incidents</h1>
          <p className={cx("mt-0.5 text-xs font-normal", TEXT_AUX)}>
            <span className="tabular-nums">{openCount}</span> open of <span className="tabular-nums">{incidents.length}</span>
          </p>
        </div>
        <div ref={sortRef} className="relative shrink-0">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={sortOpen}
            onClick={() => setSortOpen((v) => !v)}
            className={cx("flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium", BORDER, SURFACE_INSET, TEXT_MUTED, TRANSITION, FOCUS, "hover:bg-white/[0.06]")}
          >
            <ArrowUpDown size={12} aria-hidden="true" />
            Sort
            <ChevronDown size={12} aria-hidden="true" />
          </button>
          {sortOpen ? (
            <div role="listbox" aria-label="Sort incidents by" className={cx("absolute right-0 top-full z-30 mt-1.5 w-44 rounded-xl border p-1", BORDER, PANEL_BG, "shadow-xl shadow-black/40")}>
              {SORTS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="option"
                  aria-selected={sort === s.id}
                  onClick={() => {
                    setSort(s.id);
                    setSortOpen(false);
                  }}
                  className={cx(
                    "flex min-h-10 w-full items-center justify-between rounded-lg px-2.5 text-left text-sm",
                    TRANSITION,
                    FOCUS,
                    sort === s.id ? "bg-amber-400/10 font-medium text-amber-300" : cx("font-normal", TEXT_MUTED, "hover:bg-white/[0.06]"),
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="shrink-0 px-4 py-2.5">
        <Segmented options={FILTERS} value={filter} onChange={setFilter} ariaLabel="Filter incidents" />
      </div>

      <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2.5 pb-3">
        {visible.length === 0 ? <li className={cx("px-3 py-8 text-center text-sm font-normal", TEXT_AUX)}>No incidents match this filter.</li> : null}
        {visible.map((inc) => {
          const isSelected = inc.id === selectedId;
          const responder = inc.assignee ? RESPONDERS[inc.assignee] : null;
          return (
            <li key={inc.id}>
              <button
                type="button"
                aria-current={isSelected ? "true" : undefined}
                onClick={() => onSelect(inc.id)}
                onMouseEnter={() => onHoverChange(inc)}
                onMouseLeave={() => onHoverChange(null)}
                onFocus={() => onHoverChange(inc)}
                onBlur={() => onHoverChange(null)}
                className={cx(
                  "flex w-full flex-col gap-1.5 rounded-xl border px-3 py-2.5 text-left",
                  TRANSITION,
                  FOCUS,
                  isSelected ? cx("border-amber-400/40 bg-amber-400/[0.08]") : cx(BORDER, HOVER_ROW),
                )}
              >
                <div className="flex items-center gap-1.5">
                  <span className={cx("inline-flex shrink-0 items-center rounded-full border px-1.5 py-0.5 text-[10px] font-medium leading-none", SEVERITY_BADGE[inc.severity])}>{SEVERITY_LABEL[inc.severity]}</span>
                  <span className={cx("inline-flex shrink-0 items-center rounded-full border px-1.5 py-0.5 text-[10px] font-medium leading-none", STATUS_BADGE[inc.status])}>{STATUS_LABEL[inc.status]}</span>
                  <span className={cx("ml-auto shrink-0 text-[11px] font-normal tabular-nums", TEXT_AUX)}>{inc.id}</span>
                </div>
                <p className={cx("line-clamp-2 text-sm font-medium leading-snug", TEXT_PRIMARY)}>{inc.title}</p>
                <div className="flex items-center gap-2">
                  <Layers size={11} aria-hidden="true" className={cx("shrink-0", TEXT_AUX)} />
                  <span className={cx("min-w-0 flex-1 truncate text-[11px] font-normal", TEXT_AUX)}>{inc.service}</span>
                  <Sparkline values={inc.sparkline} ariaLabel={`Alert frequency trend for ${inc.id}`} colorClass={inc.severity === "critical" ? "text-rose-400" : "text-zinc-400"} />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className={cx("flex items-center gap-1 text-[11px] font-normal", TEXT_AUX)}>
                    <Clock3 size={11} aria-hidden="true" />
                    {inc.elapsedLabel}
                  </span>
                  {responder ? <Avatar photoId={responder.avatarId} alt={responder.name} size={20} /> : <Siren size={14} aria-hidden="true" className={TEXT_AUX} />}
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

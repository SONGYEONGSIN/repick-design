"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { formatUSD, JOBS, TECHNICIANS, techById, timeLabel, type Job } from "./data";
import { ACCENT_RING, BORDER, NUM, TEXT_AUX, TEXT_MUTED, TEXT_PRIMARY, TRANSITION, cx, type JobStatus, type Priority } from "./tokens";
import JobCard from "./JobCard";
import { Dropdown, PriorityBadge, StatusBadge, TechAvatar, Tabs } from "./ui";

type SortKey = "customer" | "time" | "status" | "priority" | "value";
type SortDir = "asc" | "desc";
type StatusFilter = JobStatus | "all";
type TechFilter = "all" | "unassigned" | string;

const STATUS_FILTER_OPTIONS: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "unassigned", label: "Unassigned" },
  { id: "dispatched", label: "Dispatched" },
  { id: "en_route", label: "En route" },
  { id: "in_progress", label: "In progress" },
  { id: "completed", label: "Completed" },
];

const TECH_FILTER_OPTIONS: { id: TechFilter; label: string }[] = [
  { id: "all", label: "All technicians" },
  ...TECHNICIANS.map((t) => ({ id: t.id, label: t.name })),
  { id: "unassigned", label: "Unassigned" },
];

const STATUS_RANK: Record<JobStatus, number> = { unassigned: 0, dispatched: 1, en_route: 2, in_progress: 3, completed: 4 };
const PRIORITY_RANK: Record<Priority, number> = { urgent: 0, standard: 1, low: 2 };

const COLUMNS: { key: SortKey | null; label: string; align: "left" | "right"; widthPct: number }[] = [
  { key: "customer", label: "Job", align: "left", widthPct: 30 },
  { key: null, label: "Technician", align: "left", widthPct: 22 },
  { key: "time", label: "Time", align: "left", widthPct: 12 },
  { key: "status", label: "Status", align: "left", widthPct: 16 },
  { key: "priority", label: "Priority", align: "left", widthPct: 10 },
  { key: "value", label: "Value", align: "right", widthPct: 10 },
];

export default function JobsTable({ pinnedJobId, onSelectJob }: { pinnedJobId: string | null; onSelectJob: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [techFilter, setTechFilter] = useState<TechFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("time");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const q = query.trim().toLowerCase();

  const rows = useMemo(() => {
    let list = JOBS.filter((j) => {
      if (statusFilter !== "all" && j.status !== statusFilter) return false;
      if (techFilter === "unassigned" && j.technicianId !== null) return false;
      if (techFilter !== "all" && techFilter !== "unassigned" && j.technicianId !== techFilter) return false;
      if (q === "") return true;
      return j.customer.toLowerCase().includes(q) || j.service.toLowerCase().includes(q) || j.address.toLowerCase().includes(q);
    });

    list = [...list].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "customer") cmp = a.customer.localeCompare(b.customer);
      else if (sortKey === "time") cmp = a.startMin - b.startMin;
      else if (sortKey === "status") cmp = STATUS_RANK[a.status] - STATUS_RANK[b.status];
      else if (sortKey === "priority") cmp = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      else cmp = a.valueUsd - b.valueUsd;
      return sortDir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [q, statusFilter, techFilter, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className={cx("text-sm font-semibold tracking-tight", TEXT_PRIMARY)}>All jobs today</h2>
          <p className={cx("mt-1 text-xs font-normal", TEXT_AUX)}>
            Showing {rows.length} of {JOBS.length} jobs — sortable, filterable, click a row to pin it above
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className={cx("flex h-9 min-w-[200px] max-w-xs flex-1 items-center gap-2 rounded-lg border px-2.5", BORDER, "bg-white/[0.04]")}>
            <Search size={14} aria-hidden="true" className={TEXT_AUX} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by customer, service, address"
              aria-label="Filter jobs by customer, service, or address"
              className={cx("h-full min-w-0 flex-1 bg-transparent text-xs font-normal", TEXT_PRIMARY, "placeholder:text-zinc-400")}
            />
          </div>
          <Dropdown label="Technician" options={TECH_FILTER_OPTIONS} value={techFilter} onChange={setTechFilter} ariaLabel="Filter by technician" />
        </div>
      </div>

      <div className="mt-3">
        <Tabs options={STATUS_FILTER_OPTIONS} value={statusFilter} onChange={setStatusFilter} ariaLabel="Filter jobs by status" />
      </div>

      {/* Full table only once there's genuinely enough width for every column at a
          comfortable size (matches the schedule grid's own xl breakpoint). Below
          that, the card list further down carries exactly the same rows instead of
          forcing a horizontal scroller inside the card. */}
      <div className="mt-3 hidden overflow-x-auto rounded-xl border border-white/10 [scrollbar-width:thin] xl:block">
        <table className="w-full min-w-[760px] table-fixed border-collapse text-sm">
          <caption className="sr-only">
            All jobs scheduled today, sortable and filterable by status, {rows.length} of {JOBS.length} shown
          </caption>
          <colgroup>
            {COLUMNS.map((c) => (
              <col key={c.label} style={{ width: `${c.widthPct}%` }} />
            ))}
          </colgroup>
          <thead>
            <tr className={cx("border-b", BORDER)}>
              {COLUMNS.map((col) => {
                if (!col.key) {
                  return (
                    <th key={col.label} scope="col" className={cx("px-3 py-2 text-[11px] font-medium uppercase tracking-[0.08em]", TEXT_MUTED, "text-left")}>
                      {col.label}
                    </th>
                  );
                }
                const active = sortKey === col.key;
                const ariaSort = active ? (sortDir === "asc" ? "ascending" : "descending") : "none";
                const Icon = active ? (sortDir === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;
                return (
                  <th key={col.label} scope="col" aria-sort={ariaSort as "ascending" | "descending" | "none"} className="px-3 py-2 font-medium">
                    <button
                      type="button"
                      onClick={() => toggleSort(col.key as SortKey)}
                      className={cx(
                        "flex min-h-7 w-full items-center gap-1 py-1",
                        col.align === "right" ? "justify-end" : "justify-start",
                        active ? "text-zinc-50" : TEXT_MUTED,
                        "text-[11px] font-medium uppercase tracking-[0.08em] hover:text-zinc-200",
                        TRANSITION,
                        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400",
                      )}
                    >
                      {col.align === "right" ? <Icon size={11} aria-hidden="true" /> : null}
                      {col.label}
                      {col.align !== "right" ? <Icon size={11} aria-hidden="true" /> : null}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {rows.map((job) => (
              <JobRow key={job.id} job={job} pinned={job.id === pinnedJobId} onSelect={onSelectJob} />
            ))}
            {rows.length === 0 ? (
              <tr>
                <td colSpan={COLUMNS.length} className={cx("px-3 py-8 text-center text-sm font-normal", TEXT_AUX)}>
                  No jobs match these filters.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {/* Card-list fallback below xl — the same filtered/sorted rows, reusing the
          shared JobCard so this never becomes a second, differently-shaped source
          of truth for the same data. */}
      <ul className="mt-3 flex flex-col gap-2 xl:hidden">
        {rows.map((job) => (
          <JobCard key={job.id} job={job} pinned={job.id === pinnedJobId} onSelect={onSelectJob} />
        ))}
        {rows.length === 0 ? (
          <li className={cx("list-none px-1 py-8 text-center text-sm font-normal", TEXT_AUX)}>No jobs match these filters.</li>
        ) : null}
      </ul>
    </div>
  );
}

function JobRow({ job, pinned, onSelect }: { job: Job; pinned: boolean; onSelect: (id: string) => void }) {
  const tech = techById(job.technicianId);
  return (
    <tr
      onClick={() => onSelect(job.id)}
      aria-selected={pinned}
      className={cx("cursor-pointer hover:bg-white/[0.04]", TRANSITION, pinned && cx(ACCENT_RING, "bg-violet-500/[0.06]"))}
    >
      <td className="px-3 py-2.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(job.id);
          }}
          aria-pressed={pinned}
          className={cx(
            "block w-full rounded-md text-left",
            "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400",
          )}
        >
          <span className={cx("block truncate text-sm font-medium", TEXT_PRIMARY)}>{job.customer}</span>
          <span className={cx("block truncate text-[11px] font-normal", TEXT_AUX)}>{job.service}</span>
        </button>
      </td>
      <td className="px-3 py-2.5">
        {tech ? (
          <div className="flex min-w-0 items-center gap-2">
            <TechAvatar avatarId={tech.avatarId} name={tech.name} size={22} />
            <span className={cx("truncate text-xs font-medium", TEXT_PRIMARY)}>{tech.name}</span>
          </div>
        ) : (
          <span className={cx("text-xs font-normal", TEXT_AUX)}>Unassigned</span>
        )}
      </td>
      <td className={cx(NUM, "whitespace-nowrap px-3 py-2.5 text-left text-xs font-normal", TEXT_AUX)}>{timeLabel(job.startMin)}</td>
      <td className="px-3 py-2.5">
        <StatusBadge status={job.status} />
      </td>
      <td className="px-3 py-2.5">
        <PriorityBadge priority={job.priority} />
      </td>
      <td className={cx(NUM, "whitespace-nowrap px-3 py-2.5 text-right text-sm font-medium", TEXT_PRIMARY)}>{formatUSD(job.valueUsd)}</td>
    </tr>
  );
}


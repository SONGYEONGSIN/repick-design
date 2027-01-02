"use client";

import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Check, Filter, ScrollText } from "lucide-react";
import { riskTier, RISK_TIER_LABEL, STAGES, type ChangeCard, type StageId, type RiskTier } from "./data";
import { FOCUS_RING, formatSigned } from "./lib";
import { Badge, Card, Popover, type Tone } from "./components";

const RISK_TONE: Record<"low" | "medium" | "high", Tone> = { low: "low", medium: "medium", high: "high" };
const RISK_TONE_CLASSES: Record<RiskTier, string> = {
  low: "bg-emerald-500/15 text-emerald-300",
  medium: "bg-amber-500/15 text-amber-300",
  high: "bg-red-500/15 text-red-300",
};

/** Table-only pill: a fixed `table-fixed` column never grows for content,
 * so unlike the board's Badge (which lives in a wrapping flex-wrap row and
 * can never overflow), this one must truncate internally instead of
 * overflowing into the next cell. */
function RiskPill({ tier, score }: { tier: RiskTier; score: number }) {
  return (
    <span className={`flex min-w-0 max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-4 ${RISK_TONE_CLASSES[tier]}`}>
      <span className="min-w-0 truncate">
        {RISK_TIER_LABEL[tier]} <span className="tabular-nums">({score})</span>
      </span>
    </span>
  );
}

type SortKey = "risk" | "diff" | "updated";
type SortDir = "asc" | "desc";
type StatusFilter = "all" | StageId;

export default function ChangeTable({ changes }: { changes: ChangeCard[] }) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("updated");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  const filtered = statusFilter === "all" ? changes : changes.filter((c) => c.stage === statusFilter);
  const sorted = [...filtered].sort((a, b) => {
    let cmp = 0;
    if (sortKey === "risk") cmp = a.riskScore - b.riskScore;
    else if (sortKey === "diff") cmp = a.diffAdded - a.diffRemoved - (b.diffAdded - b.diffRemoved);
    else cmp = a.updatedMinutesAgo - b.updatedMinutesAgo;
    return sortDir === "asc" ? cmp : -cmp;
  });

  const statusLabel = statusFilter === "all" ? "all stages" : STAGES.find((s) => s.id === statusFilter)?.label ?? statusFilter;

  return (
    <Card className="flex min-w-0 flex-col overflow-hidden">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
        <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-50">
          <ScrollText className="h-4 w-4 text-rose-400" aria-hidden="true" /> Change log
        </h2>
        <StatusDropdown value={statusFilter} onChange={setStatusFilter} />
      </div>

      {/* mobile (<lg): stacked cards instead of a cramped fixed-width table —
          the board already owns this page's vertical per-column scrollers,
          and this table reflows rather than adding a horizontal scroller. */}
      <div className="flex min-w-0 flex-col gap-3 p-4 lg:hidden">
        {sorted.length === 0 ? (
          <p className="py-6 text-center text-sm font-normal text-zinc-400">No changes match this filter.</p>
        ) : (
          sorted.map((c) => {
            const tier = riskTier(c.riskScore);
            return (
              <div key={c.id} className="flex min-w-0 flex-col gap-2 rounded-lg border border-white/10 p-3.5">
                <div className="flex min-w-0 items-center justify-between gap-2">
                  <span className="min-w-0 truncate text-sm font-medium tabular-nums text-zinc-100">{c.id}</span>
                  <Badge tone={RISK_TONE[tier]}>{RISK_TIER_LABEL[tier]}</Badge>
                </div>
                <p className="truncate text-xs font-normal text-zinc-400">
                  {c.service} · {c.changeType}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-normal tabular-nums text-zinc-400">
                  <span>
                    {formatSigned(c.diffAdded)} / {formatSigned(-c.diffRemoved)}
                  </span>
                  <span>{STAGES.find((s) => s.id === c.stage)?.label}</span>
                  <span>{c.updatedLabel}</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="hidden min-w-0 lg:block">
        <table className="w-full table-fixed border-collapse text-sm">
          <caption className="sr-only">Infrastructure changes, filtered to {statusLabel}, sorted by {sortKey}.</caption>
          <colgroup>
            <col className="w-[9%]" />
            <col className="w-[16%]" />
            <col className="w-[16%]" />
            <col className="w-[9%]" />
            <col className="w-[15%]" />
            <col className="w-[12%]" />
            <col className="w-[11%]" />
            <col className="w-[12%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.03] text-left text-[11px] font-medium uppercase tracking-wide text-zinc-400">
              <th scope="col" className="px-5 py-2.5">
                ID
              </th>
              <th scope="col" className="px-3 py-2.5">
                Service
              </th>
              <th scope="col" className="px-3 py-2.5">
                Type
              </th>
              <th scope="col" className="px-3 py-2.5">
                Env
              </th>
              <th scope="col" aria-sort={sortKey === "risk" ? (sortDir === "asc" ? "ascending" : "descending") : "none"} className="px-3 py-2.5">
                <SortButton label="Risk" active={sortKey === "risk"} dir={sortDir} onClick={() => toggleSort("risk")} />
              </th>
              <th scope="col" aria-sort={sortKey === "diff" ? (sortDir === "asc" ? "ascending" : "descending") : "none"} className="px-3 py-2.5 text-right">
                <SortButton label="Diff" active={sortKey === "diff"} dir={sortDir} onClick={() => toggleSort("diff")} align="right" />
              </th>
              <th scope="col" className="px-3 py-2.5">
                Status
              </th>
              <th scope="col" aria-sort={sortKey === "updated" ? (sortDir === "asc" ? "ascending" : "descending") : "none"} className="px-5 py-2.5 text-right">
                <SortButton label="Updated" active={sortKey === "updated"} dir={sortDir} onClick={() => toggleSort("updated")} align="right" />
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-5 py-10 text-center text-sm font-normal text-zinc-400">
                  No changes match this filter.
                </td>
              </tr>
            ) : (
              sorted.map((c) => {
                const tier = riskTier(c.riskScore);
                return (
                  <tr key={c.id} className="border-b border-white/5 last:border-b-0 hover:bg-white/[0.02]">
                    <td className="min-w-0 px-5 py-3 font-medium tabular-nums text-zinc-100">
                      <span className="block truncate whitespace-nowrap">{c.id}</span>
                    </td>
                    <td className="min-w-0 px-3 py-3 text-zinc-300">
                      <span className="block truncate">{c.service}</span>
                    </td>
                    <td className="min-w-0 px-3 py-3 text-zinc-400">
                      <span className="block truncate">{c.changeType}</span>
                    </td>
                    <td className="min-w-0 px-3 py-3 text-zinc-400">
                      <span className="block truncate">{c.env === "production" ? "Prod" : "Staging"}</span>
                    </td>
                    <td className="min-w-0 px-3 py-3">
                      <RiskPill tier={tier} score={c.riskScore} />
                    </td>
                    <td className="min-w-0 px-3 py-3 text-right tabular-nums text-zinc-300">
                      <span className="block truncate whitespace-nowrap">
                        {formatSigned(c.diffAdded)} / {formatSigned(-c.diffRemoved)}
                      </span>
                    </td>
                    <td className="min-w-0 px-3 py-3 text-zinc-400">
                      <span className="block truncate">{STAGES.find((s) => s.id === c.stage)?.label}</span>
                    </td>
                    <td className="min-w-0 px-5 py-3 text-right tabular-nums text-zinc-400">
                      <span className="block truncate whitespace-nowrap">{c.updatedLabel}</span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function SortButton({
  label,
  active,
  dir,
  onClick,
  align = "left",
}: {
  label: string;
  active: boolean;
  dir: SortDir;
  onClick: () => void;
  align?: "left" | "right";
}) {
  const Icon = active ? (dir === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${FOCUS_RING} -ml-1 flex items-center gap-1 rounded px-1 py-0.5 ${align === "right" ? "ml-auto flex-row-reverse" : ""} ${
        active ? "text-zinc-200" : "text-zinc-400 hover:text-zinc-200"
      }`}
    >
      {label}
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
    </button>
  );
}

function StatusDropdown({ value, onChange }: { value: StatusFilter; onChange: (v: StatusFilter) => void }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const options: { value: StatusFilter; label: string }[] = [{ value: "all", label: "All stages" }, ...STAGES.map((s) => ({ value: s.id, label: s.label }))];
  const current = options.find((o) => o.value === value)?.label ?? "All stages";

  return (
    <div className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`${FOCUS_RING} flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-950 px-3 text-xs font-medium text-zinc-300 hover:border-white/20`}
      >
        <Filter className="h-3.5 w-3.5" aria-hidden="true" />
        {current}
      </button>
      <Popover open={open} onClose={() => setOpen(false)} anchorRef={triggerRef} label="Filter by stage">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="menuitem"
            onClick={() => {
              onChange(o.value);
              setOpen(false);
            }}
            className={`${FOCUS_RING} flex w-full min-w-0 items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm font-normal hover:bg-white/5 ${
              o.value === value ? "text-rose-200" : "text-zinc-300"
            }`}
          >
            <span className="truncate">{o.label}</span>
            {o.value === value ? <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : null}
          </button>
        ))}
      </Popover>
    </div>
  );
}

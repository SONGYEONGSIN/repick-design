"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import {
  ACTIVE_REVIEWS,
  SLA_TARGET_DAYS,
  TIER_ORDER,
  type ActiveReview,
  type Tier,
  isBreached,
  reviewerById,
} from "../lib/data";

type TierFilter = "All" | Tier;
type SortKey = "daysOpen" | "vendor";

const STATUS_DOT: Record<ActiveReview["status"], string> = {
  Pending: "bg-zinc-500",
  "In Review": "bg-rose-400",
  Escalated: "bg-rose-500",
};

export default function QueueRail({
  focusedId,
  onSelect,
}: {
  focusedId: number | null;
  onSelect: (id: number) => void;
}) {
  const [tierFilter, setTierFilter] = useState<TierFilter>("All");
  const [sortKey, setSortKey] = useState<SortKey>("daysOpen");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const tierCounts = useMemo(() => {
    const out: Record<TierFilter, number> = { All: ACTIVE_REVIEWS.length, Critical: 0, High: 0, Medium: 0, Standard: 0 };
    for (const r of ACTIVE_REVIEWS) out[r.tier] += 1;
    return out;
  }, []);

  const rows = useMemo(() => {
    const filtered = tierFilter === "All" ? ACTIVE_REVIEWS : ACTIVE_REVIEWS.filter((r) => r.tier === tierFilter);
    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "daysOpen") cmp = a.daysOpen - b.daysOpen;
      else cmp = a.vendor.localeCompare(b.vendor);
      return sortDir === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [tierFilter, sortKey, sortDir]);

  function toggleSortKey(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "daysOpen" ? "desc" : "asc");
    }
  }

  function SortIcon({ active }: { active: boolean }) {
    if (!active) return <ArrowUpDown className="size-3.5" aria-hidden="true" />;
    return sortDir === "asc" ? (
      <ArrowUp className="size-3.5" aria-hidden="true" />
    ) : (
      <ArrowDown className="size-3.5" aria-hidden="true" />
    );
  }

  return (
    <div className="flex h-full w-full min-w-0 flex-col">
      <div className="shrink-0 border-b border-zinc-800 px-4 pt-4 pb-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[13px] font-semibold text-zinc-100">Review queue</h2>
          <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-zinc-300 tabular-nums">
            {rows.length}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Filter queue by risk tier">
          {(["All", ...TIER_ORDER] as TierFilter[]).map((t) => {
            const active = tierFilter === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTierFilter(t)}
                aria-pressed={active}
                className={[
                  "rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors motion-reduce:transition-none",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2",
                  active
                    ? "bg-rose-500/20 text-rose-300 ring-1 ring-inset ring-rose-500/40"
                    : "bg-zinc-900 text-zinc-400 ring-1 ring-inset ring-zinc-800 hover:text-zinc-200",
                ].join(" ")}
              >
                {t}
                <span className="ml-1 tabular-nums">{tierCounts[t]}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex items-center gap-1 text-[11px] text-zinc-400">
          <span className="mr-1">Sort</span>
          {(["daysOpen", "vendor"] as SortKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => toggleSortKey(key)}
              className={[
                "inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition-colors motion-reduce:transition-none",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2",
                sortKey === key ? "bg-zinc-800 text-zinc-100" : "text-zinc-400 hover:text-zinc-300",
              ].join(" ")}
              aria-pressed={sortKey === key}
            >
              {key === "daysOpen" ? "Days open" : "Vendor"}
              <SortIcon active={sortKey === key} />
            </button>
          ))}
        </div>
      </div>

      <ul className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
        {rows.map((r) => {
          const reviewer = reviewerById(r.reviewerId);
          const breached = isBreached(r);
          const selected = focusedId === r.id;
          return (
            <li key={r.id}>
              <button
                type="button"
                onClick={() => onSelect(r.id)}
                aria-current={selected ? "true" : undefined}
                aria-label={`${r.vendor}, ${r.tier} tier, ${r.status}, ${r.daysOpen} of ${SLA_TARGET_DAYS[r.tier]} days`}
                className={[
                  "flex w-full min-w-0 items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-left transition-colors motion-reduce:transition-none",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2",
                  selected ? "bg-rose-500/10 ring-1 ring-inset ring-rose-500/40" : "hover:bg-zinc-900",
                ].join(" ")}
              >
                <span className={`size-1.5 shrink-0 rounded-full ${STATUS_DOT[r.status]}`} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block w-full truncate whitespace-nowrap text-[12.5px] font-medium text-zinc-200">
                    {r.vendor}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-zinc-400">
                    <span>{r.tier}</span>
                    <span aria-hidden="true">·</span>
                    <span>{reviewer.initials}</span>
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className={`block text-[12px] font-medium tabular-nums ${breached ? "text-rose-400" : "text-zinc-300"}`}>
                    {r.daysOpen}d
                  </span>
                  <span className="block text-[10px] text-zinc-400">of {SLA_TARGET_DAYS[r.tier]}d</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

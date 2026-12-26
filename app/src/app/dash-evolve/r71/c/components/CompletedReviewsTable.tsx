"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import {
  COMPLETED_REVIEWS,
  TIER_ORDER,
  type Outcome,
  type Period,
  type Tier,
  daysField,
  outcomeField,
  reviewerById,
} from "../lib/data";
import AvatarImg from "./AvatarImg";

type TierFilter = "All" | Tier;
type SortKey = "vendor" | "tier" | "days" | "outcome";
type SortDir = "asc" | "desc";

const TIER_RANK: Record<Tier, number> = { Critical: 0, High: 1, Medium: 2, Standard: 3 };
const OUTCOME_RANK: Record<Outcome, number> = { Cleared: 0, Conditional: 1, "Remediation Required": 2 };
const OUTCOME_STYLE: Record<Outcome, string> = {
  Cleared: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/25",
  Conditional: "bg-amber-500/10 text-amber-300 ring-amber-500/25",
  "Remediation Required": "bg-rose-500/15 text-rose-300 ring-rose-500/30",
};

// Declared outside the parent component (react-hooks/static-components): a table header cell
// doesn't need to be re-created on every render, so it takes the current sort state and a toggle
// callback as explicit props instead of closing over the parent's local state.
function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) return <ArrowUpDown className="size-3.5 text-zinc-400" aria-hidden="true" />;
  return dir === "asc" ? (
    <ArrowUp className="size-3.5 text-rose-400" aria-hidden="true" />
  ) : (
    <ArrowDown className="size-3.5 text-rose-400" aria-hidden="true" />
  );
}

function Th({
  col,
  label,
  sortKey,
  sortDir,
  onToggle,
  className = "",
}: {
  col: SortKey;
  label: string;
  sortKey: SortKey;
  sortDir: SortDir;
  onToggle: (col: SortKey) => void;
  className?: string;
}) {
  const active = sortKey === col;
  const ariaSort: "ascending" | "descending" | "none" = !active ? "none" : sortDir === "asc" ? "ascending" : "descending";
  return (
    <th scope="col" aria-sort={ariaSort} className={`px-3 py-2 text-left font-medium ${className}`}>
      <button
        type="button"
        onClick={() => onToggle(col)}
        className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400 hover:text-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2"
      >
        {label}
        <SortIcon active={active} dir={sortDir} />
      </button>
    </th>
  );
}

export default function CompletedReviewsTable({ period }: { period: Period }) {
  const [tierFilter, setTierFilter] = useState<TierFilter>("All");
  const [sortKey, setSortKey] = useState<SortKey>("days");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const dField = daysField(period);
  const oField = outcomeField(period);

  const rows = useMemo(() => {
    const filtered = tierFilter === "All" ? COMPLETED_REVIEWS : COMPLETED_REVIEWS.filter((r) => r.tier === tierFilter);
    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "vendor":
          cmp = a.vendor.localeCompare(b.vendor);
          break;
        case "tier":
          cmp = TIER_RANK[a.tier] - TIER_RANK[b.tier];
          break;
        case "days":
          cmp = a[dField] - b[dField];
          break;
        case "outcome":
          cmp = OUTCOME_RANK[a[oField]] - OUTCOME_RANK[b[oField]];
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [tierFilter, sortKey, sortDir, dField, oField]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  return (
    <div>
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-medium text-zinc-400">
          {rows.length} completed reviews · {period === "quarter" ? "current quarter" : "trailing 12 months"}
        </p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter completed reviews by risk tier">
          {(["All", ...TIER_ORDER] as TierFilter[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTierFilter(t)}
              aria-pressed={tierFilter === t}
              className={[
                "rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors motion-reduce:transition-none",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2",
                tierFilter === t
                  ? "bg-rose-500/20 text-rose-300 ring-1 ring-inset ring-rose-500/40"
                  : "bg-zinc-900 text-zinc-400 ring-1 ring-inset ring-zinc-800 hover:text-zinc-200",
              ].join(" ")}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-zinc-800">
        <table className="w-full table-fixed border-collapse text-[12.5px]">
          <caption className="sr-only">
            Completed vendor security reviews, response time in days, for the {period === "quarter" ? "current quarter" : "trailing 12 months"}
          </caption>
          <colgroup>
            <col className="w-[34%]" />
            <col className="w-[14%]" />
            <col className="w-[14%]" />
            <col className="w-[26%]" />
            <col className="w-[12%]" />
          </colgroup>
          <thead className="bg-zinc-900/80">
            <tr>
              <Th col="vendor" label="Vendor" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
              <Th col="tier" label="Tier" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
              <Th col="days" label="Days" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
              <Th col="outcome" label="Outcome" sortKey={sortKey} sortDir={sortDir} onToggle={toggleSort} />
              <th scope="col" className="px-2 py-2 text-left text-[11px] font-medium text-zinc-400">
                <span className="sr-only">Reviewer</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {rows.map((r) => {
              const reviewer = reviewerById(r.reviewerId);
              const days = r[dField];
              const outcome = r[oField];
              return (
                <tr key={r.id} className="transition-colors motion-reduce:transition-none hover:bg-zinc-900/60">
                  <td className="px-3 py-2">
                    <span className="block w-full truncate whitespace-nowrap font-medium text-zinc-200">{r.vendor}</span>
                  </td>
                  <td className="px-3 py-2">
                    <span className="block w-full truncate whitespace-nowrap text-zinc-400">{r.tier}</span>
                  </td>
                  <td className="px-3 py-2 font-mono tabular-nums text-zinc-300">{days}d</td>
                  <td className="px-2 py-2 sm:px-3">
                    <span className={`block w-full truncate whitespace-nowrap rounded-full px-2 py-0.5 text-[10.5px] font-medium ring-1 ring-inset ${OUTCOME_STYLE[outcome]}`}>
                      {outcome}
                    </span>
                  </td>
                  <td className="px-2 py-2">
                    <AvatarImg reviewer={reviewer} size={20} decorative={false} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

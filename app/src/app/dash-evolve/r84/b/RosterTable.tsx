"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from "lucide-react";
import { Avatar } from "./ui";
import { STAGE_META, type RosterRow } from "./data";

type SortKey = "name" | "stage" | "shift" | "hours";
type Dir = "asc" | "desc";

const SHIFT_SHORT: Record<RosterRow["shift"], string> = {
  Morning: "AM",
  Afternoon: "PM",
  "Full day": "Full",
};

const COLUMNS: Array<{ key: SortKey; label: string; width: string }> = [
  { key: "name", label: "Name", width: "34%" },
  { key: "stage", label: "Stage", width: "24%" },
  { key: "shift", label: "Shift", width: "24%" },
  { key: "hours", label: "Hrs", width: "18%" },
];

function compare(a: RosterRow, b: RosterRow, key: SortKey): number {
  if (key === "hours") return a.hours - b.hours;
  if (key === "stage") return STAGE_META[a.stage].label.localeCompare(STAGE_META[b.stage].label);
  return a[key].localeCompare(b[key]);
}

export function RosterTable({ rows }: { rows: RosterRow[] }) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("stage");
  const [dir, setDir] = useState<Dir>("asc");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = q
      ? rows.filter((r) => r.name.toLowerCase().includes(q) || STAGE_META[r.stage].label.toLowerCase().includes(q))
      : rows;
    const sorted = [...base].sort((a, b) => compare(a, b, sortKey) * (dir === "asc" ? 1 : -1));
    return sorted;
  }, [rows, query, sortKey, dir]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setDir("asc");
    }
  }

  return (
    <div>
      <div className="relative mb-2">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-zinc-400" aria-hidden="true" />
        <label htmlFor="roster-filter" className="sr-only">
          Filter staff by name or stage
        </label>
        <input
          id="roster-filter"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by name or stage…"
          className="h-9 w-full rounded-lg border border-white/10 bg-white/5 pl-8 pr-2.5 text-xs text-zinc-100 placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
        />
      </div>

      <div className="rounded-lg border border-white/10">
        <table className="w-full table-fixed border-collapse text-xs">
          <colgroup>
            {COLUMNS.map((c) => (
              <col key={c.key} style={{ width: c.width }} />
            ))}
          </colgroup>
          <thead>
            <tr className="border-b border-white/10">
              {COLUMNS.map((c) => {
                const active = c.key === sortKey;
                const sortDir = active ? (dir === "asc" ? "ascending" : "descending") : "none";
                const Icon = active ? (dir === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;
                return (
                  <th key={c.key} scope="col" aria-sort={sortDir} className="px-2.5 py-2 text-left font-medium text-zinc-400">
                    <button
                      type="button"
                      onClick={() => toggleSort(c.key)}
                      className="inline-flex items-center gap-1 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
                    >
                      {c.label}
                      <Icon className={`size-3 ${active ? "text-rose-400" : "text-zinc-400"}`} aria-hidden="true" />
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={`${r.name}-${r.stage}-${i}`} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                <td className="overflow-hidden px-2.5 py-2 text-ellipsis whitespace-nowrap text-zinc-100">
                  <span className="flex items-center gap-2">
                    <Avatar name={r.name} size={20} />
                    <span className="truncate">{r.name}</span>
                  </span>
                </td>
                <td className="overflow-hidden px-2.5 py-2 text-ellipsis whitespace-nowrap text-zinc-300" title={STAGE_META[r.stage].label}>
                  <span aria-hidden="true">{STAGE_META[r.stage].short}</span>
                  <span className="sr-only">{STAGE_META[r.stage].label}</span>
                </td>
                <td className="overflow-hidden px-2.5 py-2 text-ellipsis whitespace-nowrap text-zinc-300" title={r.shift}>
                  <span aria-hidden="true">{SHIFT_SHORT[r.shift]}</span>
                  <span className="sr-only">{r.shift}</span>
                </td>
                <td className="px-2.5 py-2 text-zinc-300 tabular-nums whitespace-nowrap">{r.hours}h</td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-2.5 py-6 text-center text-zinc-400">
                  No staff match &ldquo;{query}&rdquo;.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

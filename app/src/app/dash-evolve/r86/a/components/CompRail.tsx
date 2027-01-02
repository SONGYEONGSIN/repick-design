"use client";

import { useMemo, useState } from "react";
import { ArrowUp, ArrowDown, RotateCcw, Search, X } from "lucide-react";
import { FOCUS_RING, GradeBadge, ChannelBadge, GradeShape } from "./ui";
import { formatUSD, formatDays, GRADE_ORDER, type Comp, type ConditionGrade } from "../lib/data";

type SortKey = "price" | "days" | "grade";
type SortDir = "asc" | "desc";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "price", label: "Price" },
  { key: "days", label: "Days" },
  { key: "grade", label: "Grade" },
];

// This rail is intentionally the *only* consumer of nothing pin-related: it takes
// the raw comp set and an onPin callback to emit clicks, but never receives which
// comp is currently pinned, so it can never highlight that row. Sort/filter state
// lives entirely inside this component and is unaffected by pinning.
export function CompRail({
  comps,
  onPin,
  onRestore,
  searchInputRef,
}: {
  comps: Comp[];
  onPin: (id: string) => void;
  onRestore: (id: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}) {
  const [searchText, setSearchText] = useState("");
  const [activeGrades, setActiveGrades] = useState<Set<ConditionGrade>>(new Set(GRADE_ORDER));
  const [sortKey, setSortKey] = useState<SortKey>("price");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [excludedOpen, setExcludedOpen] = useState(false);

  function toggleGrade(g: ConditionGrade) {
    setActiveGrades((cur) => {
      const next = new Set(cur);
      if (next.has(g)) next.delete(g);
      else next.add(g);
      return next.size === 0 ? new Set(GRADE_ORDER) : next;
    });
  }

  function setSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  const active = useMemo(() => comps.filter((c) => !c.excluded), [comps]);
  const excluded = useMemo(() => comps.filter((c) => c.excluded), [comps]);

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return active.filter((c) => {
      if (!activeGrades.has(c.grade)) return false;
      if (q.length > 0 && !c.title.toLowerCase().includes(q) && !c.sku.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [active, activeGrades, searchText]);

  const sorted = useMemo(() => {
    const dir = sortDir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (sortKey === "price") return (a.price - b.price) * dir;
      if (sortKey === "days") return (a.daysOnMarket - b.daysOnMarket) * dir;
      return (GRADE_ORDER.indexOf(a.grade) - GRADE_ORDER.indexOf(b.grade)) * dir;
    });
  }, [filtered, sortKey, sortDir]);

  const hasFilters = searchText.trim().length > 0 || activeGrades.size !== GRADE_ORDER.length;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b border-zinc-200 p-3">
        <h2 className="px-1 text-sm font-semibold text-zinc-900">Comp listings</h2>
        <label className="sr-only" htmlFor="comp-search">
          Search comps by title or SKU
        </label>
        <div className="mt-2 flex h-9 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 focus-within:border-indigo-400">
          <Search className="h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
          <input
            id="comp-search"
            ref={searchInputRef}
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search title or SKU"
            className="h-full min-w-0 flex-1 rounded bg-transparent text-sm font-normal text-zinc-900 placeholder:text-zinc-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          />
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {GRADE_ORDER.map((g) => {
            const pressed = activeGrades.has(g);
            return (
              <button
                key={g}
                type="button"
                aria-pressed={pressed}
                onClick={() => toggleGrade(g)}
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-1 text-[11px] font-medium ${FOCUS_RING} ${
                  pressed ? "border-indigo-200 bg-indigo-50 text-indigo-700" : "border-zinc-200 bg-white text-zinc-500 hover:bg-zinc-50"
                }`}
              >
                <GradeShape grade={g} size={8} />
                {g}
              </button>
            );
          })}
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchText("");
                setActiveGrades(new Set(GRADE_ORDER));
              }}
              className={`ml-auto inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-medium text-zinc-500 hover:bg-zinc-100 ${FOCUS_RING}`}
            >
              <X className="h-3 w-3" aria-hidden="true" />
              Clear
            </button>
          )}
        </div>

        <div role="group" aria-label="Sort comps" className="mt-2 flex items-center gap-1">
          <span className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">Sort</span>
          {SORT_OPTIONS.map((opt) => {
            const isActive = sortKey === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setSort(opt.key)}
                aria-label={`Sort by ${opt.label}${isActive ? `, currently ${sortDir === "asc" ? "ascending" : "descending"}` : ""}`}
                className={`inline-flex items-center gap-0.5 whitespace-nowrap rounded-md px-1.5 py-1 text-xs font-medium ${FOCUS_RING} ${
                  isActive ? "bg-zinc-100 text-zinc-900" : "text-zinc-500 hover:bg-zinc-50"
                }`}
              >
                {opt.label}
                {isActive && (sortDir === "asc" ? <ArrowUp className="h-3 w-3" aria-hidden="true" /> : <ArrowDown className="h-3 w-3" aria-hidden="true" />)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {sorted.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <p className="text-sm font-medium text-zinc-700">No comps match your filters.</p>
            <button
              type="button"
              onClick={() => {
                setSearchText("");
                setActiveGrades(new Set(GRADE_ORDER));
              }}
              className={`rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <ul>
            {sorted.map((c) => (
              <li key={c.id} className="border-b border-zinc-100 last:border-0">
                <button type="button" onClick={() => onPin(c.id)} className={`flex w-full flex-col gap-1 px-4 py-3 text-left hover:bg-zinc-50 ${FOCUS_RING}`}>
                  <span className="flex items-center gap-1.5">
                    <ChannelBadge channel={c.channel} />
                    <GradeBadge grade={c.grade} />
                    <span className="ml-auto shrink-0 whitespace-nowrap text-[11px] font-normal tabular-nums text-zinc-500">{formatDays(c.daysOnMarket)}</span>
                  </span>
                  <span className="line-clamp-2 text-sm font-medium text-zinc-900">{c.title}</span>
                  <span className="flex items-center justify-between">
                    <span className="whitespace-nowrap text-[11px] font-normal text-zinc-500">{c.sku}</span>
                    <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-zinc-900">{formatUSD(c.price)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {excluded.length > 0 && (
        <div className="shrink-0 border-t border-zinc-200">
          <button
            type="button"
            onClick={() => setExcludedOpen((v) => !v)}
            aria-expanded={excludedOpen}
            className={`flex w-full items-center justify-between px-4 py-2.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50 ${FOCUS_RING}`}
          >
            <span>Excluded from floor calc ({excluded.length})</span>
            <span aria-hidden="true">{excludedOpen ? "–" : "+"}</span>
          </button>
          {excludedOpen && (
            <ul className="max-h-40 overflow-y-auto border-t border-zinc-100">
              {excluded.map((c) => (
                <li key={c.id} className="flex items-center gap-2 border-b border-zinc-100 px-4 py-2 last:border-0">
                  <span className="line-clamp-1 min-w-0 flex-1 text-xs font-normal text-zinc-500">{c.title}</span>
                  <button
                    type="button"
                    onClick={() => onRestore(c.id)}
                    className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-zinc-200 px-2 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 ${FOCUS_RING}`}
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    Restore
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

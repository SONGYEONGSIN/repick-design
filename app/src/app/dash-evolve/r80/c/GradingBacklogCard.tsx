"use client";

import { useMemo, useState } from "react";
import { Boxes, Search } from "lucide-react";
import { HUB_LABEL, backlogRowsForHub, type HubId } from "./data";
import { formatDecimal1, formatInt, formatSignedPct } from "./format";
import { FOCUS, SortHeaderButton, Tile, TileHead, TrendTag, type SortDir } from "./ui";

type SortCol = "count" | "age" | "wow";

export function GradingBacklogCard({ hub }: { hub: HubId }) {
  const [query, setQuery] = useState("");
  const [sortCol, setSortCol] = useState<SortCol>("count");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const rows = useMemo(() => {
    const base = backlogRowsForHub(hub).filter((r) => r.category.toLowerCase().includes(query.trim().toLowerCase()));
    const sorted = [...base];
    sorted.sort((a, b) => {
      const av = sortCol === "count" ? a.count : sortCol === "age" ? a.avgAgeDays : a.wowChangePct;
      const bv = sortCol === "count" ? b.count : sortCol === "age" ? b.avgAgeDays : b.wowChangePct;
      return sortDir === "asc" ? av - bv : bv - av;
    });
    return sorted;
  }, [hub, query, sortCol, sortDir]);

  const total = rows.reduce((sum, r) => sum + r.count, 0);

  function toggleSort(col: SortCol) {
    if (sortCol === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortCol(col);
      setSortDir("desc");
    }
  }

  function ariaSortFor(col: SortCol): "ascending" | "descending" | "none" {
    if (sortCol !== col) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  }

  return (
    <Tile spanClass="lg:col-span-5 lg:row-span-2" labelledBy="grading-backlog-title" id="grading-backlog">
      <TileHead
        icon={<Boxes className="h-3.5 w-3.5" aria-hidden="true" />}
        title="Grading backlog by category"
        titleId="grading-backlog-title"
        trailing={<span className="text-[12px] tabular-nums text-zinc-400">{formatInt(total)} waiting · {HUB_LABEL[hub]}</span>}
      />
      <div className="border-b border-white/10 p-3">
        <label htmlFor="backlog-filter" className="sr-only">
          Filter categories
        </label>
        <div className={`flex h-9 items-center gap-2 rounded-lg border border-white/10 bg-zinc-950 px-2.5 ${query ? "border-sky-400/30" : ""}`}>
          <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
          <input
            id="backlog-filter"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by category…"
            className={`h-full min-w-0 flex-1 rounded bg-transparent text-[13px] text-zinc-100 placeholder:text-zinc-400 ${FOCUS}`}
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        <table className="w-full table-fixed border-collapse">
          <caption className="sr-only">Backlog units waiting for grading, by category, filtered by the search box above.</caption>
          <colgroup>
            <col style={{ width: "34%" }} />
            <col style={{ width: "22%" }} />
            <col style={{ width: "20%" }} />
            <col style={{ width: "24%" }} />
          </colgroup>
          <thead>
            <tr className="border-b border-white/10">
              <th scope="col" className="px-4 py-2.5 text-left text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">
                Category
              </th>
              <th scope="col" aria-sort={ariaSortFor("count")} className="px-2 py-2.5 text-right">
                <SortHeaderButton active={sortCol === "count"} dir={sortDir} onClick={() => toggleSort("count")} align="right">
                  Backlog
                </SortHeaderButton>
              </th>
              <th scope="col" aria-sort={ariaSortFor("age")} className="px-2 py-2.5 text-right">
                <SortHeaderButton active={sortCol === "age"} dir={sortDir} onClick={() => toggleSort("age")} align="right">
                  Avg age
                </SortHeaderButton>
              </th>
              <th scope="col" aria-sort={ariaSortFor("wow")} className="px-4 py-2.5 text-right">
                <SortHeaderButton active={sortCol === "wow"} dir={sortDir} onClick={() => toggleSort("wow")} align="right">
                  WoW
                </SortHeaderButton>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.category} className="border-b border-white/5 last:border-b-0 transition-colors hover:bg-white/[0.03]">
                <th scope="row" className="truncate px-4 py-2.5 text-left text-[13px] font-medium text-zinc-100">
                  {row.category}
                </th>
                <td className="px-2 py-2.5 text-right text-[13px] font-medium tabular-nums whitespace-nowrap text-zinc-100">
                  {formatInt(row.count)}
                </td>
                <td className="px-2 py-2.5 text-right text-[13px] tabular-nums whitespace-nowrap text-zinc-400">
                  {formatDecimal1(row.avgAgeDays)}d
                </td>
                <td className="px-4 py-2.5 text-right whitespace-nowrap">
                  <TrendTag direction={row.wowChangePct >= 0 ? "up" : "down"} label={formatSignedPct(row.wowChangePct)} good={row.wowChangePct <= 0} />
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-[13px] text-zinc-400">
                  No categories match “{query}”.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Tile>
  );
}

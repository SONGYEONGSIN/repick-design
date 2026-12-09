"use client";

import { useId, useMemo, useState } from "react";
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import type { ReturnRow } from "../lib/data";
import { formatCurrency } from "../lib/format";
import { StatusBadge, FlagBadge } from "./Badge";
import { Avatar } from "./Avatar";

type FilterTab = "all" | "flagged" | "high";
type SortKey = "value" | "requested";
type SortDir = "asc" | "desc";

const TABS: { key: FilterTab; label: string }[] = [
  { key: "all", label: "All returns" },
  { key: "flagged", label: "Flagged" },
  { key: "high", label: "High value" },
];

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) return <ArrowUpDown className="h-3.5 w-3.5 text-zinc-600" aria-hidden="true" />;
  return dir === "asc" ? (
    <ArrowUp className="h-3.5 w-3.5 text-zinc-900" aria-hidden="true" />
  ) : (
    <ArrowDown className="h-3.5 w-3.5 text-zinc-900" aria-hidden="true" />
  );
}

export function ReturnsTable({ rows }: { rows: ReturnRow[] }) {
  const [tab, setTab] = useState<FilterTab>("all");
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const captionId = useId();

  const filtered = useMemo(() => {
    if (tab === "flagged") return rows.filter((r) => r.flagged);
    if (tab === "high") return rows.filter((r) => r.highValue);
    return rows;
  }, [rows, tab]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const copy = [...filtered];
    copy.sort((a, b) => {
      const av = sortKey === "value" ? a.value : a.requestedOrder;
      const bv = sortKey === "value" ? b.value : b.requestedOrder;
      return sortDir === "asc" ? av - bv : bv - av;
    });
    return copy;
  }, [filtered, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir("desc");
    } else {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    }
  }

  function ariaSortFor(key: SortKey): "ascending" | "descending" | "none" {
    if (sortKey !== key) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  }

  const captionText = `Recent return requests, filtered by ${TABS.find((t) => t.key === tab)?.label.toLowerCase()}, ${
    sortKey ? `sorted by ${sortKey} ${sortDir}` : "unsorted"
  }.`;

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-sm font-medium text-zinc-900">Recent return requests</h2>
        {/* No aria-label here: this is a plain button group, each button
            already carries its own clear visible name ("All returns" etc.),
            and the preceding h2 gives the section context. */}
        <div role="group" className="flex items-center gap-1 rounded-full bg-zinc-100 p-1">
          {TABS.map((t) => {
            const isActive = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => setTab(t.key)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2] ${
                  isActive ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile (<sm): a stacked card list. No table markup at all below
          `sm` — a percentage-column table has no room to render 8 columns
          at 390px, so it gets its own layout instead of being squeezed. */}
      <div className="mt-4 flex flex-col gap-3 sm:hidden">
        {sorted.map((row) => (
          <div key={row.id} className="rounded-xl border border-zinc-200 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium tabular-nums text-zinc-900">{row.order}</span>
              <StatusBadge status={row.status} />
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <Avatar initials={row.initials} color={row.avatarColor} />
              <span className="min-w-0 flex-1 truncate text-sm font-normal text-zinc-700">{row.customer}</span>
              <span className="shrink-0 whitespace-nowrap text-sm font-medium tabular-nums text-zinc-900">
                {formatCurrency(row.value)}
              </span>
            </div>
            <p className="mt-2.5 text-sm font-normal text-zinc-700">{row.item}</p>
            <div className="mt-2.5 flex items-start justify-between gap-2">
              <span className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs font-normal text-zinc-600">
                <span className="min-w-0 truncate">{row.reason}</span>
                {row.flagged && <FlagBadge />}
              </span>
              <span className="shrink-0 whitespace-nowrap text-xs font-normal tabular-nums text-zinc-600">
                {row.requested} · {row.carrier}
              </span>
            </div>
          </div>
        ))}
        {sorted.length === 0 && (
          <div className="rounded-xl border border-zinc-200 p-6 text-center text-sm font-normal text-zinc-600">
            No return requests match this filter.
          </div>
        )}
      </div>

      {/* Desktop (sm+): the real table. Column percentages below are sized
          against the longest actual cell string in each column (worst case,
          not the average row) at the narrowest desktop table width this
          shell ever renders at — roughly 880px (1264px viewport, minus the
          256px sidebar, minus main's lg:px-10, minus this card's sm:p-6).
          Order needs room for "ORD-10482"; Status needs room for the
          longest badge text, "Awaiting drop-off", which does not truncate
          (badges shouldn't ellipsis mid-word); Requested's header needs
          room for "Requested" plus its sort icon, not just the shorter date
          cells. Customer/Item/Reason all truncate, so they share the rest. */}
      <div className="relative mt-4 hidden overflow-x-auto sm:block">
        <table className="w-full table-fixed border-collapse">
          <caption id={captionId} className="sr-only">
            {captionText}
          </caption>
          <colgroup>
            <col style={{ width: "12%" }} />
            <col style={{ width: "11%" }} />
            <col style={{ width: "12%" }} />
            <col style={{ width: "10%" }} />
            <col style={{ width: "20%" }} />
            <col style={{ width: "11%" }} />
            <col style={{ width: "14%" }} />
            <col style={{ width: "10%" }} />
          </colgroup>
          <thead>
            <tr className="border-b border-zinc-200">
              <th scope="col" className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wide text-zinc-600">
                Order
              </th>
              <th scope="col" className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wide text-zinc-600">
                Customer
              </th>
              <th scope="col" className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wide text-zinc-600">
                Item
              </th>
              <th scope="col" className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wide text-zinc-600">
                Reason
              </th>
              <th scope="col" className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wide text-zinc-600">
                Status
              </th>
              <th scope="col" aria-sort={ariaSortFor("value")} className="px-3 py-2 text-right text-[11px] font-medium uppercase tracking-wide text-zinc-600">
                <button
                  type="button"
                  onClick={() => toggleSort("value")}
                  className="inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2]"
                >
                  Value
                  <SortIcon active={sortKey === "value"} dir={sortDir} />
                </button>
              </th>
              <th scope="col" aria-sort={ariaSortFor("requested")} className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wide text-zinc-600">
                <button
                  type="button"
                  onClick={() => toggleSort("requested")}
                  className="inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2]"
                >
                  Requested
                  <SortIcon active={sortKey === "requested"} dir={sortDir} />
                </button>
              </th>
              <th scope="col" className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wide text-zinc-600">
                Carrier
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((row) => (
              <tr key={row.id} className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50">
                <td className="whitespace-nowrap px-3 py-3 text-sm font-medium tabular-nums text-zinc-900">
                  {row.order}
                </td>
                <td className="px-3 py-3 text-sm text-zinc-700">
                  <span className="flex min-w-0 items-center gap-2">
                    <Avatar initials={row.initials} color={row.avatarColor} />
                    <span className="block min-w-0 truncate font-normal">{row.customer}</span>
                  </span>
                </td>
                <td className="px-3 py-3 text-sm text-zinc-700">
                  <span className="block min-w-0 truncate font-normal">{row.item}</span>
                </td>
                <td className="px-3 py-3 text-sm text-zinc-700">
                  <span className="flex min-w-0 flex-wrap items-center gap-1.5">
                    <span className="min-w-0 truncate font-normal">{row.reason}</span>
                    {row.flagged && <FlagBadge />}
                  </span>
                </td>
                <td className="px-3 py-3 text-sm">
                  <StatusBadge status={row.status} />
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-right text-sm font-medium tabular-nums text-zinc-900">
                  {formatCurrency(row.value)}
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-sm font-normal tabular-nums text-zinc-700">
                  {row.requested}
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-sm font-normal text-zinc-700">
                  {row.carrier}
                </td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={8} className="px-3 py-8 text-center text-sm font-normal text-zinc-600">
                  No return requests match this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

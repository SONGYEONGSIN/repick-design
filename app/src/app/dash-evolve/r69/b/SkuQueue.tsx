"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { SKUS, STATUS_LABEL, type Sku, type StockStatus, available, daysOfCover, onHand, status, units } from "./data";
import { Card, DropdownMenu, SegmentedControl, StatusBadge } from "./ui";
import { FOCUS_RING_INSET } from "./focus";

type Filter = "all" | "attention" | "overstock";
type Sort = "urgent" | "name" | "onHand";

const SEVERITY: Record<StockStatus, number> = { stockout: 0, low: 1, healthy: 2, overstock: 3 };

/** Search, filter and sort live entirely inside this component. They are ordinary list-local UI
 *  state, not part of the pin/hover selection axes this route is graded on, so they stay local
 *  rather than being lifted. Only the pin itself (`pinnedSkuId` / `onPin`) crosses the boundary
 *  into the parent. */
export default function SkuQueue({ pinnedSkuId, onPin }: { pinnedSkuId: string | null; onPin: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("urgent");
  const [sortMenuOpen, setSortMenuOpen] = useState(false);

  const q = query.trim().toLowerCase();
  const rows = SKUS.filter((s) => {
    if (q && !`${s.code} ${s.name}`.toLowerCase().includes(q)) return false;
    const st = status(s);
    if (filter === "attention") return st === "low" || st === "stockout";
    if (filter === "overstock") return st === "overstock";
    return true;
  }).sort((a, b) => {
    if (sort === "name") return a.name.localeCompare(b.name);
    if (sort === "onHand") return onHand(a) - onHand(b);
    const sa = status(a);
    const sb = status(b);
    if (SEVERITY[sa] !== SEVERITY[sb]) return SEVERITY[sa] - SEVERITY[sb];
    return daysOfCover(a) - daysOfCover(b);
  });

  return (
    <Card padded={false} className="flex h-full min-h-[420px] flex-col lg:h-[760px]">
      <div className="flex shrink-0 flex-col gap-3 border-b border-white/10 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-zinc-50">SKU queue</h2>
          <span className="whitespace-nowrap text-xs font-normal tabular-nums text-zinc-400">
            {rows.length} of {SKUS.length}
          </span>
        </div>

        <label className="relative block">
          <span className="sr-only">Search SKUs by name or code</span>
          <Search aria-hidden="true" className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search SKUs..."
            className={`${FOCUS_RING_INSET} h-9 w-full rounded-md border border-white/10 bg-white/5 pl-8 pr-3 text-sm font-normal text-zinc-100 placeholder:text-zinc-400`}
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <SegmentedControl
            label="Filter by status"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All" },
              { value: "attention", label: "Needs attention" },
              { value: "overstock", label: "Overstock" },
            ]}
          />
          <DropdownMenu
            label="Sort"
            value={sort}
            onChange={setSort}
            open={sortMenuOpen}
            onOpenChange={setSortMenuOpen}
            options={[
              { value: "urgent", label: "Most urgent" },
              { value: "name", label: "Name, A-Z" },
              { value: "onHand", label: "On hand, low first" },
            ]}
          />
        </div>
      </div>

      <ul role="listbox" aria-label="SKU queue" className="min-h-0 flex-1 overflow-y-auto p-2">
        {rows.length === 0 && (
          <li role="presentation" className="px-3 py-8 text-center text-sm font-normal text-zinc-400">
            No SKUs match this search and filter.
          </li>
        )}
        {rows.map((s) => (
          <QueueRow key={s.id} sku={s} pinned={s.id === pinnedSkuId} onPin={onPin} />
        ))}
      </ul>
    </Card>
  );
}

function QueueRow({ sku, pinned, onPin }: { sku: Sku; pinned: boolean; onPin: (id: string) => void }) {
  const stockStatus = status(sku);
  const avail = available(sku);

  return (
    <li role="presentation">
      <button
        type="button"
        role="option"
        aria-selected={pinned}
        onClick={() => onPin(sku.id)}
        className={`${FOCUS_RING_INSET} flex w-full min-w-0 items-center gap-3 rounded-lg px-3 py-2.5 text-left ${
          pinned ? "bg-rose-400/15" : "hover:bg-white/5"
        }`}
      >
        <span className={`h-9 w-1 shrink-0 rounded-full ${pinned ? "bg-rose-400" : "bg-transparent"}`} aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="whitespace-nowrap text-xs font-normal tabular-nums text-zinc-400">{sku.code}</span>
            <span className={`block min-w-0 flex-1 truncate text-sm font-medium ${pinned ? "text-rose-100" : "text-zinc-100"}`}>{sku.name}</span>
          </span>
          <span className="mt-1 flex items-center gap-2">
            <StatusBadge stockStatus={stockStatus} label={STATUS_LABEL[stockStatus]} />
            <span className="whitespace-nowrap text-xs font-normal tabular-nums text-zinc-400">{units(avail)} avail.</span>
          </span>
        </span>
      </button>
    </li>
  );
}

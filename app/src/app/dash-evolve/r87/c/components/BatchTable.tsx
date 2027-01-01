"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, ArrowDown, ArrowUp, ArrowUpDown, CheckCircle2, Clock3, Search } from "lucide-react";
import type { Batch, BatchStatus } from "../lib/data";
import { formatMoneyCents, formatShortDate, netCents, STATUS_LABEL } from "../lib/data";
import { FOCUS, NUM, STATUS_DISPUTED, STATUS_PENDING, STATUS_SETTLED, TEXT_AUX, TEXT_PRIMARY, TEXT_SECONDARY, TRANSITION, cx } from "../lib/tokens";
import { InitialsAvatar, Segmented } from "./ui";

type SortKey = "id" | "gross" | "fees" | "refunds" | "net" | "status";
type SortDir = "asc" | "desc";

const STATUS_FILTERS: { id: BatchStatus | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "settled", label: "Settled" },
  { id: "pending", label: "Pending" },
  { id: "disputed", label: "Disputed" },
];

const STATUS_ICON: Record<BatchStatus, typeof CheckCircle2> = {
  settled: CheckCircle2,
  pending: Clock3,
  disputed: AlertTriangle,
};
const STATUS_BADGE_CLASS: Record<BatchStatus, string> = {
  settled: STATUS_SETTLED,
  pending: STATUS_PENDING,
  disputed: STATUS_DISPUTED,
};

function sortValue(b: Batch, key: SortKey): number | string {
  switch (key) {
    case "id":
      return b.id;
    case "gross":
      return b.grossCents;
    case "fees":
      return b.feesCents;
    case "refunds":
      return b.refundCents;
    case "net":
      return netCents(b);
    case "status":
      return b.status;
  }
}

function SortHeader({ label, col, sortKey, sortDir, onSort, widthClass }: { label: string; col: SortKey; sortKey: SortKey; sortDir: SortDir; onSort: (col: SortKey) => void; widthClass?: string }) {
  const active = sortKey === col;
  const ariaSort = active ? (sortDir === "asc" ? "ascending" : "descending") : "none";
  const Icon = active ? (sortDir === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;
  return (
    <th scope="col" aria-sort={ariaSort} className={cx("truncate px-3 py-2.5 text-left", widthClass)}>
      <button
        type="button"
        onClick={() => onSort(col)}
        className={cx("inline-flex max-w-full items-center gap-1 truncate rounded text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_AUX, TRANSITION, FOCUS, active && "text-zinc-900")}
      >
        <span className="truncate">{label}</span>
        <Icon className={cx("h-3 w-3 shrink-0", active ? "text-indigo-600" : "text-zinc-400")} aria-hidden="true" />
      </button>
    </th>
  );
}

export function BatchTable({ batches, onOpenBatch, selectedId }: { batches: Batch[]; onOpenBatch: (batch: Batch) => void; selectedId?: string }) {
  // Sort/filter/search are local to this widget on purpose: selecting a row for the inspector
  // (lifted to the page) never needs to know about, or reset, this table's own view state, and
  // this view state never reaches outside this component either.
  const [statusFilter, setStatusFilter] = useState<BatchStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("id");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  function handleSort(col: SortKey) {
    if (col === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(col);
      setSortDir(col === "id" ? "desc" : "desc");
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return batches.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (q && !b.id.toLowerCase().includes(q) && !b.seller.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [batches, statusFilter, query]);

  const sorted = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => {
      const av = sortValue(a, sortKey);
      const bv = sortValue(b, sortKey);
      const cmp = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv));
      return sortDir === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [filtered, sortKey, sortDir]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 sm:max-w-xs">
          <Search className="h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by batch ID or seller…"
            aria-label="Filter payout batches by batch ID or seller"
            className={cx("min-w-0 flex-1 rounded bg-transparent text-sm font-normal text-zinc-900 placeholder:text-zinc-500", FOCUS)}
          />
        </div>
        <Segmented options={STATUS_FILTERS} value={statusFilter} onChange={setStatusFilter} ariaLabel="Filter by status" />
        <p className={cx("ml-auto text-xs font-normal", NUM, TEXT_AUX)}>
          {sorted.length} of {batches.length} batches
        </p>
      </div>

      <div className="relative mt-3 overflow-x-auto rounded-xl border border-zinc-200">
        <table className="w-full min-w-[860px] table-fixed border-collapse text-sm">
          <caption className="relative sr-only">
            Payout batches for the last 14 days. Columns are sortable by clicking their header; rows can be filtered by status or by batch ID / seller name above. Activate &ldquo;Review&rdquo; on a row to open its full reconciliation breakdown.
          </caption>
          <colgroup>
            <col style={{ width: "9%" }} />
            <col style={{ width: "18%" }} />
            <col style={{ width: "6%" }} />
            <col style={{ width: "11%" }} />
            <col style={{ width: "9%" }} />
            <col style={{ width: "9%" }} />
            <col style={{ width: "12%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "10%" }} />
          </colgroup>
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50">
              <SortHeader label="Batch" col="id" sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
              <th scope="col" className={cx("truncate px-3 py-2.5 text-left text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_AUX)}>
                Seller
              </th>
              <th scope="col" className={cx("truncate px-3 py-2.5 text-left text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_AUX)}>
                Items
              </th>
              <SortHeader label="Gross" col="gross" sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
              <SortHeader label="Fees" col="fees" sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
              <SortHeader label="Refunds" col="refunds" sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
              <SortHeader label="Net payout" col="net" sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
              <SortHeader label="Status" col="status" sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
              <th scope="col" className="truncate px-3 py-2.5 text-right text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-500">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((b) => {
              const StatusIcon = STATUS_ICON[b.status];
              const net = netCents(b);
              const selected = b.id === selectedId;
              return (
                <tr key={b.id} className={cx("border-b border-zinc-100 last:border-0", TRANSITION, selected ? "bg-indigo-50/60" : "hover:bg-zinc-50")}>
                  <td className="truncate px-3 py-3 align-middle">
                    <span className={cx("truncate font-mono text-xs", NUM, TEXT_PRIMARY)}>{b.id}</span>
                    <span className={cx("mt-0.5 block truncate text-[11px] font-normal", TEXT_AUX)}>{formatShortDate(b.batchDate)}</span>
                  </td>
                  <td className="truncate px-3 py-3 align-middle">
                    <div className="flex min-w-0 items-center gap-2">
                      <InitialsAvatar initials={b.initials} size={24} />
                      <span className={cx("truncate text-sm font-medium", TEXT_PRIMARY)}>{b.seller}</span>
                    </div>
                  </td>
                  <td className={cx("truncate px-3 py-3 align-middle text-sm font-normal", NUM, TEXT_SECONDARY)}>{b.items}</td>
                  <td className={cx("truncate px-3 py-3 align-middle text-sm font-normal", NUM, TEXT_PRIMARY)}>{formatMoneyCents(b.grossCents)}</td>
                  <td className={cx("truncate px-3 py-3 align-middle text-sm font-normal", NUM, TEXT_AUX)}>{formatMoneyCents(b.feesCents)}</td>
                  <td className={cx("truncate px-3 py-3 align-middle text-sm font-normal", NUM, TEXT_AUX)}>{b.refundCents > 0 ? formatMoneyCents(b.refundCents) : "—"}</td>
                  <td className={cx("truncate px-3 py-3 align-middle text-sm font-semibold", NUM, TEXT_PRIMARY)}>{formatMoneyCents(net)}</td>
                  <td className="truncate px-3 py-3 align-middle">
                    <span className={cx("inline-flex max-w-full items-center gap-1 truncate rounded-full border px-2 py-0.5 text-[11px] font-medium", STATUS_BADGE_CLASS[b.status])}>
                      <StatusIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className="truncate">{STATUS_LABEL[b.status]}</span>
                    </span>
                  </td>
                  <td className="truncate px-3 py-3 text-right align-middle">
                    <button
                      type="button"
                      onClick={() => onOpenBatch(b)}
                      aria-label={`Review ${b.id} — ${b.seller} batch breakdown`}
                      className={cx("rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50", TRANSITION, FOCUS)}
                    >
                      Review
                    </button>
                  </td>
                </tr>
              );
            })}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={9} className={cx("truncate px-3 py-10 text-center text-sm font-normal", TEXT_AUX)}>
                  No batches match this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

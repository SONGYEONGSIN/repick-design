"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Pin } from "lucide-react";
import { useMemo, useState } from "react";
import { CATEGORIES, REVIEW_QUEUE, categoryOf, type QueueItem, type QueueStatusId } from "./data";
import { HAIRLINE, FOCUS, HOVER_ROW, INK_FAINT, INK_PRIMARY, MOTION, NUM, cls } from "./theme";
import { PanelHeader, PersonAvatar, SegmentedTabs, StatusPill } from "./kit";

type SortKey = "submitted" | "aiGrade" | "sla";
type SortDir = "asc" | "desc";
type StatusFilter = "all" | QueueStatusId;

const GRADE_RANK: Record<string, number> = { "A": 6, "A-": 5, "B+": 4, "B": 3, "B-": 2, "C+": 1 };

// Formats a literal "YYYY-MM-DD" string without ever constructing a `Date` —
// this route's dummy data is all precomputed, so no call site here needs the
// system clock or a Date object at all.
const SHORT_MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function formatIsoDate(iso: string): string {
  const [, month, day] = iso.split("-").map(Number);
  return `${SHORT_MONTH[month - 1]} ${day}`;
}

function compareRows(a: QueueItem, b: QueueItem, key: SortKey): number {
  if (key === "submitted") return a.submitted.localeCompare(b.submitted);
  if (key === "aiGrade") return (GRADE_RANK[a.aiGrade] ?? 0) - (GRADE_RANK[b.aiGrade] ?? 0);
  return a.slaHours - b.slaHours;
}

function SortHeader({ label, active, dir, onClick }: { label: string; active: boolean; dir: SortDir; onClick: () => void }) {
  const Icon = !active ? ArrowUpDown : dir === "asc" ? ArrowUp : ArrowDown;
  return (
    <button
      type="button"
      onClick={onClick}
      className={cls("flex min-h-8 items-center gap-1 text-left text-[11px] font-medium uppercase tracking-[0.06em]", active ? "text-[#14B8A6]" : INK_FAINT, MOTION, FOCUS)}
    >
      {label}
      <Icon size={11} aria-hidden="true" />
    </button>
  );
}

export default function QueueTable({ pinnedId, onPin }: { pinnedId: string | null; onPin: (id: string) => void }) {
  const [sortKey, setSortKey] = useState<SortKey>("sla");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  const rows = useMemo(() => {
    const filtered = statusFilter === "all" ? REVIEW_QUEUE : REVIEW_QUEUE.filter((r) => r.status === statusFilter);
    const sorted = [...filtered].sort((a, b) => compareRows(a, b, sortKey));
    return sortDir === "asc" ? sorted : sorted.reverse();
  }, [sortKey, sortDir, statusFilter]);

  function ariaSortFor(key: SortKey): "ascending" | "descending" | "none" {
    if (sortKey !== key) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  }

  return (
    <section className={cls("rounded-2xl border p-4 sm:p-5", HAIRLINE, "bg-zinc-900 shadow-sm shadow-black/20")} aria-labelledby="queue-heading">
      <PanelHeader
        title={<span id="queue-heading">Review queue</span>}
        hint={`${rows.length} of ${REVIEW_QUEUE.length} sampled items shown · select a row to pin its status in the hero summary above.`}
        action={
          <SegmentedTabs
            ariaLabel="Filter by status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { id: "all", label: "All" },
              { id: "pending", label: "Pending" },
              { id: "escalated", label: "Escalated" },
              { id: "disputed", label: "Disputed" },
            ]}
          />
        }
      />

      {/* Desktop table: table-fixed + colgroup percentage widths, never a `min-w`
          forcing a scroller — this is the page's only wide table, so it is also
          the only place a horizontal scroller could ever appear, and it doesn't. */}
      <table className="mt-4 hidden w-full table-fixed border-collapse text-sm md:table">
        <caption className="sr-only">Items awaiting condition-grading QA review, sortable by submission date, AI grade, and SLA hours, filterable by status.</caption>
        <colgroup>
          <col style={{ width: "28%" }} />
          <col style={{ width: "14%" }} />
          <col style={{ width: "16%" }} />
          <col style={{ width: "10%" }} />
          <col style={{ width: "14%" }} />
          <col style={{ width: "10%" }} />
          <col style={{ width: "8%" }} />
        </colgroup>
        <thead>
          <tr className={cls("border-b", HAIRLINE)}>
            <th scope="col" className="px-2 py-2 text-left text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-400">
              Item
            </th>
            <th scope="col" className="px-2 py-2 text-left text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-400">
              Category
            </th>
            <th scope="col" className="px-2 py-2 text-left text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-400">
              Seller
            </th>
            <th scope="col" aria-sort={ariaSortFor("aiGrade")} className="px-2 py-2 text-left">
              <SortHeader label="AI grade" active={sortKey === "aiGrade"} dir={sortDir} onClick={() => toggleSort("aiGrade")} />
            </th>
            <th scope="col" className="px-2 py-2 text-left text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-400">
              Status
            </th>
            <th scope="col" aria-sort={ariaSortFor("submitted")} className="px-2 py-2 text-left">
              <SortHeader label="Submitted" active={sortKey === "submitted"} dir={sortDir} onClick={() => toggleSort("submitted")} />
            </th>
            <th scope="col" aria-sort={ariaSortFor("sla")} className="px-2 py-2 text-right">
              <span className="flex justify-end">
                <SortHeader label="SLA" active={sortKey === "sla"} dir={sortDir} onClick={() => toggleSort("sla")} />
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const isPinned = row.id === pinnedId;
            const category = categoryOf(row.categoryId);
            return (
              <tr key={row.id} aria-selected={isPinned} className={cls("border-b last:border-b-0", HAIRLINE, isPinned ? "bg-[#14B8A6]/[0.08]" : HOVER_ROW)}>
                <td className="px-2 py-2.5 align-top">
                  <button
                    type="button"
                    onClick={() => onPin(row.id)}
                    aria-pressed={isPinned}
                    className={cls("flex min-h-8 w-full min-w-0 items-center gap-2 rounded-lg text-left", MOTION, FOCUS)}
                  >
                    {isPinned ? <Pin size={13} aria-hidden="true" className="shrink-0 text-[#14B8A6]" /> : null}
                    <span className="min-w-0">
                      <span className={cls("block truncate font-medium", NUM, INK_PRIMARY)}>{row.id}</span>
                      <span className="block truncate text-xs font-normal text-zinc-400">{row.itemName}</span>
                    </span>
                    <span className="sr-only">, pin to hero summary</span>
                  </button>
                </td>
                <td className="px-2 py-2.5 align-top text-xs font-normal text-zinc-300">{category.label}</td>
                <td className="px-2 py-2.5 align-top">
                  <span className="flex min-w-0 items-center gap-2">
                    <PersonAvatar photoId={row.seller.avatarId} alt="" size={22} />
                    <span className="truncate text-xs font-normal text-zinc-300">{row.seller.name}</span>
                  </span>
                </td>
                <td className={cls("px-2 py-2.5 align-top font-medium", NUM, INK_PRIMARY)}>{row.aiGrade}</td>
                <td className="px-2 py-2.5 align-top">
                  <StatusPill status={row.status} />
                </td>
                <td className={cls("whitespace-nowrap px-2 py-2.5 align-top text-xs font-normal", NUM, "text-zinc-300")}>
                  {formatIsoDate(row.submitted)}
                </td>
                <td className={cls("whitespace-nowrap px-2 py-2.5 text-right align-top font-medium", NUM, row.slaHours < 0 ? "text-rose-300" : "text-zinc-300")}>
                  {row.slaHours < 0 ? `${Math.abs(row.slaHours)}h over` : `${row.slaHours}h left`}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Mobile fallback: a stacked card list reusing the same row data and the
          same pin control, instead of forcing the seven-column table into an
          overflow-x-auto scroller at 390px. */}
      <ul className="mt-4 space-y-2 md:hidden">
        {rows.map((row) => {
          const isPinned = row.id === pinnedId;
          const category = categoryOf(row.categoryId);
          return (
            <li key={row.id} className={cls("rounded-xl border p-3", isPinned ? "border-[#14B8A6]/40 bg-[#14B8A6]/[0.08]" : HAIRLINE)}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className={cls("truncate font-medium", NUM, INK_PRIMARY)}>{row.id}</p>
                  <p className="truncate text-xs font-normal text-zinc-400">{row.itemName}</p>
                </div>
                <StatusPill status={row.status} />
              </div>
              <div className="mt-2 flex items-center gap-2">
                <PersonAvatar photoId={row.seller.avatarId} alt="" size={20} />
                <span className="truncate text-xs font-normal text-zinc-300">{row.seller.name}</span>
                <span className="text-zinc-400">·</span>
                <span className="truncate text-xs font-normal text-zinc-400">{category.label}</span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className={cls("text-xs font-normal", NUM, row.slaHours < 0 ? "text-rose-300" : "text-zinc-300")}>
                  AI grade {row.aiGrade} · {row.slaHours < 0 ? `${Math.abs(row.slaHours)}h over SLA` : `due in ${row.slaHours}h`}
                </span>
                <button
                  type="button"
                  onClick={() => onPin(row.id)}
                  aria-pressed={isPinned}
                  className={cls("flex min-h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium", isPinned ? "text-[#14B8A6]" : "text-zinc-400", MOTION, FOCUS)}
                >
                  <Pin size={12} aria-hidden="true" />
                  {isPinned ? "Pinned" : "Pin"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="sr-only" aria-live="polite">
        {`Showing ${rows.length} items${statusFilter === "all" ? "" : ` with status ${statusFilter}`}, sorted by ${sortKey} ${sortDir}ending.`}
      </p>
      <span className="sr-only">{CATEGORIES.length} categories tracked.</span>
    </section>
  );
}

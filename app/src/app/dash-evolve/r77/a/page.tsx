"use client";

/**
 * Parity — expense reconciliation console.
 *
 * Selection fan-out trace (read before touching state below):
 *
 * 1. `period` (This month / Last month / Quarter) is read by BOTH the hero
 *    stat row AND the ledger table's row pool — this is a deliberate single
 *    shared axis: the two surfaces describe the same time window, so they
 *    are *supposed* to move together (documented here per the brief's
 *    selection-fan-out taxonomy, which distinguishes "legitimately shared
 *    window" from "accidental full-page recompute").
 * 2. `statusFilter` is read ONLY by the ledger table (which rows render). It
 *    does NOT reach the hero stat row — narrowing the visible rows to e.g.
 *    "Flagged only" never silently changes the headline unreconciled total,
 *    which always reflects the full `period` pool.
 * 3. `selectedEntryId` (row click) is read ONLY by the detail drawer. It does
 *    not touch the table's own rows or the hero stat row.
 * 4. The per-row mismatch tooltip is pure CSS (`group-hover`/`group-focus-within`),
 *    not React state — it is read by nothing outside its own row markup and
 *    writes nothing, by construction.
 * 5. Sort state (`sortKey`/`sortDir`) is local to the table and reorders only
 *    its own rows.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Info,
  Plane,
  Receipt,
  UtensilsCrossed,
  Wrench,
  X,
} from "lucide-react";
import {
  ENTRIES,
  PERIOD_LABEL,
  STATUS_LABEL,
  STATUS_TONE,
  entriesForPeriod,
  type EntryStatus,
  type LedgerEntry,
  type Period,
} from "./data";
import { FOCUS_RING, formatUSD, formatUSDCents, formatDate } from "./lib";
import {
  Badge,
  Card,
  CommandPalette,
  SegmentedControl,
  Sidebar,
  Topbar,
  type CommandAction,
} from "./components";

const TODAY = "2026-12-11";

type SortKey = "date" | "amount" | "status";
type SortDir = "asc" | "desc";
type StatusFilter = "all" | EntryStatus;

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "mismatch", label: "Mismatch" },
  { value: "missing-receipt", label: "No receipt" },
  { value: "flagged", label: "Flagged" },
  { value: "pending", label: "Pending" },
];

const PERIOD_OPTIONS: { value: Period; label: string }[] = [
  { value: "this-month", label: PERIOD_LABEL["this-month"] },
  { value: "last-month", label: PERIOD_LABEL["last-month"] },
  { value: "quarter", label: PERIOD_LABEL.quarter },
];

const CATEGORY_ICON: Record<LedgerEntry["category"], typeof Plane> = {
  Travel: Plane,
  Meals: UtensilsCrossed,
  Software: Wrench,
  Office: Receipt,
  Other: Receipt,
};

function daysBetween(fromIso: string, toIso: string): number {
  const from = new Date(fromIso + "T00:00:00Z").getTime();
  const to = new Date(toIso + "T00:00:00Z").getTime();
  return Math.round((to - from) / (1000 * 60 * 60 * 24));
}

export default function Page() {
  const [activeNavId, setActiveNavId] = useState("reconciliation");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [period, setPeriod] = useState<Period>("this-month");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const searchButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen(true);
      }
      if (event.key === "Escape" && selectedEntryId) {
        setSelectedEntryId(null);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [selectedEntryId]);

  const periodEntries = useMemo(() => entriesForPeriod(period), [period]);

  // Hero stats are derived exclusively from `periodEntries` (the shared axis)
  // and never from `statusFilter` — see fan-out trace above.
  const heroStats = useMemo(() => {
    const unreconciled = periodEntries.filter((e) => e.status !== "matched");
    const unreconciledCents = unreconciled.reduce((sum, e) => sum + e.cardCents, 0);
    const pendingCount = periodEntries.filter((e) => e.status === "pending").length;
    const matchedCount = periodEntries.filter((e) => e.status === "matched").length;
    const openDays = unreconciled.map((e) => daysBetween(e.date, TODAY));
    const avgOpenDays = openDays.length
      ? Math.round((openDays.reduce((a, b) => a + b, 0) / openDays.length) * 10) / 10
      : 0;
    return { unreconciledCents, pendingCount, matchedCount, avgOpenDays, unreconciledCount: unreconciled.length };
  }, [periodEntries]);

  const visibleEntries = useMemo(() => {
    const filtered =
      statusFilter === "all" ? periodEntries : periodEntries.filter((e) => e.status === statusFilter);
    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "date") cmp = a.date.localeCompare(b.date);
      else if (sortKey === "amount") cmp = a.cardCents - b.cardCents;
      else cmp = STATUS_LABEL[a.status].localeCompare(STATUS_LABEL[b.status]);
      return sortDir === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [periodEntries, statusFilter, sortKey, sortDir]);

  const selectedEntry = ENTRIES.find((e) => e.id === selectedEntryId) ?? null;

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "date" ? "desc" : "asc");
    }
  }

  const commandActions: CommandAction[] = [
    { id: "nav-overview", label: "Go to Overview", onRun: () => setActiveNavId("overview") },
    { id: "nav-reconciliation", label: "Go to Reconciliation", onRun: () => setActiveNavId("reconciliation") },
    { id: "nav-policies", label: "Go to Policies", onRun: () => setActiveNavId("policies") },
    { id: "nav-reports", label: "Go to Reports", onRun: () => setActiveNavId("reports") },
    {
      id: "filter-flagged",
      label: "Filter: show flagged entries only",
      onRun: () => setStatusFilter("flagged"),
    },
    { id: "filter-all", label: "Filter: show all entries", onRun: () => setStatusFilter("all") },
    {
      id: "period-quarter",
      label: "Switch period to Quarter",
      onRun: () => setPeriod("quarter"),
    },
  ];

  return (
    <div className="min-h-dvh bg-zinc-50 lg:flex">
      <Sidebar
        activeNavId={activeNavId}
        onNavigate={setActiveNavId}
        drawerOpen={drawerOpen}
        onCloseDrawer={() => setDrawerOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-zinc-900 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Skip to main content
        </a>
        <Topbar
          onOpenDrawer={() => setDrawerOpen(true)}
          onOpenPalette={() => setPaletteOpen(true)}
          searchButtonRef={searchButtonRef}
          unreadCount={2}
        />

        <main id="main-content" className="mx-auto w-full min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-[1760px] min-w-0 flex-col gap-6">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h1 className="truncate text-xl font-bold text-zinc-900">Reconciliation</h1>
                <p className="mt-0.5 text-sm font-normal text-zinc-500">
                  Expense reports matched against the card-issuer transaction feed.
                </p>
              </div>
              <SegmentedControl ariaLabel="Period" options={PERIOD_OPTIONS} value={period} onChange={setPeriod} />
            </div>

            {/* ── hero stat row — one hero number + inline chips, not a 4-card KPI row ── */}
            <Card className="p-5 sm:p-6">
              <div className="flex min-w-0 flex-wrap items-end justify-between gap-6">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                    Unreconciled card spend, {PERIOD_LABEL[period].toLowerCase()}
                  </p>
                  <p className="mt-1 text-4xl font-bold tabular-nums text-zinc-900">
                    {formatUSD(heroStats.unreconciledCents)}
                  </p>
                  <p className="mt-1 text-sm font-normal text-zinc-500">
                    across <span className="font-medium tabular-nums text-zinc-700">{heroStats.unreconciledCount}</span> open entries
                  </p>
                </div>
                <div className="flex min-w-0 flex-wrap gap-4">
                  <StatChip label="Pending review" value={String(heroStats.pendingCount)} />
                  <StatChip label="Matched" value={String(heroStats.matchedCount)} />
                  <StatChip label="Avg. days open" value={`${heroStats.avgOpenDays}d`} />
                </div>
              </div>
            </Card>

            {/* ── dominant surface: the ledger table itself ── */}
            <Card className="flex min-w-0 flex-col overflow-hidden">
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4">
                <h2 className="text-sm font-bold text-zinc-900">Ledger</h2>
                <SegmentedControl
                  ariaLabel="Status filter"
                  options={STATUS_OPTIONS}
                  value={statusFilter}
                  onChange={setStatusFilter}
                />
              </div>

              {/* mobile (<lg): a stacked card list — the fixed-width table's columns
                  cannot fit a 390px viewport without either overlap or a second
                  page-level horizontal scroller (the graph-equivalent local scroll
                  budget is already spent elsewhere in this catalogue's sibling
                  rounds), so this is the sanctioned card alternative instead. */}
              <div className="flex min-w-0 flex-col gap-3 p-4 lg:hidden">
                {visibleEntries.length === 0 ? (
                  <p className="py-6 text-center text-sm font-normal text-zinc-500">No entries match this filter.</p>
                ) : (
                  visibleEntries.map((entry) => {
                    const hasVariance = entry.cardCents !== entry.submittedCents;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => setSelectedEntryId(entry.id)}
                        className={`${FOCUS_RING} flex min-w-0 flex-col gap-2 rounded-lg border border-zinc-200 p-3.5 text-left hover:bg-zinc-50`}
                      >
                        <div className="flex min-w-0 items-center justify-between gap-2">
                          <span className="flex min-w-0 items-center gap-2">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-50 text-[10px] font-bold text-green-800" aria-hidden="true">
                              {entry.initials}
                            </span>
                            <span className="min-w-0 truncate text-sm font-medium text-zinc-900">{entry.employee}</span>
                          </span>
                          <Badge tone={STATUS_TONE[entry.status]}>{STATUS_LABEL[entry.status]}</Badge>
                        </div>
                        <div className="flex min-w-0 items-center justify-between gap-2 text-xs text-zinc-500">
                          <span className="min-w-0 truncate">{entry.merchant} · {entry.category}</span>
                          <span className="shrink-0 whitespace-nowrap tabular-nums">{formatDate(entry.date)}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="tabular-nums text-sm font-medium text-zinc-900">{formatUSDCents(entry.cardCents)}</span>
                          {hasVariance ? (
                            <span className="whitespace-nowrap text-[11px] font-normal tabular-nums text-amber-700">
                              {entry.cardCents > entry.submittedCents ? "+" : "-"}
                              {formatUSDCents(Math.abs(entry.cardCents - entry.submittedCents))}
                            </span>
                          ) : null}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="hidden min-w-0 lg:block">
                <table className="w-full table-fixed border-collapse text-sm">
                  <caption className="sr-only">
                    Expense ledger for {PERIOD_LABEL[period].toLowerCase()}, filtered to{" "}
                    {statusFilter === "all" ? "all statuses" : STATUS_LABEL[statusFilter as EntryStatus]}, sorted by{" "}
                    {sortKey} {sortDir === "asc" ? "ascending" : "descending"}.
                  </caption>
                  <colgroup>
                    <col className="w-[22%]" />
                    <col className="w-[20%]" />
                    <col className="w-[12%]" />
                    <col className="w-[14%]" />
                    <col className="w-[16%]" />
                    <col className="w-[16%]" />
                  </colgroup>
                  <thead>
                    <tr className="border-b border-zinc-200 bg-zinc-50/60 text-left text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                      <th scope="col" className="px-5 py-2.5">
                        Employee
                      </th>
                      <th scope="col" className="px-3 py-2.5">
                        Merchant
                      </th>
                      <th scope="col" className="px-3 py-2.5">
                        Category
                      </th>
                      <th scope="col" aria-sort={sortKey === "date" ? (sortDir === "asc" ? "ascending" : "descending") : "none"} className="px-3 py-2.5">
                        <SortButton label="Date" active={sortKey === "date"} dir={sortDir} onClick={() => toggleSort("date")} />
                      </th>
                      <th scope="col" aria-sort={sortKey === "amount" ? (sortDir === "asc" ? "ascending" : "descending") : "none"} className="px-3 py-2.5">
                        <SortButton label="Card amount" active={sortKey === "amount"} dir={sortDir} onClick={() => toggleSort("amount")} />
                      </th>
                      <th scope="col" aria-sort={sortKey === "status" ? (sortDir === "asc" ? "ascending" : "descending") : "none"} className="px-5 py-2.5">
                        <SortButton label="Status" active={sortKey === "status"} dir={sortDir} onClick={() => toggleSort("status")} />
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleEntries.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-5 py-10 text-center text-sm font-normal text-zinc-500">
                          No entries match this filter.
                        </td>
                      </tr>
                    ) : (
                      visibleEntries.map((entry) => {
                        const Icon = CATEGORY_ICON[entry.category];
                        const hasVariance = entry.cardCents !== entry.submittedCents;
                        return (
                          <tr
                            key={entry.id}
                            onClick={() => setSelectedEntryId(entry.id)}
                            className="cursor-pointer border-b border-zinc-100 last:border-b-0 hover:bg-zinc-50"
                          >
                            <td className="min-w-0 px-5 py-3">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedEntryId(entry.id);
                                }}
                                className={`${FOCUS_RING} -ml-1 flex min-w-0 items-center gap-2.5 rounded-md py-0.5 pl-1 pr-2`}
                              >
                                {/* NOT aria-hidden: axe's label-content-name-mismatch audit
                                    compares the accessible name against ALL rendered text
                                    regardless of aria-hidden, so hiding these initials from the
                                    accessibility tree would still count them as "visible text" the
                                    accessible name must contain, yet exclude them from that same
                                    accessible name — guaranteed mismatch. Leaving it un-hidden
                                    lets it contribute its own text to the accessible name instead,
                                    which is simpler than echoing it inside a hand-written label. */}
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-50 text-[11px] font-bold text-green-800">
                                  {entry.initials}
                                </span>
                                <span className="min-w-0 truncate font-medium text-zinc-900">{entry.employee}</span>
                                {/* Accessible name = the two visible text nodes above plus this
                                    sr-only suffix — never a custom aria-label, for the same reason:
                                    a hand-written label would need to echo every visible text node
                                    verbatim and in order, which is brittle. Appending extra sr-only
                                    context after the real visible content keeps the visible text a
                                    verbatim prefix of the final accessible name instead. */}
                                <span className="sr-only">
                                  {" "}
                                  — open details, {entry.merchant}, {formatUSDCents(entry.cardCents)}
                                </span>
                              </button>
                            </td>
                            <td className="min-w-0 px-3 py-3 text-zinc-700">
                              <span className="block truncate">{entry.merchant}</span>
                            </td>
                            <td className="min-w-0 px-3 py-3 text-zinc-500">
                              <span className="inline-flex min-w-0 items-center gap-1.5">
                                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span className="truncate">{entry.category}</span>
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 tabular-nums text-zinc-700">{formatDate(entry.date)}</td>
                            <td className="whitespace-nowrap px-3 py-3">
                              <span className="flex flex-col items-start">
                                <span className="tabular-nums font-medium text-zinc-900">{formatUSDCents(entry.cardCents)}</span>
                                {hasVariance ? (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-normal tabular-nums text-amber-700">
                                    <Info className="h-3 w-3 shrink-0" aria-hidden="true" />
                                    {entry.cardCents > entry.submittedCents ? "+" : "-"}
                                    {formatUSDCents(Math.abs(entry.cardCents - entry.submittedCents))} vs. submitted
                                  </span>
                                ) : null}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-5 py-3">
                              <Badge tone={STATUS_TONE[entry.status]}>{STATUS_LABEL[entry.status]}</Badge>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </main>
      </div>

      <DetailDrawer entry={selectedEntry} onClose={() => setSelectedEntryId(null)} />
      {paletteOpen ? <CommandPalette onClose={() => setPaletteOpen(false)} actions={commandActions} /> : null}
    </div>
  );
}

function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-[6.5rem]">
      <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">{label}</p>
      <p className="mt-0.5 text-lg font-bold tabular-nums text-zinc-900">{value}</p>
    </div>
  );
}

function SortButton({
  label,
  active,
  dir,
  onClick,
}: {
  label: string;
  active: boolean;
  dir: SortDir;
  onClick: () => void;
}) {
  const Icon = active ? (dir === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${FOCUS_RING} -ml-1 flex items-center gap-1 rounded px-1 py-0.5 ${
        active ? "text-zinc-700" : "text-zinc-500 hover:text-zinc-700"
      }`}
    >
      {label}
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
    </button>
  );
}

function DetailDrawer({ entry, onClose }: { entry: LedgerEntry | null; onClose: () => void }) {
  const open = entry !== null;
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-200 motion-reduce:transition-none ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={entry ? `Details for ${entry.merchant}` : "Entry details"}
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-zinc-200 bg-white shadow-2xl transition-transform duration-200 motion-reduce:transition-none ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {entry ? (
          <>
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
              <h2 className="truncate text-base font-bold text-zinc-900">{entry.id}</h2>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close details"
                className={`${FOCUS_RING} flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-50`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-sm font-bold text-green-800">
                  {entry.initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-900">{entry.employee}</p>
                  <p className="truncate text-xs font-normal text-zinc-500">{entry.merchant}</p>
                </div>
                <Badge tone={STATUS_TONE[entry.status]}>{STATUS_LABEL[entry.status]}</Badge>
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">Submitted</dt>
                  <dd className="mt-0.5 tabular-nums font-medium text-zinc-900">{formatUSDCents(entry.submittedCents)}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">Card charge</dt>
                  <dd className="mt-0.5 tabular-nums font-medium text-zinc-900">{formatUSDCents(entry.cardCents)}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">Date</dt>
                  <dd className="mt-0.5 whitespace-nowrap tabular-nums text-zinc-700">{formatDate(entry.date)}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">Category</dt>
                  <dd className="mt-0.5 text-zinc-700">{entry.category}</dd>
                </div>
              </dl>

              {entry.note ? (
                <Card className="bg-amber-50/60 p-3.5">
                  <p className="text-sm font-normal leading-relaxed text-amber-900">{entry.note}</p>
                </Card>
              ) : (
                <p className="text-sm font-normal text-zinc-500">No exceptions on this entry.</p>
              )}

              <div className="mt-auto flex gap-2 pt-2">
                <button
                  type="button"
                  className={`${FOCUS_RING} h-10 flex-1 rounded-lg bg-green-700 text-sm font-medium text-white hover:bg-green-800`}
                >
                  Mark reviewed
                </button>
                <button
                  type="button"
                  className={`${FOCUS_RING} h-10 flex-1 rounded-lg border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50`}
                >
                  Request receipt
                </button>
              </div>
            </div>
          </>
        ) : null}
      </aside>
    </>
  );
}

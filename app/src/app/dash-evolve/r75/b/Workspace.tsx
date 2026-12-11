"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Inbox, X } from "lucide-react";
import {
  PRIORITY_RANK,
  QUEUE_STATS,
  TICKETS,
  formatMinutes,
  percentFmt,
  ticketById,
} from "./data";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { CommandPalette } from "./CommandPalette";
import { TicketRail, type SortDir, type SortKey, type StatusFilter } from "./TicketRail";
import { PinnedSummaryCard } from "./PinnedSummaryCard";
import { DetailPane } from "./DetailPane";
import { FOCUS_RING } from "./ui";

export function Workspace() {
  // Selection: drives the detail pane only. The default lands on the most urgent open ticket so
  // the detail pane is never empty on first load.
  const [selectedId, setSelectedId] = useState<string>(TICKETS[0].id);

  // Pin: a completely separate gesture from selection. Its only reader is PinnedSummaryCard, in
  // the rail — selecting a row never touches this set, and pinning never touches `selectedId`.
  const [pinnedIds, setPinnedIds] = useState<Set<string>>(new Set());

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("updated");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileView, setMobileView] = useState<"list" | "detail">("list");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [navMessage, setNavMessage] = useState("");
  const drawerCloseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function onKeydown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKeydown);
    return () => window.removeEventListener("keydown", onKeydown);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    drawerCloseRef.current?.focus();
    function onKeydown(e: KeyboardEvent) {
      if (e.key === "Escape") setDrawerOpen(false);
    }
    window.addEventListener("keydown", onKeydown);
    return () => window.removeEventListener("keydown", onKeydown);
  }, [drawerOpen]);

  const rows = useMemo(() => {
    const filtered = statusFilter === "all" ? TICKETS : TICKETS.filter((t) => t.status === statusFilter);
    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "updated") cmp = a.updatedSort - b.updatedSort;
      else cmp = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || a.updatedSort - b.updatedSort;
      return sortDir === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [statusFilter, sortKey, sortDir]);

  const selectedTicket = ticketById(selectedId) ?? null;

  function handleSelect(id: string) {
    setSelectedId(id);
    setMobileView("detail");
  }

  function handleTogglePin(id: string) {
    setPinnedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  function handleNavigate(label: string) {
    setDrawerOpen(false);
    if (label === "Inbox") {
      setNavMessage("");
      return;
    }
    if (label.startsWith("Switching to")) {
      setNavMessage(`${label} isn't available in this preview.`);
      return;
    }
    setNavMessage(`${label} isn't available in this preview.`);
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-zinc-950 text-zinc-50">
      <a
        href="#main-content"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-50 focus-visible:rounded-lg focus-visible:bg-zinc-900 focus-visible:px-4 focus-visible:py-2 focus-visible:text-[13px] focus-visible:font-medium focus-visible:text-zinc-50 focus-visible:shadow-[0_0_0_2px_#09090b,0_0_0_4px_#34d399]"
      >
        Skip to ticket inbox
      </a>

      <div className="hidden lg:block lg:w-64 lg:shrink-0 lg:border-r lg:border-white/10">
        <Sidebar onNavigate={handleNavigate} />
      </div>

      {drawerOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setDrawerOpen(false)}
            className={`absolute inset-0 bg-black/50 ${FOCUS_RING}`}
          />
          <div className="absolute inset-y-0 left-0 flex w-64 max-w-[85vw] flex-col border-r border-white/10 bg-zinc-950 shadow-xl shadow-black/50">
            <div className="flex items-center justify-end border-b border-white/10 p-2">
              <button
                ref={drawerCloseRef}
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className={`flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/5 ${FOCUS_RING}`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <Sidebar onNavigate={handleNavigate} />
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenPalette={() => setPaletteOpen(true)}
          onOpenMenu={() => setDrawerOpen(true)}
          onNewTicket={() => setNavMessage("Creating tickets isn't available in this preview.")}
        />

        <main id="main-content" className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="shrink-0 border-b border-white/10 px-4 py-4 sm:px-6">
            <div className="flex items-center gap-2">
              <Inbox className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
              <h1
                className="text-[22px] font-semibold text-zinc-50"
                style={{ fontFamily: "var(--font-display-grotesk)" }}
              >
                Inbox
              </h1>
            </div>
            <p className="mt-0.5 text-[13px] font-normal text-zinc-400">
              Every ticket across email, chat and phone for Acme Corp.
            </p>

            <dl className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5">
              <QueueStat label="Open" value={String(QUEUE_STATS.open)} />
              <QueueStat label="Pending" value={String(QUEUE_STATS.pending)} />
              <QueueStat label="Avg. 1st reply" value={formatMinutes(QUEUE_STATS.avgFirstResponse)} />
              <QueueStat
                label="SLA breaches"
                value={String(QUEUE_STATS.breaches)}
                tone={QUEUE_STATS.breaches > 0 ? "text-rose-400" : "text-zinc-50"}
              />
              <QueueStat label="CSAT" value={percentFmt.format(QUEUE_STATS.avgCsat)} />
            </dl>
          </div>

          <div className="flex min-h-0 flex-1 overflow-hidden">
            <div
              className={`${
                mobileView === "detail" ? "hidden" : "flex"
              } min-h-0 w-full flex-col gap-3 border-r border-white/10 bg-zinc-950 p-3 lg:flex lg:w-[400px] lg:shrink-0`}
            >
              <PinnedSummaryCard pinnedIds={pinnedIds} />
              <div className="min-h-0 flex-1 overflow-hidden rounded-xl border border-white/10 bg-zinc-900">
                <TicketRail
                  tickets={rows}
                  selectedId={selectedId}
                  pinnedIds={pinnedIds}
                  statusFilter={statusFilter}
                  sortKey={sortKey}
                  sortDir={sortDir}
                  onSelect={handleSelect}
                  onTogglePin={handleTogglePin}
                  onStatusFilterChange={setStatusFilter}
                  onSort={handleSort}
                />
              </div>
            </div>

            <div
              className={`${
                mobileView === "list" ? "hidden" : "flex"
              } min-h-0 min-w-0 flex-1 flex-col lg:flex`}
            >
              {selectedTicket ? (
                <DetailPane ticket={selectedTicket} onBack={() => setMobileView("list")} />
              ) : (
                <div className="flex flex-1 items-center justify-center p-6 text-[13px] font-normal text-zinc-400">
                  Select a ticket to see its details.
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      <p aria-live="polite" className="sr-only">
        {navMessage}
      </p>

      <CommandPalette
        tickets={TICKETS}
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        onJumpTo={handleSelect}
      />
    </div>
  );
}

function QueueStat({ label, value, tone = "text-zinc-50" }: { label: string; value: string; tone?: string }) {
  return (
    <div className="flex items-baseline gap-1.5 whitespace-nowrap">
      <dt className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">{label}</dt>
      <dd className={`text-[13px] font-semibold tabular-nums ${tone}`}>{value}</dd>
    </div>
  );
}

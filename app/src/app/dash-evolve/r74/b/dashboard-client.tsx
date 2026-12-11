"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { LOADS, type Load, type LoadStatus } from "./data";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { KpiStrip } from "./kpi-strip";
import { ShipmentsTable } from "./shipments-table";
import { CommandPalette } from "./command-palette";
import { NewLoadDialog } from "./new-load-dialog";
import { FOCUS_RING } from "./ui";

const ALL_STATUSES: LoadStatus[] = [
  "Scheduled",
  "In Transit",
  "At Risk",
  "Delayed",
  "Delivered",
  "Cancelled",
];

const FILTER_DEBOUNCE_MS = 260;

export function DashboardClient() {
  // Loads created through the "New load" dialog, kept separate from the literal seed data and
  // prepended ahead of it — this is the only state that ever grows the row set itself.
  const [extraLoads, setExtraLoads] = useState<Load[]>([]);
  const allLoads = useMemo(() => [...extraLoads, ...LOADS], [extraLoads]);

  // Status filter: `checked` reflects the popover checkboxes instantly; `applied` is what the grid
  // and KPI strip actually read, updated after a short debounce so an async-feeling skeleton can
  // show without freezing the UI. Both the grid and the KPI strip reduce over the exact same
  // `filteredRows` array below, so totals can never drift from what's on screen.
  const [checkedStatuses, setCheckedStatuses] = useState<Set<LoadStatus>>(new Set(ALL_STATUSES));
  const [appliedStatuses, setAppliedStatuses] = useState<Set<LoadStatus>>(new Set(ALL_STATUSES));
  const [isFiltering, setIsFiltering] = useState(false);
  const filterTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Which row's detail is disclosed. Lifted this one level above the table (rather than kept
  // purely local there) only so the command palette can also set it when jumping to a result —
  // it still never reads or writes selection, sort, density, or column-visibility state.
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Command palette: fully self-contained open flag, read by nothing else.
  const [paletteOpen, setPaletteOpen] = useState(false);

  // New-load dialog: its own open flag; the only thing it writes elsewhere is appending to
  // `extraLoads` on submit.
  const [newLoadOpen, setNewLoadOpen] = useState(false);

  // Mobile nav drawer: independent of every other piece of state on the page.
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);

  // Secondary-nav status line: set when a sidebar link to a section this preview doesn't build
  // is clicked. Independent of the drawer, the palette and the grid.
  const [navMessage, setNavMessage] = useState("");
  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    drawerCloseRef.current?.focus();
    function onKeydown(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileMenuOpen(false);
    }
    window.addEventListener("keydown", onKeydown);
    return () => window.removeEventListener("keydown", onKeydown);
  }, [mobileMenuOpen]);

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

  function toggleStatus(s: LoadStatus) {
    const next = new Set(checkedStatuses);
    if (next.has(s)) next.delete(s);
    else next.add(s);
    // Never allow every status to be unchecked — an empty board reads as a bug, not a filter.
    if (next.size === 0) return;
    // Set the "filtering" flag here, at the moment the user actually changes the filter, rather
    // than inside the effect below that reacts to it — the effect only arms/clears the debounce
    // timer, it never sets state synchronously in its own body.
    setIsFiltering(true);
    setCheckedStatuses(next);
  }

  useEffect(() => {
    if (filterTimer.current) clearTimeout(filterTimer.current);
    filterTimer.current = setTimeout(() => {
      setAppliedStatuses(checkedStatuses);
      setIsFiltering(false);
    }, FILTER_DEBOUNCE_MS);
    return () => {
      if (filterTimer.current) clearTimeout(filterTimer.current);
    };
  }, [checkedStatuses]);

  const filteredRows = useMemo(
    () => allLoads.filter((l) => appliedStatuses.has(l.status)),
    [allLoads, appliedStatuses],
  );

  function jumpToLoad(id: string) {
    setExpandedId(id);
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => {
      document
        .getElementById(`row-${id}`)
        ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    });
  }

  function handleNavigate(label: string) {
    setMobileMenuOpen(false);
    if (label === "Load board") {
      const reduceMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      mainRef.current?.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      setNavMessage("");
    } else {
      setNavMessage(`${label} isn't built in this preview yet.`);
    }
  }

  function handleCreateLoad(load: Load) {
    setExtraLoads((prev) => [load, ...prev]);
    setNavMessage(`Added ${load.id} to the board.`);
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-zinc-50">
      <div className="hidden md:block">
        <Sidebar onNavigate={handleNavigate} />
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 md:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
            className={`absolute inset-0 bg-zinc-900/40 ${FOCUS_RING}`}
          />
          <div className="absolute inset-y-0 left-0 flex w-64 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex items-center justify-end border-b border-zinc-200 p-2">
              <button
                ref={drawerCloseRef}
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className={`flex h-8 w-8 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 ${FOCUS_RING}`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <Sidebar onNavigate={handleNavigate} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenPalette={() => setPaletteOpen(true)}
          onOpenMenu={() => setMobileMenuOpen(true)}
          onOpenNewLoad={() => setNewLoadOpen(true)}
        />

        <main ref={mainRef} className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 sm:p-6">
          <div>
            <h1
              className="text-[22px] font-semibold text-zinc-900"
              style={{ fontFamily: "var(--font-display-grotesk)" }}
            >
              Load board
            </h1>
            <p className="mt-0.5 text-[13px] font-normal text-zinc-500">
              Every active and recent load on the Southwest Dispatch desk.
            </p>
          </div>

          <KpiStrip rows={filteredRows} />

          <ShipmentsTable
            rows={filteredRows}
            isFiltering={isFiltering}
            checkedStatuses={checkedStatuses}
            onToggleStatus={toggleStatus}
            expandedId={expandedId}
            onToggleExpand={(id) => setExpandedId((prev) => (prev === id ? null : id))}
          />
        </main>
      </div>

      <p aria-live="polite" className="sr-only">
        {navMessage}
      </p>

      <CommandPalette
        loads={allLoads}
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        onJumpTo={jumpToLoad}
      />

      <NewLoadDialog
        open={newLoadOpen}
        onOpenChange={setNewLoadOpen}
        nextSequence={extraLoads.length + 1}
        onCreate={handleCreateLoad}
      />
    </div>
  );
}

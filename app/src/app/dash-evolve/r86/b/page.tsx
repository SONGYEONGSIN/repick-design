"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MobileDrawer, Sidebar } from "./components/Sidebar";
import { Topbar, type TopbarNotification } from "./components/Topbar";
import { Board } from "./components/Board";
import { Inspector } from "./components/Inspector";
import { INITIAL_UNITS, isOverdue, type StageId, type Unit } from "./lib/data";

const WORKSPACES = ["Main Refurb Hub", "Overflow Hub", "Returns Hub"];

const INITIAL_NOTIFICATIONS: TopbarNotification[] = [
  {
    id: "n1",
    title: "Unit DW-0992 is 9 days in Repair",
    detail: "Compact Rangefinder has crossed the overdue threshold for its stage.",
    timeLabel: "12m ago",
    read: false,
  },
  {
    id: "n2",
    title: "QA Check backlog growing",
    detail: "4 units are now waiting on final inspection before listing.",
    timeLabel: "1h ago",
    read: false,
  },
  {
    id: "n3",
    title: "Weekly refurb digest ready",
    detail: "19 units cleared to the storefront last week.",
    timeLabel: "Yesterday",
    read: true,
  },
];

export default function Page() {
  // --- App shell / chrome state (neutral, independent of the board below) ---
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [workspaceIndex, setWorkspaceIndex] = useState(0);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [searchQuery, setSearchQuery] = useState("");

  // --- The one real data model this page owns: every unit on the board,
  // including its current stage. A drag-move or a keyboard "move to stage"
  // action both funnel through `moveUnit`, which is the only thing that
  // changes `stage` — selection (below) never touches it. ---
  const [units, setUnits] = useState<Unit[]>(INITIAL_UNITS);

  // --- Selection architecture (exactly two tiers, nothing else reads either
  // one): the raw id goes to the Board for self-highlighting the pinned
  // card's border only; the fully-resolved Unit object goes to exactly one
  // consumer, the Inspector panel. ---
  const [pinnedUnitId, setPinnedUnitId] = useState<string | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(false);

  const mainHeadingRef = useRef<HTMLHeadingElement>(null);
  const mobileNavTriggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const closeMobileNav = useCallback(() => {
    setMobileNavOpen(false);
    mobileNavTriggerRef.current?.focus();
  }, []);

  const focusSearch = useCallback(() => {
    searchInputRef.current?.focus();
  }, []);

  // Global ⌘K focuses the one search field this console has.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        focusSearch();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focusSearch]);

  const cycleWorkspace = useCallback(() => {
    setWorkspaceIndex((i) => (i + 1) % WORKSPACES.length);
  }, []);

  const toggleNotificationRead = useCallback((id: string) => {
    setNotifications((cur) => cur.map((n) => (n.id === id ? { ...n, read: !n.read } : n)));
  }, []);

  // Interaction 2 — click-card-to-pin: sets the one piece of shared selection
  // state and opens the inspector (the drawer variant, below `xl:`; the
  // persistent pane just updates its content at `xl:` and up).
  const pinUnit = useCallback((id: string) => {
    setPinnedUnitId(id);
    setInspectorOpen(true);
  }, []);

  const closeInspector = useCallback(() => {
    setInspectorOpen(false);
  }, []);

  // Interaction 1 — drag-and-drop (plus its keyboard-operable "move to stage"
  // alternative in each card) both call this. A stage change resets the
  // unit's clock on its new stage, which is a real, visible effect on the
  // same data that drives the overdue badges and the header's overdue count.
  const moveUnit = useCallback((id: string, stage: StageId) => {
    setUnits((cur) => cur.map((u) => (u.id === id ? { ...u, stage, daysInStage: 0 } : u)));
  }, []);

  // Resolved exactly once, passed to exactly one consumer: the Inspector.
  const pinnedUnit = useMemo(() => units.find((u) => u.id === pinnedUnitId) ?? null, [units, pinnedUnitId]);

  // Header-strip aggregates: derived only from `units`, never from
  // `pinnedUnitId` — this line must read identically whether anything is
  // pinned or not.
  const totalUnits = units.length;
  const overdueCount = useMemo(() => units.filter(isOverdue).length, [units]);

  return (
    <div className="flex h-dvh bg-zinc-950 text-zinc-50">
      <Sidebar workspace={WORKSPACES[workspaceIndex]} onCycleWorkspace={cycleWorkspace} />
      <MobileDrawer
        open={mobileNavOpen}
        onClose={closeMobileNav}
        workspace={WORKSPACES[workspaceIndex]}
        onCycleWorkspace={cycleWorkspace}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenMobileNav={() => setMobileNavOpen(true)}
          query={searchQuery}
          onQueryChange={setSearchQuery}
          notifications={notifications}
          onToggleRead={toggleNotificationRead}
          mobileNavTriggerRef={mobileNavTriggerRef}
          searchInputRef={searchInputRef}
        />

        <main className="flex min-h-0 flex-1 flex-col overflow-hidden px-4 py-4 sm:px-6 lg:px-6 lg:py-5">
          {/* Slim header strip: title + inline aggregates woven into one line,
              not a bordered KPI-tile row. Fully independent of the pin. */}
          <div className="mb-3 flex shrink-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h1
              ref={mainHeadingRef}
              tabIndex={-1}
              className="font-[family-name:var(--font-display-grotesk)] text-2xl font-semibold text-zinc-50 focus:outline-2 focus:outline-offset-2 focus:outline-amber-400"
            >
              Refurbishment board
            </h1>
            <p className="text-sm font-normal text-zinc-400">
              <span className="font-medium tabular-nums text-zinc-100">{totalUnits}</span> units in flow ·{" "}
              <span className="font-medium tabular-nums text-amber-400">{overdueCount}</span> overdue
            </p>
          </div>

          <div className="flex min-h-0 flex-1 overflow-hidden rounded-xl border border-white/10 bg-zinc-900/30">
            <div className="min-w-0 flex-1 overflow-hidden p-3 sm:p-4">
              <Board units={units} pinnedUnitId={pinnedUnitId} onPin={pinUnit} onMoveUnit={moveUnit} query={searchQuery} />
            </div>
            <Inspector unit={pinnedUnit} open={inspectorOpen} onClose={closeInspector} />
          </div>
        </main>
      </div>
    </div>
  );
}

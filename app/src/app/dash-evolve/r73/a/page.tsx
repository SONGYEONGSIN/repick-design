"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TILES, RETURN_ROWS, DRAFT_ROW, WORKSPACES, NOTIFICATIONS, type Period, PERIOD_LABEL } from "./lib/data";
import { Sidebar, MobileDrawer, buildNavItems } from "./components/Sidebar";
import { Topbar } from "./components/Topbar";
import { StatTile } from "./components/StatTile";
import { ReturnsTable } from "./components/ReturnsTable";
import { CommandPalette, type CommandAction } from "./components/CommandPalette";

const PERIODS: Period[] = ["7d", "30d", "90d"];

function PeriodToggle({ period, onChange }: { period: Period; onChange: (p: Period) => void }) {
  return (
    // No aria-label: each button already announces its own name + pressed
    // state, and the group sits directly beside the "Key metrics" heading.
    <div role="group" aria-labelledby="metrics-heading" className="flex items-center gap-1 rounded-full bg-zinc-100 p-1">
      {PERIODS.map((p) => {
        const isActive = p === period;
        return (
          <button
            key={p}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(p)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2] ${
              isActive ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            {PERIOD_LABEL[p]}
          </button>
        );
      })}
    </div>
  );
}

export default function Page() {
  const [period, setPeriod] = useState<Period>("30d");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [draftAdded, setDraftAdded] = useState(false);
  const [workspaceIndex, setWorkspaceIndex] = useState(0);
  const [activeNavId, setActiveNavId] = useState("overview");
  const [readIds, setReadIds] = useState<string[]>(
    NOTIFICATIONS.filter((n) => n.read).map((n) => n.id)
  );

  const topRef = useRef<HTMLDivElement>(null);
  const metricsRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const mainHeadingRef = useRef<HTMLHeadingElement>(null);
  const tileRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const rows = useMemo(() => (draftAdded ? [DRAFT_ROW, ...RETURN_ROWS] : RETURN_ROWS), [draftAdded]);
  const unreadCount = NOTIFICATIONS.length - readIds.length;
  const toggleRead = useCallback((id: string) => {
    setReadIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }, []);

  // `scrollTo` takes a plain string KEY, not an element — it is the only
  // place that ever reads a ref's `.current`, and it only does so inside its
  // own callback body (which runs on invocation, i.e. a click), never inside
  // a `useMemo` factory. Callers (navItems, command palette actions) just
  // pass a key; they never touch `.current` themselves.
  const scrollTo = useCallback((navId: string, key: string) => {
    setActiveNavId(navId);
    setMobileNavOpen(false);
    const el =
      key === "top"
        ? topRef.current
        : key === "metrics"
          ? metricsRef.current
          : key === "table"
            ? tableRef.current
            : tileRefs.current[key] ?? null;
    if (!el) return;
    const reduceMotion =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }, []);

  const navItems = useMemo(
    () =>
      buildNavItems({
        onOverview: () => scrollTo("overview", "top"),
        onMetrics: () => scrollTo("metrics", "metrics"),
        onFraud: () => scrollTo("fraud", "fraud-flags"),
        onCarrier: () => scrollTo("carrier", "carrier-sla"),
        onTable: () => scrollTo("table", "table"),
      }),
    [scrollTo]
  );

  const workspace = WORKSPACES[workspaceIndex];

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const closePalette = useCallback(() => {
    setPaletteOpen(false);
    mainHeadingRef.current?.focus();
  }, []);

  const actions: CommandAction[] = useMemo(() => {
    const list: CommandAction[] = [
      {
        id: "overview",
        label: "Go to overview",
        hint: "Scroll to the top of the page",
        onSelect: () => scrollTo("overview", "top"),
      },
      ...TILES.map((tile) => ({
        id: tile.id,
        label: `Jump to ${tile.title}`,
        hint: tile.helpText,
        onSelect: () =>
          scrollTo(
            tile.id === "fraud-flags" ? "fraud" : tile.id === "carrier-sla" ? "carrier" : "metrics",
            tile.id
          ),
      })),
      {
        id: "table",
        label: "Jump to recent return requests",
        hint: "Scroll to the return requests table",
        onSelect: () => scrollTo("table", "table"),
      },
      {
        id: "new-return",
        label: draftAdded ? "Remove draft return" : "Create new return",
        hint: draftAdded ? "Removes the drafted RMA from the table" : "Adds a draft RMA to the top of the table",
        onSelect: () => setDraftAdded((v) => !v),
      },
      ...PERIODS.map((p) => ({
        id: `period-${p}`,
        label: `Set period: ${PERIOD_LABEL[p]}`,
        hint: "Update every metric tile to this window",
        onSelect: () => setPeriod(p),
      })),
    ];
    return list;
  }, [draftAdded, scrollTo]);

  return (
    <div className="flex min-h-screen bg-zinc-50">
      <Sidebar
        workspace={workspace}
        onCycleWorkspace={() => setWorkspaceIndex((i) => (i + 1) % WORKSPACES.length)}
        navItems={navItems}
        activeId={activeNavId}
      />
      <MobileDrawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        workspace={workspace}
        onCycleWorkspace={() => setWorkspaceIndex((i) => (i + 1) % WORKSPACES.length)}
        navItems={navItems}
        activeId={activeNavId}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenPalette={() => setPaletteOpen(true)}
          onToggleDraft={() => setDraftAdded((v) => !v)}
          draftAdded={draftAdded}
          unreadCount={unreadCount}
          readIds={readIds}
          onToggleRead={toggleRead}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
          <div ref={topRef} />
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1
                ref={mainHeadingRef}
                tabIndex={-1}
                className="font-[family-name:var(--font-display-wide)] text-2xl font-semibold text-zinc-900 outline-none"
              >
                Returns operations
              </h1>
              <p className="mt-1 text-sm font-normal text-zinc-600">{workspace}</p>
            </div>
          </div>

          <section ref={metricsRef} aria-labelledby="metrics-heading" className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="metrics-heading" className="text-sm font-medium text-zinc-900">
                Key metrics
              </h2>
              <PeriodToggle period={period} onChange={setPeriod} />
            </div>
            <div className="mt-4 grid grid-cols-12 gap-4 sm:gap-5">
              {TILES.map((tile) => (
                <StatTile
                  key={tile.id}
                  tile={tile}
                  period={period}
                  registerRef={(el) => {
                    tileRefs.current[tile.id] = el;
                  }}
                />
              ))}
            </div>
          </section>

          <div ref={tableRef} className="mt-8">
            <ReturnsTable rows={rows} />
          </div>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={closePalette} actions={actions} />
    </div>
  );
}

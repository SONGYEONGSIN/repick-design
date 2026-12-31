"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MobileDrawer, Sidebar } from "./components/Sidebar";
import { Topbar, type NewCompInput } from "./components/Topbar";
import { CompRail } from "./components/CompRail";
import { ScatterChart } from "./components/ScatterChart";
import { Inspector } from "./components/Inspector";
import { Card, FOCUS_RING } from "./components/ui";
import {
  activeWithinPeriod,
  computeFloorPrice,
  pickOutliers,
  GRADE_ORDER,
  INITIAL_COMPS,
  INITIAL_NOTIFICATIONS,
  WORKSPACES,
  type Comp,
  type ConditionGrade,
  type DeskNotification,
  type Period,
} from "./lib/data";

type MobilePane = "rail" | "chart" | "inspector";

const MOBILE_PANES: { key: MobilePane; label: string }[] = [
  { key: "rail", label: "Comps" },
  { key: "chart", label: "Chart" },
  { key: "inspector", label: "Detail" },
];

export default function Page() {
  // --- App shell / chrome state ---
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [workspaceIndex, setWorkspaceIndex] = useState(0);
  const [notifications, setNotifications] = useState<DeskNotification[]>(INITIAL_NOTIFICATIONS);
  const [mobilePane, setMobilePane] = useState<MobilePane>("chart");

  // --- The one real data model this page owns: the comp set itself. Excluding,
  // restoring or manually adding a comp all mutate this single array, so the
  // floor calculation, the chart and the rail's counts stay consistent everywhere
  // without any separate bookkeeping. ---
  const [comps, setComps] = useState<Comp[]>(INITIAL_COMPS);
  const [nextCustomSeq, setNextCustomSeq] = useState(1);

  // Selection fan-out, kept to exactly two tiers: the raw id goes only to the
  // scatter chart (for self-highlighting the pinned point); the fully-resolved
  // comp object goes only to the Inspector, the single "detail" consumer. The
  // rail receives neither — it stays independently sorted/filtered and never
  // highlights the pinned row.
  const [pinnedCompId, setPinnedCompId] = useState<string>(INITIAL_COMPS[0].id);

  // Chart-only view controls. Deliberately separate from the rail's own grade
  // filter chips (in CompRail) — the rail stays unaffected by chart view state.
  const [period, setPeriod] = useState<Period>("all");
  const [chartActiveGrades, setChartActiveGrades] = useState<Set<ConditionGrade>>(new Set(GRADE_ORDER));

  const mainHeadingRef = useRef<HTMLHeadingElement>(null);
  const mobileNavTriggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const closeMobileNav = useCallback(() => {
    setMobileNavOpen(false);
    mobileNavTriggerRef.current?.focus();
  }, []);

  const focusSearch = useCallback(() => {
    setMobilePane("rail");
    searchInputRef.current?.focus();
  }, []);

  // Global ⌘K focuses the rail's own search field — this desk has exactly one
  // place comps are searched, so a separate command-palette overlay would add
  // nothing a focused input doesn't already give.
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

  // Interaction: click-to-pin, from either the rail or the scatter chart.
  const pinComp = useCallback((id: string) => {
    setPinnedCompId(id);
    setMobilePane("inspector");
  }, []);

  const excludeComp = useCallback((id: string) => {
    setComps((cur) => cur.map((c) => (c.id === id ? { ...c, excluded: true } : c)));
  }, []);

  const restoreComp = useCallback((id: string) => {
    setComps((cur) => cur.map((c) => (c.id === id ? { ...c, excluded: false } : c)));
  }, []);

  const toggleChartGrade = useCallback((g: ConditionGrade) => {
    setChartActiveGrades((cur) => {
      const next = new Set(cur);
      if (next.has(g)) next.delete(g);
      else next.add(g);
      return next.size === 0 ? new Set(GRADE_ORDER) : next;
    });
  }, []);

  const addComp = useCallback(
    (input: NewCompInput) => {
      const seq = nextCustomSeq;
      const id = `cp-c${seq}`;
      const sku = `RP-21${String(seq).padStart(2, "0")}`;
      const newComp: Comp = {
        id,
        sku,
        title: input.title,
        grade: input.grade,
        price: input.price,
        daysOnMarket: input.daysOnMarket,
        channel: input.channel,
        sellerRatingPct: 88,
        excluded: false,
      };
      setComps((cur) => [newComp, ...cur]);
      setNextCustomSeq((n) => n + 1);
      setPinnedCompId(id);
      setMobilePane("inspector");
    },
    [nextCustomSeq]
  );

  const activeCount = useMemo(() => comps.filter((c) => !c.excluded).length, [comps]);
  const periodActive = useMemo(() => activeWithinPeriod(comps, period), [comps, period]);
  const chartComps = useMemo(() => periodActive.filter((c) => chartActiveGrades.has(c.grade)), [periodActive, chartActiveGrades]);
  const floorPrice = useMemo(() => computeFloorPrice(comps, period), [comps, period]);
  const outliers = useMemo(() => pickOutliers(chartComps), [chartComps]);
  const pinnedComp = useMemo(() => comps.find((c) => c.id === pinnedCompId) ?? null, [comps, pinnedCompId]);

  return (
    <div className="flex h-dvh bg-white text-zinc-900">
      <Sidebar workspace={WORKSPACES[workspaceIndex]} onCycleWorkspace={cycleWorkspace} activeId="comp-desk" />
      <MobileDrawer open={mobileNavOpen} onClose={closeMobileNav} workspace={WORKSPACES[workspaceIndex]} onCycleWorkspace={cycleWorkspace} activeId="comp-desk" />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onFocusSearch={focusSearch}
          notifications={notifications}
          onToggleRead={toggleNotificationRead}
          onAddComp={addComp}
          mobileNavTriggerRef={mobileNavTriggerRef}
        />

        <main className="flex min-h-0 flex-1 flex-col px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1
                ref={mainHeadingRef}
                tabIndex={-1}
                className={`font-[family-name:var(--font-display-mono)] text-2xl font-semibold text-zinc-900 ${FOCUS_RING}`}
              >
                Comp desk
              </h1>
              <p className="mt-1 text-sm font-normal tabular-nums text-zinc-500">
                {WORKSPACES[workspaceIndex]} · {activeCount} active comps
              </p>
            </div>
          </div>

          <div role="tablist" aria-label="Comp desk panels" className="mb-3 flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 xl:hidden">
            {MOBILE_PANES.map((p) => {
              const selected = mobilePane === p.key;
              return (
                <button
                  key={p.key}
                  type="button"
                  role="tab"
                  id={`tab-${p.key}`}
                  aria-selected={selected}
                  aria-controls={`panel-${p.key}`}
                  onClick={() => setMobilePane(p.key)}
                  className={`flex-1 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium ${FOCUS_RING} ${
                    selected ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="flex min-h-[520px] flex-1 flex-col gap-4 xl:flex-row">
            <div id="panel-rail" className={`min-h-0 min-w-0 w-full flex-1 xl:w-80 xl:flex-none xl:flex ${mobilePane === "rail" ? "flex" : "hidden"}`}>
              <Card className="flex h-full min-h-0 w-full flex-col overflow-hidden">
                <CompRail comps={comps} onPin={pinComp} onRestore={restoreComp} searchInputRef={searchInputRef} />
              </Card>
            </div>

            <div id="panel-chart" className={`min-h-0 w-full min-w-0 flex-1 xl:flex ${mobilePane === "chart" ? "flex" : "hidden"}`}>
              <Card className="flex h-full min-h-0 w-full flex-col overflow-hidden">
                <ScatterChart
                  comps={chartComps}
                  totalCount={periodActive.length}
                  floorPrice={floorPrice}
                  outliers={outliers}
                  pinnedId={pinnedCompId}
                  onPin={pinComp}
                  period={period}
                  onPeriodChange={setPeriod}
                  activeGrades={chartActiveGrades}
                  onToggleGrade={toggleChartGrade}
                />
              </Card>
            </div>

            <div id="panel-inspector" className={`min-h-0 min-w-0 w-full flex-1 xl:w-80 xl:flex-none xl:flex ${mobilePane === "inspector" ? "flex" : "hidden"}`}>
              <Card className="flex h-full min-h-0 w-full flex-col overflow-hidden">
                <Inspector comp={pinnedComp} floorPrice={floorPrice} onExclude={excludeComp} onRestore={restoreComp} />
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

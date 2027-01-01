"use client";

import { AlertOctagon, CheckCircle2, Clock, Layers } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ApplicationRail, type RailFilter } from "./components/ApplicationRail";
import { CommandPalette } from "./components/CommandPalette";
import { DetailPanel } from "./components/DetailPanel";
import { RiskDistributionChart } from "./components/RiskDistributionChart";
import { MobileDrawer, Sidebar } from "./components/Sidebar";
import { Topbar, type NewApplicationInput } from "./components/Topbar";
import { Card, FOCUS_RING } from "./components/ui";
import { APPLICATIONS, INITIAL_NOTIFICATIONS, WORKSPACES, applyDecision, computeKpis, createApplication, type Application, type DecisionAction, type DeskNotification } from "./lib/data";

type MobilePane = "rail" | "detail";

export default function Page() {
  // --- App shell / chrome state ---
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [workspaceIndex, setWorkspaceIndex] = useState(0);
  const [notifications, setNotifications] = useState<DeskNotification[]>(INITIAL_NOTIFICATIONS);
  const [mobilePane, setMobilePane] = useState<MobilePane>("rail");
  const [paletteOpen, setPaletteOpen] = useState(false);

  // --- The one shared data model: the queue itself. Approve/Reject/Request
  // info and the "New application" form all mutate this single array, so
  // the KPI strip and the distribution chart (both rollups over the full
  // array) stay correct everywhere without separate bookkeeping. Neither of
  // them is ever recomputed by a selection change — only by an actual
  // mutation to this array. ---
  const [applications, setApplications] = useState<Application[]>(APPLICATIONS);

  // Selection: a single id, threaded only into the detail panel below. The
  // KPI strip and the chart never receive it.
  const [selectedId, setSelectedId] = useState<string>(APPLICATIONS[0].id);

  // The rail's status filter is lifted here (controlled) only so the command
  // palette can set it; the rail's own search text stays local to the rail.
  const [railFilter, setRailFilter] = useState<RailFilter>("all");

  const mainHeadingRef = useRef<HTMLHeadingElement>(null);
  const mobileNavTriggerRef = useRef<HTMLButtonElement>(null);

  const closeMobileNav = useCallback(() => {
    setMobileNavOpen(false);
    mobileNavTriggerRef.current?.focus();
  }, []);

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

  const cycleWorkspace = useCallback(() => {
    setWorkspaceIndex((i) => (i + 1) % WORKSPACES.length);
  }, []);

  const toggleNotificationRead = useCallback((id: string) => {
    setNotifications((cur) => cur.map((n) => (n.id === id ? { ...n, read: !n.read } : n)));
  }, []);

  const selectApplication = useCallback((id: string) => {
    setSelectedId(id);
    setMobilePane("detail");
  }, []);

  const decide = useCallback((id: string, action: DecisionAction) => {
    setApplications((cur) => cur.map((a) => (a.id === id ? applyDecision(a, action) : a)));
  }, []);

  const addApplication = useCallback((input: NewApplicationInput) => {
    const app = createApplication(input);
    setApplications((cur) => [app, ...cur]);
    setSelectedId(app.id);
    setMobilePane("detail");
  }, []);

  const kpis = useMemo(() => computeKpis(applications), [applications]);
  const selectedApplication = useMemo(() => applications.find((a) => a.id === selectedId) ?? applications[0], [applications, selectedId]);

  return (
    <div className="flex h-dvh bg-white text-zinc-900">
      <Sidebar workspace={WORKSPACES[workspaceIndex]} onCycleWorkspace={cycleWorkspace} activeId="queue" />
      <MobileDrawer open={mobileNavOpen} onClose={closeMobileNav} workspace={WORKSPACES[workspaceIndex]} onCycleWorkspace={cycleWorkspace} activeId="queue" />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenPalette={() => setPaletteOpen(true)}
          notifications={notifications}
          onToggleRead={toggleNotificationRead}
          onAddApplication={addApplication}
          mobileNavTriggerRef={mobileNavTriggerRef}
        />

        <main className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 ref={mainHeadingRef} tabIndex={-1} className={`font-[family-name:var(--font-display-grotesk)] text-2xl font-semibold text-zinc-900 ${FOCUS_RING}`}>
                Verification queue
              </h1>
              <p className="mt-1 text-sm font-normal tabular-nums text-zinc-500">{WORKSPACES[workspaceIndex]} · {kpis.total} applications in queue</p>
            </div>
          </div>

          {/* KPI strip: a pure rollup over `applications` (see computeKpis).
              It never receives `selectedId` — browsing the rail never
              changes these four numbers, only an Approve/Reject/Request-info
              action (a real mutation to the underlying data) can. */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <Card className="min-w-0 p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-500">
                <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Total in queue
              </p>
              <p className="mt-1.5 text-2xl font-semibold tabular-nums text-zinc-900">{kpis.total}</p>
            </Card>
            <Card className="min-w-0 p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-500">
                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Awaiting decision
              </p>
              <p className="mt-1.5 text-2xl font-semibold tabular-nums text-zinc-900">{kpis.awaitingDecision}</p>
            </Card>
            <Card className="min-w-0 p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-500">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Approval rate
              </p>
              <p className="mt-1.5 text-2xl font-semibold tabular-nums text-zinc-900">{kpis.approvalRatePct}%</p>
            </Card>
            <Card className="min-w-0 p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-500">
                <AlertOctagon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                SLA breaches
              </p>
              <p className="mt-1.5 text-2xl font-semibold tabular-nums text-zinc-900">{kpis.slaBreaches}</p>
            </Card>
          </div>

          <Card className="mt-4 min-w-0">
            <RiskDistributionChart applications={applications} />
          </Card>

          <div role="tablist" aria-label="Queue panels" className="mt-4 mb-3 flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 xl:hidden">
            {([
              { key: "rail", label: "Queue" },
              { key: "detail", label: "Detail" },
            ] as const).map((p) => {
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
                  className={`flex-1 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium ${FOCUS_RING} ${selected ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600 hover:text-zinc-900"}`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-4 xl:mt-4 xl:grid-cols-12">
            <div id="panel-rail" className={`min-w-0 xl:col-span-4 xl:block ${mobilePane === "rail" ? "block" : "hidden"}`}>
              <Card className="flex h-[560px] min-h-0 flex-col overflow-hidden xl:h-[680px]">
                <ApplicationRail applications={applications} selectedId={selectedApplication.id} onSelect={selectApplication} filter={railFilter} onFilterChange={setRailFilter} />
              </Card>
            </div>

            <div id="panel-detail" className={`min-w-0 xl:col-span-8 xl:block ${mobilePane === "detail" ? "block" : "hidden"}`}>
              <Card className="flex h-[560px] min-h-0 flex-col overflow-hidden xl:h-[680px]">
                <DetailPanel application={selectedApplication} onDecide={decide} />
              </Card>
            </div>
          </div>
        </main>
      </div>

      {paletteOpen && (
        <CommandPalette
          onClose={() => setPaletteOpen(false)}
          onSelectApplication={selectApplication}
          onSetStatusFilter={(f) => setRailFilter(f)}
        />
      )}
    </div>
  );
}

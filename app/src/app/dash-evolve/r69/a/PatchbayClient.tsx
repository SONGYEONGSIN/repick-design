"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ListChecks, TriangleAlert, Workflow as WorkflowIcon } from "lucide-react";
import AppShell from "./AppShell";
import CommandPalette from "./CommandPalette";
import { WorkflowTable } from "./WorkflowTable";
import { SeverityAnalytics } from "./SeverityAnalytics";
import { RunFeed } from "./RunFeed";
import { RunDetailPanel } from "./RunDetailPanel";
import { Card } from "./ui";
import { INT_FORMAT, PCT_FORMAT, activeWorkflowCount, openIncidentCount, overallSuccessRatePct, totalRunsToday } from "./data";

type NavKey = "overview" | "workflows" | "incidents" | "integrations" | "settings";

const DEFAULT_PINNED_RUN_ID = "run-002";

export default function PatchbayClient() {
  const [activeNav, setActiveNav] = useState<NavKey>("overview");
  const [workflowFilterId, setWorkflowFilterId] = useState<string | null>(null);
  const [pinnedRunId, setPinnedRunId] = useState(DEFAULT_PINNED_RUN_ID);
  const [peekRunId, setPeekRunId] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function handlePeek(id: string) {
    setPeekRunId(id);
  }
  function handlePeekClear(id: string) {
    setPeekRunId((cur) => (cur === id ? null : cur));
  }

  const totalRuns = totalRunsToday();
  const successRate = overallSuccessRatePct();
  const activeCount = activeWorkflowCount();
  const incidentCount = openIncidentCount();

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-md focus:bg-blue-600 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-zinc-900"
      >
        Skip to main content
      </a>

      <AppShell activeNav={activeNav} onNavChange={setActiveNav} onOpenSearch={() => setPaletteOpen(true)}>
        <div id="main-content" className="flex min-w-0 flex-col gap-5 p-4 sm:p-6 lg:p-8 xl:p-10">
          <div className="min-w-0">
            <h1 style={{ fontFamily: "var(--font-display-wide)" }} className="text-xl font-semibold text-zinc-900">
              Run console
            </h1>
            <p className="mt-1 text-sm font-normal text-zinc-500">
              Live automation runs across the Northwind Labs workspace, with workflow health and incident severity alongside.
            </p>
          </div>

          <div className="grid min-w-0 grid-cols-2 gap-3 xl:grid-cols-4">
            <KpiTile icon={ListChecks} label="Runs today" value={INT_FORMAT.format(totalRuns)} />
            <KpiTile icon={CheckCircle2} label="Success rate" value={`${PCT_FORMAT.format(successRate)}%`} tone="text-emerald-600" />
            <KpiTile icon={WorkflowIcon} label="Active workflows" value={INT_FORMAT.format(activeCount)} />
            <KpiTile icon={TriangleAlert} label="Open incidents" value={INT_FORMAT.format(incidentCount)} tone={incidentCount > 0 ? "text-amber-600" : "text-emerald-600"} />
          </div>

          <div className="grid min-w-0 grid-cols-12 gap-5">
            <Card as="section" aria-labelledby="workflow-analytics-heading" className="order-2 col-span-12 min-w-0 lg:col-span-7 2xl:order-none 2xl:col-span-4">
              <h2 id="workflow-analytics-heading" className="sr-only">Workflow analytics</h2>
              <div className="flex min-w-0 flex-col gap-5">
                <div>
                  <h3 className="mb-3 text-sm font-medium text-zinc-900">Workflows</h3>
                  <WorkflowTable activeFilterId={workflowFilterId} onFilterChange={setWorkflowFilterId} />
                </div>
                <div className="border-t border-zinc-100 pt-4">
                  <SeverityAnalytics />
                </div>
              </div>
            </Card>

            <Card as="section" aria-labelledby="run-feed-heading" className="order-1 col-span-12 min-w-0 lg:col-span-12 2xl:order-none 2xl:col-span-5">
              <RunFeed
                workflowFilterId={workflowFilterId}
                onClearWorkflowFilter={() => setWorkflowFilterId(null)}
                onPin={setPinnedRunId}
                onPeek={handlePeek}
                onPeekClear={handlePeekClear}
                pinnedRunId={pinnedRunId}
              />
            </Card>

            <Card as="section" aria-label="Run detail and quick peek" className="order-3 col-span-12 min-w-0 lg:col-span-5 2xl:order-none 2xl:col-span-3">
              <RunDetailPanel pinnedRunId={pinnedRunId} peekId={peekRunId} />
            </Card>
          </div>
        </div>
      </AppShell>

      {paletteOpen && (
        <CommandPalette
          currentFilterId={workflowFilterId}
          onClose={() => setPaletteOpen(false)}
          onSelectWorkflow={setWorkflowFilterId}
        />
      )}
    </>
  );
}

function KpiTile({
  icon: Icon,
  label,
  value,
  tone = "text-zinc-900",
}: {
  icon: typeof ListChecks;
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-zinc-200 bg-white p-3.5 shadow-sm sm:p-4">
      <dl className="min-w-0">
        <dt className="flex min-w-0 items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-500">
          <Icon aria-hidden="true" className="size-3.5 shrink-0" />
          <span className="min-w-0 truncate">{label}</span>
        </dt>
        <dd
          style={{ fontFamily: "var(--font-display-wide)" }}
          className={`mt-1 truncate text-2xl font-semibold tabular-nums ${tone}`}
        >
          {value}
        </dd>
      </dl>
    </div>
  );
}

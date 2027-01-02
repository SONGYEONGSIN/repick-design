"use client";

import { useEffect, useState } from "react";
import { RUNS, WORKFLOWS } from "../data";
import { AppShell } from "./AppShell";
import { SeverityPanel } from "./SeverityPanel";
import { WorkflowTable } from "./WorkflowTable";
import { RunFeed } from "./RunFeed";
import { QuickPeek } from "./QuickPeek";
import { RunDetailInspector } from "./RunDetailInspector";
import { CommandPalette } from "./CommandPalette";

export function Workspace() {
  // Three independent state axes, deliberately kept separate rather than collapsed into one
  // shared "selectedId": a workflow FILTER (owned by the Workflow table), a pinned run (owned by
  // a click in the feed, read only by the Run Detail inspector) and an ephemeral hovered run
  // (owned by hover/focus in the feed, read only by Quick Peek). None of them write each other.
  const [activeWorkflowId, setActiveWorkflowId] = useState<string | null>(null);
  const [pinnedRunId, setPinnedRunId] = useState<string | null>(null);
  const [hoveredRunId, setHoveredRunId] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const activeWorkflow = WORKFLOWS.find((w) => w.id === activeWorkflowId) ?? null;
  const feedRuns = activeWorkflowId
    ? RUNS.filter((r) => r.workflowId === activeWorkflowId)
    : RUNS;

  // Pinned/hovered runs are looked up from the FULL run list, not `feedRuns` — so switching the
  // workflow filter never silently clears the pinned detail or the quick-peek preview tied to a
  // run that happens to belong to a different workflow. The two concerns stay decoupled.
  const pinnedRun = RUNS.find((r) => r.id === pinnedRunId) ?? null;
  const hoveredRun = RUNS.find((r) => r.id === hoveredRunId) ?? null;

  return (
    <AppShell onOpenPalette={() => setPaletteOpen(true)}>
      <div className="mx-auto w-full">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1
              className="text-2xl font-semibold text-zinc-900"
              style={{ fontFamily: "var(--font-display-wide)" }}
            >
              Live run feed
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Every automation run across your workspace, in the order it happened.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 xl:gap-5">
          <div className="order-2 min-w-0 space-y-4 xl:order-1 xl:col-span-3">
            <SeverityPanel />
            <WorkflowTable
              activeWorkflowId={activeWorkflowId}
              onSelectWorkflow={setActiveWorkflowId}
            />
          </div>

          <div className="order-1 min-w-0 xl:order-2 xl:col-span-6">
            <div className="xl:h-[780px]">
              <RunFeed
                runs={feedRuns}
                activeWorkflowName={activeWorkflow?.name ?? null}
                pinnedRunId={pinnedRunId}
                onPin={setPinnedRunId}
                onHover={setHoveredRunId}
              />
            </div>
          </div>

          <div className="order-3 flex min-w-0 flex-col gap-4 xl:col-span-3 xl:h-[780px]">
            <QuickPeek run={hoveredRun} />
            <RunDetailInspector run={pinnedRun} />
          </div>
        </div>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectWorkflow={setActiveWorkflowId}
      />
    </AppShell>
  );
}

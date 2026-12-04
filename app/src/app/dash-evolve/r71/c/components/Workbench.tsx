"use client";

import { useCallback, useEffect, useState } from "react";
import { PanelRightClose, PanelRightOpen, X } from "lucide-react";
import {
  ACTIVE_REVIEWS,
  WORKSPACES,
  activeCountByStatus,
  avgDaysOpen,
  breachCount,
  type Period,
  type Section,
  type Tier,
} from "../lib/data";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import QueueRail from "./QueueRail";
import BoxPlotChart from "./BoxPlotChart";
import CompletedReviewsTable from "./CompletedReviewsTable";
import InspectorDrawer from "./InspectorDrawer";
import CommandPalette from "./CommandPalette";
import NewReviewModal from "./NewReviewModal";

const SECTION_COPY: Record<Exclude<Section, "queue">, { title: string; body: string }> = {
  vendors: {
    title: "Vendor directory",
    body: "A searchable roster of every vendor Northwind Financial has reviewed — contacts, contracts and review history in one place.",
  },
  reports: {
    title: "Reports",
    body: "Scheduled SLA and outcome reports for stakeholders outside the review team. Export to PDF or share a live link.",
  },
  settings: {
    title: "Settings",
    body: "SLA targets, escalation rules, reviewer assignment and workspace members.",
  },
};

export default function Workbench() {
  const [activeSection, setActiveSection] = useState<Section>("queue");
  const [workspace, setWorkspace] = useState<string>(WORKSPACES[0]);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [newReviewOpen, setNewReviewOpen] = useState(false);
  const [successBanner, setSuccessBanner] = useState<{ vendor: string; tier: Tier } | null>(null);

  const [focusedReviewId, setFocusedReviewId] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [period, setPeriod] = useState<Period>("quarter");
  const [mobileView, setMobileView] = useState<"queue" | "canvas">("queue");

  const selectReview = useCallback((id: number) => {
    setFocusedReviewId(id);
    setDrawerOpen(true);
    setActiveSection("queue");
    setMobileView("canvas");
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const statusCounts = activeCountByStatus();
  const breaches = breachCount();
  const breachPct = Math.round((breaches / ACTIVE_REVIEWS.length) * 100);
  const avgOpen = avgDaysOpen();

  return (
    <div className="flex h-screen min-h-0 flex-col bg-zinc-950 text-zinc-300">
      <Sidebar
        variant="mobile"
        activeSection={activeSection}
        onNavigate={setActiveSection}
        workspace={workspace}
        setWorkspace={setWorkspace}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-h-0 flex-1">
        <Sidebar
          variant="desktop"
          activeSection={activeSection}
          onNavigate={setActiveSection}
          workspace={workspace}
          setWorkspace={setWorkspace}
        />

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <Topbar
            onOpenMobileNav={() => setMobileNavOpen(true)}
            onOpenCommandPalette={() => setCommandPaletteOpen(true)}
            onOpenNewReview={() => setNewReviewOpen(true)}
            workspace={workspace}
            setWorkspace={setWorkspace}
          />

          {activeSection !== "queue" ? (
            <main className="min-h-0 flex-1 overflow-y-auto p-6">
              <h1 className="text-[20px] font-semibold text-zinc-50">{SECTION_COPY[activeSection].title}</h1>
              <p className="mt-2 max-w-md text-[13px] leading-relaxed text-zinc-400">{SECTION_COPY[activeSection].body}</p>
              <p className="mt-4 text-[12.5px] text-zinc-400">This preview focuses on the review workbench below.</p>
              <button
                type="button"
                onClick={() => setActiveSection("queue")}
                className="mt-4 rounded-lg bg-zinc-900 px-3.5 py-2 text-[12.5px] font-medium text-zinc-200 ring-1 ring-inset ring-zinc-800 transition-colors motion-reduce:transition-none hover:bg-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2"
              >
                Back to review queue
              </button>
            </main>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
              {/* mobile view switch — the three-way layout collapses to one panel at a time below lg,
                  with the inspector drawer becoming a full-screen overlay reachable from either.
                  The parent row above is flex-col below lg (this bar stacks above whichever panel
                  is visible) and flex-row at lg+ (rail/canvas/drawer sit side by side) — without
                  that direction switch, a 100%-width panel placed next to this bar in a row would
                  overflow the viewport on mobile. */}
              <div className="flex shrink-0 gap-1 border-b border-zinc-800 p-2 lg:hidden" role="group" aria-label="Switch panel">
                {(["queue", "canvas"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setMobileView(v)}
                    aria-pressed={mobileView === v}
                    className={[
                      "flex-1 rounded-lg px-3 py-2 text-[12.5px] font-medium transition-colors motion-reduce:transition-none",
                      "focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2",
                      mobileView === v ? "bg-rose-500/15 text-rose-300" : "text-zinc-400 hover:bg-zinc-900",
                    ].join(" ")}
                  >
                    {v === "queue" ? "Queue" : "Distribution"}
                  </button>
                ))}
              </div>

              <div className={`${mobileView === "queue" ? "flex" : "hidden"} min-h-0 min-w-0 w-full flex-1 border-r border-zinc-800 lg:flex lg:w-[300px] lg:flex-none`}>
                <QueueRail focusedId={focusedReviewId} onSelect={selectReview} />
              </div>

              <main className={`${mobileView === "canvas" ? "block" : "hidden"} min-h-0 min-w-0 flex-1 overflow-y-auto lg:block`}>
                {/* @container: the KPI grid below responds to this pane's own rendered width, not
                    the viewport — so it re-flows correctly when the inspector drawer opens or
                    closes and narrows or widens this canvas, which a viewport breakpoint cannot see. */}
                <div className="@container p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h1 className="text-[18px] font-semibold text-zinc-50">Vendor security reviews</h1>
                      <p className="mt-1 text-[12.5px] text-zinc-400">Northwind Financial · third-party risk</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDrawerOpen((v) => !v)}
                      aria-expanded={drawerOpen}
                      className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-[12px] font-medium text-zinc-400 ring-1 ring-inset ring-zinc-800 transition-colors motion-reduce:transition-none hover:bg-zinc-900 hover:text-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2 lg:inline-flex"
                    >
                      {drawerOpen ? (
                        <PanelRightClose className="size-4" aria-hidden="true" />
                      ) : (
                        <PanelRightOpen className="size-4" aria-hidden="true" />
                      )}
                      {drawerOpen ? "Hide inspector" : "Show inspector"}
                    </button>
                  </div>

                  {successBanner && (
                    <div className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3">
                      <p className="text-[12.5px] text-emerald-300">
                        Review request submitted for <span className="font-medium">{successBanner.vendor}</span> ({successBanner.tier} tier).
                      </p>
                      <button
                        type="button"
                        onClick={() => setSuccessBanner(null)}
                        aria-label="Dismiss"
                        className="flex size-6 shrink-0 items-center justify-center rounded-md text-emerald-400 hover:bg-emerald-500/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2"
                      >
                        <X className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  <div className="mt-5 grid grid-cols-2 gap-3 @min-[640px]:grid-cols-4">
                    <KpiTile label="Active reviews" value={ACTIVE_REVIEWS.length.toString()} />
                    <KpiTile label="Escalated" value={statusCounts.Escalated.toString()} tone="rose" />
                    <KpiTile label="SLA breaches" value={`${breaches}`} sub={`${breachPct}% of queue`} tone={breachPct > 25 ? "rose" : "default"} />
                    <KpiTile label="Avg. days open" value={avgOpen.toFixed(1)} />
                  </div>

                  <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-[13px] font-semibold text-zinc-100">Response time distribution</h2>
                      <div className="flex gap-1 rounded-lg bg-zinc-900 p-1 ring-1 ring-inset ring-zinc-800" role="group" aria-label="Reporting period">
                        {(["quarter", "ttm"] as Period[]).map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setPeriod(p)}
                            aria-pressed={period === p}
                            className={[
                              "whitespace-nowrap rounded-md px-2.5 py-1.5 text-[11.5px] font-medium transition-colors motion-reduce:transition-none",
                              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2",
                              period === p ? "bg-rose-500/20 text-rose-300" : "text-zinc-400 hover:text-zinc-200",
                            ].join(" ")}
                          >
                            {p === "quarter" ? "Quarter" : "Trailing 12mo"}
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="mt-1 text-[11.5px] text-zinc-400">
                      Completed vendor security reviews, grouped by risk tier. Min / Q1 / median / Q3 / max shown per tier.
                    </p>
                    <div className="mt-4">
                      <BoxPlotChart period={period} />
                    </div>
                  </div>

                  <div className="mt-6">
                    <h2 className="mb-0.5 text-[13px] font-semibold text-zinc-100">Completed reviews</h2>
                    <p className="mb-3 text-[11.5px] text-zinc-400">The records behind the distribution above.</p>
                    <CompletedReviewsTable period={period} />
                  </div>
                </div>
              </main>

              <InspectorDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} focusedId={focusedReviewId} />
            </div>
          )}
        </div>
      </div>

      <CommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onSelectReview={selectReview}
        onNavigate={setActiveSection}
      />

      <NewReviewModal
        open={newReviewOpen}
        onClose={() => setNewReviewOpen(false)}
        onSubmitted={(vendor, tier) => {
          setNewReviewOpen(false);
          setSuccessBanner({ vendor, tier });
        }}
      />
    </div>
  );
}

function KpiTile({
  label,
  value,
  sub,
  tone = "default",
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: "default" | "rose";
}) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5">
      <p className="text-[11px] font-medium text-zinc-400">{label}</p>
      <p
        className={`mt-1 text-[22px] font-semibold tabular-nums ${tone === "rose" ? "text-rose-400" : "text-zinc-50"}`}
        style={{ fontFamily: "var(--font-display-mono)" }}
      >
        {value}
      </p>
      {sub && <p className="mt-0.5 text-[10.5px] text-zinc-400">{sub}</p>}
    </div>
  );
}

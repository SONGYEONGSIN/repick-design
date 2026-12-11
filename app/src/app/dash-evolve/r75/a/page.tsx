'use client';

/**
 * Delta — an A/B experiment readout console.
 *
 * Macro skeleton: a slim shared control strip (what we're comparing) above two equal-weight
 * analytical panes — Control vs. Treatment — each with its own chart, its own permanent KPI strip
 * and its own device-breakdown table. The comparison between the two sides is the page's entire
 * visual metaphor; there is no dominant center visualization and no shared data rail.
 *
 * Interactions implemented (4+):
 *  1. Chart hover/focus crosshair — keyboard-accessible, per pane (ComparisonPane -> MiniChart).
 *  2. Real table sort + filter — ExperimentLogTable (click a header to sort, aria-sort reflects
 *     state; segmented control filters by status).
 *  3. Period/view toggle — per-pane "Conv. rate / Revenue per visitor" metric segmented control,
 *     plus the shared comparison-target selector that picks which experiment both panes display.
 *  4. Selection -> multi-widget sync with a deliberately SPLIT blast radius: picking a log-table
 *     row sets `spotlightId`, which updates ONLY the SpotlightCard — never the panes. Hovering a
 *     chart point sets that pane's own `hoveredControl`/`hoveredTreatment`, which drives only that
 *     chart's ephemeral, non-persistent status line — never the Spotlight card, never the other
 *     pane. These are two independently-scoped reactions on two different dominant widgets, not
 *     one selection cascading uniformly through everything.
 *  5. (Bonus) Cmd/Ctrl+K command palette to jump straight to an experiment.
 */

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, FlaskConical, Scale, X } from "lucide-react";
import CommandPalette from "./components/CommandPalette";
import ComparisonPane, { type Metric } from "./components/ComparisonPane";
import ExperimentLogTable from "./components/ExperimentLogTable";
import Sidebar, { type NavId } from "./components/Sidebar";
import SpotlightCard from "./components/SpotlightCard";
import Topbar from "./components/Topbar";
import { EXPERIMENTS, compactFormatter, computeDelta, currencyFormatter, getExperiment, signed } from "./lib/data";

export default function DeltaExperimentConsole() {
  // Shared comparison target — the only state that writes into both panes. Each pane re-derives
  // its own series/stats/table from the experiment this points to; neither pane reads the other.
  const [selectedExperimentId, setSelectedExperimentId] = useState(EXPERIMENTS[0].meta.id);

  // Per-pane view toggle — fully independent. Switching Control's chart metric never touches
  // Treatment's `metricTreatment`, and vice versa.
  const [metricControl, setMetricControl] = useState<Metric>("rate");
  const [metricTreatment, setMetricTreatment] = useState<Metric>("rate");

  // Per-pane chart hover/focus index — fully independent. Hovering a point in one chart never
  // sets the other pane's hovered index, and never touches the Spotlight card below.
  const [hoveredControl, setHoveredControl] = useState<number | null>(null);
  const [hoveredTreatment, setHoveredTreatment] = useState<number | null>(null);

  // Independently-scoped selection: set only by clicking a row in the experiment log table. Its
  // entire effect is the Spotlight card — it never touches the two panes above.
  const [spotlightId, setSpotlightId] = useState(EXPERIMENTS[0].meta.id);

  // Shared "highlight the delta" toggle — recomputes a derived diff view from the two panes' own totals.
  const [showDelta, setShowDelta] = useState(false);

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<NavId>("experiments");
  const [signedOut, setSignedOut] = useState(false);
  const [composerNoteOpen, setComposerNoteOpen] = useState(false);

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

  const experiment = useMemo(() => getExperiment(selectedExperimentId), [selectedExperimentId]);
  const delta = useMemo(() => computeDelta(experiment), [experiment]);
  const spotlightExperiment = useMemo(() => getExperiment(spotlightId), [spotlightId]);

  if (signedOut) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-white px-4">
        <div className="w-full max-w-sm rounded-xl border border-zinc-200 p-6 text-center shadow-sm">
          <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <FlaskConical className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="mt-3 text-base font-bold text-zinc-900">You&rsquo;ve been signed out</h1>
          <p className="mt-1 text-sm font-normal text-zinc-600">Your Delta session ended. Sign back in to resume.</p>
          <button
            type="button"
            onClick={() => setSignedOut(false)}
            className="mt-4 w-full rounded-lg bg-indigo-600 px-3 py-2 text-sm font-bold text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Back to dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-white">
      <Sidebar activeNav={activeNav} onNavChange={setActiveNav} mobileOpen={mobileNavOpen} onCloseMobile={() => setMobileNavOpen(false)} onLogout={() => setSignedOut(true)} />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Topbar
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenPalette={() => setPaletteOpen(true)}
          onNewExperiment={() => setComposerNoteOpen((v) => !v)}
          onLogout={() => setSignedOut(true)}
          onNavChange={setActiveNav}
        />

        <main className="w-full min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 2xl:max-w-[1800px]">
          {composerNoteOpen && (
            <div className="mb-4 flex items-start gap-3 rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2.5">
              <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-indigo-700" aria-hidden="true" />
              <p className="flex-1 text-sm font-normal text-indigo-900">
                New experiments are drafted from the CLI (<code className="font-mono text-xs">delta init</code>) and appear here once they start running.
              </p>
              <button
                type="button"
                onClick={() => setComposerNoteOpen(false)}
                aria-label="Dismiss"
                className="shrink-0 rounded-md p-1 text-indigo-700 hover:bg-indigo-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Shared control strip: the comparison-target selector. This is the only control that
              writes into both panes below; each pane still recomputes its own full view from it. */}
          <div className="mb-4 flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3 sm:flex-row sm:items-center sm:justify-between">
            <div role="radiogroup" aria-label="Comparison target" className="flex flex-wrap items-center gap-1.5">
              {EXPERIMENTS.map((exp) => {
                const active = exp.meta.id === selectedExperimentId;
                return (
                  <button
                    key={exp.meta.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSelectedExperimentId(exp.meta.id)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-bold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 ${
                      active ? "border-indigo-600 bg-indigo-600 text-white" : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
                    }`}
                  >
                    {exp.meta.name}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowDelta((v) => !v)}
              aria-pressed={showDelta}
              className={`flex items-center gap-1.5 self-start rounded-full border px-3 py-1.5 text-xs font-bold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 sm:self-auto ${
                showDelta ? "border-indigo-600 bg-white text-indigo-700" : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
              }`}
            >
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              {showDelta ? "Hide delta" : "Highlight delta"}
            </button>
          </div>

          {/* 12-col grid, 8/4 split: experiment context + delta summary on the left, the
              independently-scoped Spotlight card on the right. */}
          <div className="mb-4 grid grid-cols-12 gap-4">
            <div className="col-span-12 min-w-0 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5 lg:col-span-8">
              <h2 className="text-sm font-bold text-zinc-900">About this experiment</h2>
              <p className="mt-1 text-sm font-normal text-zinc-600">{experiment.meta.hypothesis}</p>
              <p className="mt-1 text-xs font-normal text-zinc-500">
                {experiment.meta.owner} · Day {experiment.meta.runningDays} of {experiment.control.series.length}
              </p>

              {showDelta && (
                <div className="mt-3 flex flex-col gap-3 border-t border-zinc-100 pt-3 sm:flex-row sm:items-center sm:gap-6">
                  <div className="flex items-center gap-2 whitespace-nowrap text-xs font-bold text-zinc-700">
                    <span className="inline-flex h-2 w-2 rounded-full bg-zinc-400" aria-hidden="true" />
                    Control
                    <ArrowRight className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                    <span className="inline-flex h-2 w-2 rounded-full bg-indigo-600" aria-hidden="true" />
                    Treatment
                  </div>
                  <dl className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4">
                    <div>
                      <dt className="text-xs font-medium text-zinc-500">Conv. rate</dt>
                      <dd className={`text-sm font-bold tabular-nums ${delta.ratePct >= 0 ? "text-emerald-700" : "text-rose-700"}`}>{signed(delta.ratePct, 1)}%</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-zinc-500">Visitors</dt>
                      <dd className="text-sm font-bold tabular-nums text-zinc-900">
                        {delta.visitors >= 0 ? "+" : ""}
                        {compactFormatter.format(delta.visitors)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-zinc-500">Conversions</dt>
                      <dd className="text-sm font-bold tabular-nums text-zinc-900">
                        {delta.conversions >= 0 ? "+" : ""}
                        {compactFormatter.format(delta.conversions)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-zinc-500">Revenue / visitor</dt>
                      <dd className={`text-sm font-bold tabular-nums ${delta.revenue >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                        {delta.revenue >= 0 ? "+" : "-"}
                        {currencyFormatter.format(Math.abs(delta.revenue))}
                      </dd>
                    </div>
                  </dl>
                </div>
              )}
            </div>

            <div className="col-span-12 min-w-0 lg:col-span-4">
              <SpotlightCard experiment={spotlightExperiment} />
            </div>
          </div>

          {/* The two equal-weight panes — the page's dominant visual. At 390px these stack to a
              single column (grid-cols-1). */}
          <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <ComparisonPane
              side="control"
              variant={experiment.control}
              metric={metricControl}
              onMetricChange={setMetricControl}
              hoveredIndex={hoveredControl}
              onHoverIndex={setHoveredControl}
              showDelta={showDelta}
              delta={null}
            />
            <ComparisonPane
              side="treatment"
              variant={experiment.treatment}
              metric={metricTreatment}
              onMetricChange={setMetricTreatment}
              hoveredIndex={hoveredTreatment}
              onHoverIndex={setHoveredTreatment}
              showDelta={showDelta}
              delta={delta}
            />
          </div>

          <ExperimentLogTable experiments={EXPERIMENTS} spotlightId={spotlightId} onSelectSpotlight={setSpotlightId} />
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} experiments={EXPERIMENTS} activeId={selectedExperimentId} onSelect={setSelectedExperimentId} />
    </div>
  );
}

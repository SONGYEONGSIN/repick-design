"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Eye, Layers, X } from "lucide-react";
import { FEATURES, summarize } from "./data";
import { Sidebar, SidebarContent } from "./Sidebar";
import { Topbar } from "./Topbar";
import { BoxPlotGrid } from "./BoxPlotGrid";
import { DetailPanel } from "./DetailPanel";
import { FeatureTable } from "./FeatureTable";
import { CommandPalette } from "./CommandPalette";
import { Card, FOCUS_RING } from "./ui";

export function DriftConsole() {
  const [pinnedId, setPinnedId] = useState<string | null>("credit-utilization");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      } else if (e.key === "Escape" && mobileNavOpen) {
        setMobileNavOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileNavOpen]);

  const summary = useMemo(() => summarize(FEATURES), []);
  const pinnedFeature = FEATURES.find((f) => f.id === pinnedId);

  function togglePin(id: string) {
    setPinnedId((prev) => (prev === id ? null : id));
  }

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-950 text-zinc-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-cyan-400 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-zinc-950"
      >
        Skip to content
      </a>

      <Sidebar />

      {mobileNavOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close navigation menu"
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 bg-zinc-950/70"
          />
          <div className="relative z-10 flex h-full w-72 max-w-[85vw] border-r border-zinc-800 bg-zinc-950">
            <SidebarContent onNavigate={() => setMobileNavOpen(false)} />
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation menu"
              className={`absolute right-2 top-2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-100 ${FOCUS_RING}`}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenPalette={() => setPaletteOpen(true)} onOpenMobileNav={() => setMobileNavOpen(true)} />

        <main id="main-content" className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto min-w-0 max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
            <div className="min-w-0">
              <h1
                className="text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl"
                style={{ fontFamily: "var(--font-display-mono)" }}
              >
                Feature drift
              </h1>
              <p className="mt-1 text-sm text-zinc-400">
                risk-core-v4 &middot; production &middot; current monitoring window vs. training-window baseline
              </p>
            </div>

            <div className="mt-5 grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-4">
              <Card className="min-w-0 p-3.5 sm:p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                  <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Monitored
                </p>
                <p className="mt-1.5 text-2xl font-bold tabular-nums text-zinc-50">{summary.total}</p>
              </Card>
              <Card className="min-w-0 p-3.5 sm:p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
                  Stable
                </p>
                <p className="mt-1.5 text-2xl font-bold tabular-nums text-emerald-300">{summary.stable}</p>
              </Card>
              <Card className="min-w-0 p-3.5 sm:p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                  <Eye className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
                  Watch
                </p>
                <p className="mt-1.5 text-2xl font-bold tabular-nums text-amber-300">{summary.watch}</p>
              </Card>
              <Card className="min-w-0 p-3.5 sm:p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-300" aria-hidden="true" />
                  Drifted
                </p>
                <p className="mt-1.5 text-2xl font-bold tabular-nums text-rose-300">{summary.drift}</p>
              </Card>
            </div>

            <div className="mt-6 min-w-0">
              <h2 className="text-sm font-medium text-zinc-100">Feature distributions</h2>
              <p className="mt-0.5 text-xs text-zinc-400">
                Each box plot shows this window&rsquo;s min/Q1/median/Q3/max against a faint baseline reference band. Press a
                card to pin it below; hover or focus any card for its exact numbers.
              </p>
              <div className="mt-3 min-w-0">
                <BoxPlotGrid pinnedId={pinnedId} onTogglePin={togglePin} />
              </div>
            </div>

            <div className="mt-6 min-w-0">
              <DetailPanel feature={pinnedFeature} onClear={() => setPinnedId(null)} />
            </div>

            <div className="mt-6 min-w-0 pb-6">
              <FeatureTable />
            </div>
          </div>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onSelectFeature={setPinnedId} />
    </div>
  );
}

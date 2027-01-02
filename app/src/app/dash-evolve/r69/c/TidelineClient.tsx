"use client";

// Orchestrator for the route. It owns exactly two pieces of state that matter for the brief's
// selection-fan-out requirement:
//   - `pinned` (a `PinTarget | null`) — the one persistent axis. Set only by CalendarView's day/
//     item buttons and BoardView's card buttons; read only by PinPanel. Nothing else here reads it.
//   - PipelinePanel's hover state lives entirely inside that component (see its own comment) and
//     is never lifted here, so it cannot accidentally be threaded into `pinned`.
// `activeNav` and `toast` are unrelated UI state (which top-level view is showing, and the one-shot
// confirmation banner), kept separate from both selection axes on purpose.

import { useEffect, useState } from "react";
import { CalendarDays, Columns3 } from "lucide-react";
import AppShell, { type NavKey } from "./AppShell";
import CommandPalette from "./CommandPalette";
import CalendarView from "./CalendarView";
import BoardView from "./BoardView";
import LibraryTable from "./LibraryTable";
import PipelinePanel from "./PipelinePanel";
import PinPanel from "./PinPanel";
import type { PinTarget } from "./pin";
import { Card, SegmentedControl } from "./ui";

const VIEW_OPTIONS: Array<{ value: "calendar" | "board"; label: string; icon: typeof CalendarDays }> = [
  { value: "calendar", label: "Calendar", icon: CalendarDays },
  { value: "board", label: "Board", icon: Columns3 },
];

const PAGE_COPY: Record<NavKey, { title: string; body: string }> = {
  calendar: {
    title: "Content calendar",
    body: "Every post, email and video across the Birchwood Coffee Co. marketing workspace, laid out by target date.",
  },
  board: {
    title: "Content board",
    body: "The same pipeline, grouped by stage — from first idea through to published.",
  },
  library: {
    title: "Content library",
    body: "Every item in one sortable table, independent of date or stage grouping.",
  },
  channels: { title: "Channels", body: "" },
  settings: { title: "Settings", body: "" },
};

export default function TidelineClient() {
  const [activeNav, setActiveNav] = useState<NavKey>("calendar");
  const [pinned, setPinned] = useState<PinTarget | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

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

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(id);
  }, [toast]);

  function pinDay(day: number) {
    setPinned({ kind: "day", day });
  }
  function pinItem(id: string) {
    setPinned({ kind: "item", id });
  }

  const copy = PAGE_COPY[activeNav];
  const showBoardToggle = activeNav === "calendar" || activeNav === "board";

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-md focus:bg-emerald-700 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-white"
      >
        Skip to main content
      </a>

      <AppShell activeNav={activeNav} onNavChange={setActiveNav} onOpenSearch={() => setPaletteOpen(true)} onToast={setToast}>
        <div className="flex min-w-0 flex-col gap-5 p-4 sm:p-6 lg:p-8 xl:p-10">
          <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 style={{ fontFamily: "var(--font-display-grotesk)" }} className="text-xl font-semibold text-zinc-900">
                {copy.title}
              </h1>
              <p className="mt-1 text-sm font-normal text-zinc-600">{copy.body}</p>
            </div>
            {showBoardToggle && (
              <SegmentedControl
                options={VIEW_OPTIONS}
                value={activeNav === "board" ? "board" : "calendar"}
                onChange={(v) => setActiveNav(v)}
                label="Protagonist view"
              />
            )}
          </div>

          {activeNav === "library" ? (
            <Card as="section">
              <LibraryTable onPinItem={pinItem} />
            </Card>
          ) : (
            <div className="grid min-w-0 grid-cols-12 gap-4 sm:gap-5">
              <Card as="section" className="col-span-12 min-w-0 lg:col-span-8">
                {activeNav === "board" ? <BoardView onPinItem={pinItem} /> : <CalendarView onPinDay={pinDay} onPinItem={pinItem} onToast={setToast} />}
              </Card>

              <Card as="section" className="col-span-12 min-w-0 lg:col-span-4">
                <PipelinePanel />
              </Card>

              <Card as="section" className="col-span-12 min-w-0 lg:col-span-4 lg:col-start-9">
                <PinPanel pinned={pinned} onClear={() => setPinned(null)} onPinItem={pinItem} onToast={setToast} />
              </Card>
            </div>
          )}
        </div>
      </AppShell>

      {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} onNavChange={setActiveNav} onPinItem={pinItem} />}

      {toast && (
        <div role="status" aria-live="polite" className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-md border border-emerald-200 bg-white px-4 py-2.5 text-sm font-normal text-zinc-900 shadow-xl">
          {toast}
        </div>
      )}
    </>
  );
}

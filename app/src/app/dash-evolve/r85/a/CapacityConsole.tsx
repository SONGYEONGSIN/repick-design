"use client";

import { useCallback, useMemo, useState } from "react";
import { findDay, type Stage } from "./data";
import { Sidebar, SidebarDrawer } from "./Sidebar";
import { Topbar } from "./Topbar";
import { StatStrip } from "./StatStrip";
import { StageFilter } from "./StageFilter";
import { CalendarGrid } from "./CalendarGrid";
import { DayDetailPanel } from "./DayDetailPanel";
import { CommandPalette } from "./CommandPalette";
import { Card } from "./ui";
import { useGlobalHotkey } from "./hooks";

export default function CapacityConsole() {
  // Axis #1 — raw id, threaded only into the calendar for self-highlighting.
  const [selectedDate, setSelectedDate] = useState(15);
  // Axis #3 — fully independent; the stage filter never reads or writes `selectedDate`.
  const [activeStage, setActiveStage] = useState<Stage | "all">("all");

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useGlobalHotkey("k", () => setPaletteOpen(true));

  // Axis #2 — resolved once here, passed only to the detail panel.
  const selectedDay = useMemo(() => findDay(selectedDate), [selectedDate]);

  const handleJump = useCallback((date: number) => setSelectedDate(date), []);

  return (
    <div className="flex h-dvh overflow-hidden bg-zinc-950 text-zinc-50">
      <Sidebar />
      <SidebarDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenDrawer={() => setDrawerOpen(true)} onOpenPalette={() => setPaletteOpen(true)} />

        <main className="flex-1 overflow-y-auto">
          <div className="flex flex-col gap-5 p-4 sm:p-6">
            <div>
              <p className="text-xs font-medium tracking-wide text-zinc-400 uppercase">Processing Ops · October 2026</p>
              <h1
                className="mt-1 text-3xl font-semibold tracking-tight text-zinc-50 sm:text-[2.25rem]"
                style={{ fontFamily: "var(--font-display-grotesk)", fontWeight: 600 }}
              >
                Capacity Planning
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-zinc-400">
                Staffing across intake, authentication, grading and photography — spot over- and
                under-covered days before they hit the processing queue.
              </p>
            </div>

            <StatStrip />

            <div className="grid grid-cols-12 gap-4 sm:gap-5">
              <Card className="col-span-12 min-w-0 p-3 sm:p-4 xl:col-span-8" as="section">
                <div className="mb-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <h2 className="text-sm font-semibold text-zinc-100 sm:text-base">October 2026</h2>
                  <StageFilter value={activeStage} onChange={setActiveStage} />
                </div>
                <CalendarGrid scope={activeStage} selectedDate={selectedDate} onSelect={setSelectedDate} />
              </Card>

              <div className="col-span-12 min-w-0 xl:col-span-4">
                <DayDetailPanel day={selectedDay} scope={activeStage} />
              </div>
            </div>
          </div>
        </main>
      </div>

      {paletteOpen ? (
        <CommandPalette onClose={() => setPaletteOpen(false)} onJump={handleJump} onFilter={setActiveStage} />
      ) : null}
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { TOTAL_JOBS, UNASSIGNED_COUNT, URGENT_COUNT, formatUSD, todayLabel, TOTAL_VALUE_USD } from "./data";
import { TEXT_AUX, TEXT_PRIMARY, cx } from "./tokens";
import CommandPalette from "./CommandPalette";
import JobsTable from "./JobsTable";
import PinnedJobCard from "./PinnedJobCard";
import ScheduleBoard from "./ScheduleBoard";
import Sidebar from "./Sidebar";
import TechRoster from "./TechRoster";
import Topbar from "./Topbar";
import { Card } from "./ui";
import UtilizationChart from "./UtilizationChart";

export default function CrewdeckClient() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [pinnedJobId, setPinnedJobId] = useState<string | null>(null);
  const [hoveredTechId, setHoveredTechId] = useState<string | null>(null);
  const paletteTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    return () => {
      if (paletteTimeoutRef.current) clearTimeout(paletteTimeoutRef.current);
    };
  }, []);

  function handleSelectJob(id: string) {
    setPinnedJobId((prev) => (prev === id ? null : id));
  }

  function handlePaletteSelectTechnician(id: string) {
    setHoveredTechId(id);
    if (paletteTimeoutRef.current) clearTimeout(paletteTimeoutRef.current);
    paletteTimeoutRef.current = setTimeout(() => {
      setHoveredTechId((curr) => (curr === id ? null : curr));
    }, 3200);
  }

  return (
    <div className={cx("flex min-h-screen", "bg-zinc-950")}>
      <Sidebar mobileOpen={mobileNavOpen} onCloseMobile={() => setMobileNavOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenPalette={() => setPaletteOpen(true)} onOpenMobileNav={() => setMobileNavOpen(true)} />

        <main id="main-content" className="flex-1 overflow-x-hidden px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <header className="mb-5">
            <h1 className={cx("text-xl font-semibold tracking-tight", TEXT_PRIMARY)}>Dispatch</h1>
            <p className={cx("mt-1 flex flex-wrap items-center gap-x-1.5 text-sm font-normal", TEXT_AUX)}>
              <span>{todayLabel()}</span>
              <span aria-hidden="true">·</span>
              <span>{TOTAL_JOBS} jobs today</span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-300">{UNASSIGNED_COUNT} unassigned</span>
              <span aria-hidden="true">·</span>
              <span className="text-rose-300">{URGENT_COUNT} urgent</span>
              <span aria-hidden="true">·</span>
              <span>{formatUSD(TOTAL_VALUE_USD)} scheduled value</span>
            </p>
          </header>

          <div className="grid grid-cols-12 gap-4 sm:gap-5">
            <div className="col-span-12 min-w-0">
              <ScheduleBoard pinnedJobId={pinnedJobId} onSelectJob={handleSelectJob} hoveredTechId={hoveredTechId} />
            </div>

            <div className="col-span-12 min-w-0 md:col-span-6 xl:col-span-4">
              <PinnedJobCard pinnedJobId={pinnedJobId} onClear={() => setPinnedJobId(null)} />
            </div>
            <div className="col-span-12 min-w-0 md:col-span-6 xl:col-span-4">
              <TechRoster hoveredTechId={hoveredTechId} onHoverTech={setHoveredTechId} onSelectJob={handleSelectJob} />
            </div>
            <div className="col-span-12 min-w-0 xl:col-span-4">
              <UtilizationChart />
            </div>

            <div className="col-span-12 min-w-0">
              <Card>
                <JobsTable pinnedJobId={pinnedJobId} onSelectJob={handleSelectJob} />
              </Card>
            </div>
          </div>
        </main>
      </div>

      {paletteOpen ? (
        <CommandPalette onClose={() => setPaletteOpen(false)} onSelectJob={handleSelectJob} onSelectTechnician={handlePaletteSelectTechnician} />
      ) : null}
    </div>
  );
}

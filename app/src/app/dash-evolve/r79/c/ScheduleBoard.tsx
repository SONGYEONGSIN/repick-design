"use client";

import { Columns3, Rows3 } from "lucide-react";
import { useState } from "react";
import { todayLabel, TOTAL_JOBS } from "./data";
import { TEXT_AUX, TEXT_PRIMARY, cx } from "./tokens";
import DispatchBoard from "./DispatchBoard";
import ScheduleGrid from "./ScheduleGrid";
import { Card, Segmented } from "./ui";

export type BoardView = "schedule" | "board";

/**
 * The page's dominant surface. A segmented control switches between the
 * time-grid schedule (default) and the status-kanban dispatch board — the
 * one interaction that owns this component's local state; neither the
 * pinned-job card nor the hover inspector read or write it.
 */
export default function ScheduleBoard({
  pinnedJobId,
  onSelectJob,
  hoveredTechId,
}: {
  pinnedJobId: string | null;
  onSelectJob: (id: string) => void;
  hoveredTechId: string | null;
}) {
  const [view, setView] = useState<BoardView>("schedule");

  return (
    <Card padded={false} className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-4 sm:p-5">
        <div className="min-w-0">
          <h2 className={cx("text-sm font-semibold tracking-tight", TEXT_PRIMARY)}>{view === "schedule" ? "Today's schedule" : "Dispatch board"}</h2>
          <p className={cx("mt-1 text-xs font-normal", TEXT_AUX)}>
            {todayLabel()} · {TOTAL_JOBS} jobs{view === "schedule" ? " · by technician and time" : " · grouped by status"}
          </p>
        </div>
        <Segmented
          ariaLabel="Switch between schedule and board view"
          value={view}
          onChange={setView}
          options={[
            { id: "schedule", label: "Schedule", Icon: Rows3 },
            { id: "board", label: "Board", Icon: Columns3 },
          ]}
        />
      </div>

      <div className="p-4 sm:p-5">
        {view === "schedule" ? (
          <ScheduleGrid pinnedJobId={pinnedJobId} onSelectJob={onSelectJob} hoveredTechId={hoveredTechId} />
        ) : (
          <DispatchBoard pinnedJobId={pinnedJobId} onSelectJob={onSelectJob} hoveredTechId={hoveredTechId} />
        )}
      </div>
    </Card>
  );
}

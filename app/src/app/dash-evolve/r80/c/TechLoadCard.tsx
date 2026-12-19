"use client";

import { Gauge } from "lucide-react";
import { TEAM_LAST7, TEAM_TODAY, TECHS } from "./data";
import { formatInt } from "./format";
import { Sparkline, Tile, TileHead } from "./ui";

/**
 * Axis B of the multi-axis selection sync: driven only by `hoveredTechId`, which comes
 * from row hover/focus in AuthQueueCard. It never reads the hub filter or the period
 * toggle, so it stays independent of Axis A (hub selection → HeroThroughputCard +
 * GradingBacklogCard). Default state (no hover) shows the team aggregate, which is
 * itself the literal index-wise sum of every tech's series — never a separate number.
 */
export function TechLoadCard({ hoveredTechId }: { hoveredTechId: string | null }) {
  const tech = hoveredTechId ? TECHS.find((t) => t.id === hoveredTechId) ?? null : null;
  const series = tech ? tech.last7 : TEAM_LAST7;
  const today = tech ? tech.last7[tech.last7.length - 1] : TEAM_TODAY;
  const label = tech ? tech.name : "Team average";

  return (
    <Tile spanClass="lg:col-span-4 lg:row-span-1" labelledBy="tech-load-title">
      <TileHead icon={<Gauge className="h-3.5 w-3.5" aria-hidden="true" />} title="Tech load (hover a row)" titleId="tech-load-title" />
      <div className="flex flex-1 items-center justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="truncate text-[12px] font-medium text-zinc-400">{label}</p>
          <p className="mt-0.5 text-[22px] leading-none font-semibold tabular-nums text-zinc-50">{formatInt(today)}</p>
          <p className="mt-1 text-[11px] text-zinc-400">items completed today</p>
        </div>
        <Sparkline values={series} width={88} height={30} ariaLabel={`${label} completed items, last 7 days, ending at ${formatInt(today)} today`} />
      </div>
    </Tile>
  );
}

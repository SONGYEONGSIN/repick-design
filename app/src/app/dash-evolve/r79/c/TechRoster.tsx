"use client";

import { ChevronRight } from "lucide-react";
import { jobsForTech, nextActiveJob, TECHNICIANS, utilizationPct } from "./data";
import { BORDER, NUM, TEXT_AUX, TEXT_PRIMARY, TRANSITION, cx } from "./tokens";
import { Card, CardHead, Progress, TechAvatar } from "./ui";

/**
 * Technician roster. Hovering or focusing a row sets `hoveredTechId` up in
 * the page shell — an ephemeral signal that only the schedule grid's column
 * headers react to (a different widget, cleared again on mouseleave/blur).
 * Clicking a row is a separate, persistent action: it pins that technician's
 * next unfinished job, which only the pinned-job card and the schedule/board
 * highlight read. The two mechanisms never touch the same state.
 */
export default function TechRoster({
  hoveredTechId,
  onHoverTech,
  onSelectJob,
}: {
  hoveredTechId: string | null;
  onHoverTech: (id: string | null) => void;
  onSelectJob: (id: string) => void;
}) {
  return (
    <Card className="h-full">
      <CardHead title="Technicians" hint="Hover for a live snapshot · click to pin their next job" />
      <ul className="mt-3 flex flex-col gap-1">
        {TECHNICIANS.map((tech) => {
          const jobs = jobsForTech(tech.id);
          const util = utilizationPct(tech);
          const next = nextActiveJob(tech.id);
          const hovered = hoveredTechId === tech.id;
          return (
            <li key={tech.id} className="list-none">
              <button
                type="button"
                onMouseEnter={() => onHoverTech(tech.id)}
                onMouseLeave={() => onHoverTech(null)}
                onFocus={() => onHoverTech(tech.id)}
                onBlur={() => onHoverTech(null)}
                onClick={() => next && onSelectJob(next.id)}
                disabled={!next}
                className={cx(
                  "flex w-full items-center gap-2.5 rounded-xl border border-transparent px-2 py-2 text-left",
                  TRANSITION,
                  hovered ? cx("border-violet-400/30 bg-violet-500/[0.08]") : "hover:bg-white/[0.05]",
                  "disabled:cursor-not-allowed disabled:opacity-60",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400",
                )}
              >
                <TechAvatar avatarId={tech.avatarId} name={tech.name} size={32} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className={cx("truncate text-sm font-medium", TEXT_PRIMARY)}>{tech.name}</span>
                    <span className={cx(NUM, "shrink-0 text-[11px] font-medium", TEXT_AUX)}>{util}%</span>
                  </span>
                  <span className="mt-1 flex items-center gap-2">
                    <Progress value={util} label={`${tech.name} utilization, ${util} percent`} />
                  </span>
                  <span className={cx("mt-1 block truncate text-[11px] font-normal", TEXT_AUX)}>
                    {tech.skill} · {jobs.length} jobs today
                  </span>
                </span>
                <ChevronRight size={14} aria-hidden="true" className={cx("shrink-0", TEXT_AUX)} />
              </button>
            </li>
          );
        })}
      </ul>
      <p className={cx("mt-3 border-t pt-3 text-[11px] font-normal leading-relaxed", BORDER, TEXT_AUX)}>
        Hovering a technician highlights their jobs above and, in schedule view, shows a live snapshot on their column — it never changes what&rsquo;s pinned below.
      </p>
    </Card>
  );
}

"use client";

import { Check } from "lucide-react";
import type { Entity, EntityId } from "../data";
import { FOCUS_RING } from "../lib/focus";
import { ChartMarker } from "./ChartMarker";

/** Primary comparison-mechanic axis: toggles which entities feed the radar,
 * the bar fallback, the leaderboard and the table. Lifted to page.tsx. */
export function EntityToggle({
  entities,
  activeIds,
  onToggle,
}: {
  entities: Entity[];
  activeIds: EntityId[];
  onToggle: (id: EntityId) => void;
}) {
  return (
    <div role="group" aria-label="Entities included in this comparison" className="flex flex-wrap gap-2">
      {entities.map((entity) => {
        const active = activeIds.includes(entity.id);
        return (
          <button
            key={entity.id}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(entity.id)}
            className={`${FOCUS_RING} flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium motion-safe:transition-colors motion-safe:duration-150 ${
              active
                ? `${entity.accentBorder} ${entity.accentSoftBg} text-zinc-100`
                : "border-dashed border-white/15 text-zinc-300 hover:border-white/30"
            }`}
          >
            <svg width={12} height={12} viewBox="-6 -6 12 12" aria-hidden="true">
              <ChartMarker shape={entity.marker} x={0} y={0} size={4.5} className={active ? entity.fillClass : "fill-zinc-600"} />
            </svg>
            {entity.shortName}
            {active ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
          </button>
        );
      })}
    </div>
  );
}

"use client";

import { FEATURES } from "./data";
import { FeatureBoxPlotCard } from "./FeatureBoxPlotCard";

export function BoxPlotGrid({ pinnedId, onTogglePin }: { pinnedId: string | null; onTogglePin: (id: string) => void }) {
  return (
    <div className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
      {FEATURES.map((feature) => (
        <div key={feature.id} className="min-w-0">
          <FeatureBoxPlotCard feature={feature} pinned={pinnedId === feature.id} onTogglePin={() => onTogglePin(feature.id)} />
        </div>
      ))}
    </div>
  );
}

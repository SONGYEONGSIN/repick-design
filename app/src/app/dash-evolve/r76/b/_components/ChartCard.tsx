"use client";

import { Card } from "./ui/Card";
import { SegmentedControl } from "./ui/SegmentedControl";
import { EntityToggle } from "./EntityToggle";
import { CategoryFilter } from "./CategoryFilter";
import { RadarChart } from "./RadarChart";
import { BarChart } from "./BarChart";
import type { Attribute, Category, CategoryId, Entity, EntityId } from "../data";

export type ViewMode = "radar" | "bar";

export function ChartCard({
  viewMode,
  onViewModeChange,
  categories,
  activeCategoryIds,
  onToggleCategory,
  entities,
  activeEntityIds,
  onToggleEntity,
  visibleAxes,
}: {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  categories: Category[];
  activeCategoryIds: CategoryId[];
  onToggleCategory: (id: CategoryId) => void;
  entities: Entity[];
  activeEntityIds: EntityId[];
  onToggleEntity: (id: EntityId) => void;
  visibleAxes: Attribute[];
}) {
  const activeEntities = entities.filter((e) => activeEntityIds.includes(e.id));

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-zinc-50">Attribute comparison</h2>
          <p className="mt-0.5 text-sm font-normal text-zinc-400">
            Radar view by default — switch to grouped bars for a flatter read of the same scores.
          </p>
        </div>
        <SegmentedControl
          ariaLabel="Chart view"
          value={viewMode}
          onChange={onViewModeChange}
          options={[
            { value: "radar", label: "Radar" },
            { value: "bar", label: "Bar" },
          ]}
        />
      </div>

      <div className="flex flex-col gap-2.5 border-t border-white/10 pt-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Entities</span>
          <EntityToggle entities={entities} activeIds={activeEntityIds} onToggle={onToggleEntity} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Categories</span>
          <CategoryFilter categories={categories} activeIds={activeCategoryIds} onToggle={onToggleCategory} />
        </div>
      </div>

      <div className="mx-auto w-full max-w-[540px] pt-2">
        {viewMode === "radar" ? (
          <RadarChart axes={visibleAxes} entities={activeEntities} />
        ) : (
          <BarChart axes={visibleAxes} entities={activeEntities} />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4 border-t border-white/10 pt-3.5 text-xs font-normal text-zinc-400">
        {activeEntities.map((entity) => (
          <span key={entity.id} className="flex items-center gap-1.5">
            <svg width={28} height={2} aria-hidden="true">
              <line
                x1={0}
                y1={1}
                x2={28}
                y2={1}
                className={entity.strokeClass}
                strokeWidth={2}
                strokeDasharray={entity.lineStyle === "dashed" ? "6 4" : entity.lineStyle === "dotted" ? "2 3" : undefined}
              />
            </svg>
            {entity.name}
          </span>
        ))}
      </div>
    </Card>
  );
}

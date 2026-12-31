"use client";

import { useState } from "react";
import type { DragEvent } from "react";
import { PackageSearch } from "lucide-react";
import { STAGES, techById, type StageId, type Unit } from "../lib/data";
import { BoardCard } from "./BoardCard";

type SortKey = "days-desc" | "tech-az";

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "days-desc", label: "Days in stage" },
  { value: "tech-az", label: "Technician" },
];

function sortUnits(units: Unit[], sortBy: SortKey): Unit[] {
  const copy = [...units];
  if (sortBy === "tech-az") {
    copy.sort((a, b) => techById(a.techId).name.localeCompare(techById(b.techId).name) || a.id.localeCompare(b.id));
  } else {
    copy.sort((a, b) => b.daysInStage - a.daysInStage || a.id.localeCompare(b.id));
  }
  return copy;
}

/**
 * Board — the page's dominant content. Receives the full unit dataset (it has
 * to, to render cards) but, per the selection architecture, receives only the
 * raw `pinnedUnitId` for self-highlighting the pinned card's border — it never
 * receives the resolved unit object, and it never re-orders or re-renders its
 * column layout around the pin. Dragging a card between columns is a fully
 * separate mechanism that changes `unit.stage` via `onMoveUnit`; it never
 * touches the pin.
 */
export function Board({
  units,
  pinnedUnitId,
  onPin,
  onMoveUnit,
  query,
}: {
  units: Unit[];
  pinnedUnitId: string | null;
  onPin: (id: string) => void;
  onMoveUnit: (id: string, stage: StageId) => void;
  query: string;
}) {
  const [sortBy, setSortBy] = useState<Record<StageId, SortKey>>(
    () => Object.fromEntries(STAGES.map((s) => [s.id, "days-desc"])) as Record<StageId, SortKey>
  );
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<StageId | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const normalizedQuery = query.trim().toLowerCase();

  function unitMatchesQuery(unit: Unit) {
    if (!normalizedQuery) return true;
    const tech = techById(unit.techId);
    return (
      unit.brand.toLowerCase().includes(normalizedQuery) ||
      unit.model.toLowerCase().includes(normalizedQuery) ||
      unit.sku.toLowerCase().includes(normalizedQuery) ||
      unit.category.toLowerCase().includes(normalizedQuery) ||
      tech.name.toLowerCase().includes(normalizedQuery)
    );
  }

  function handleMove(unitId: string, nextStage: StageId) {
    const unit = units.find((u) => u.id === unitId);
    if (!unit || unit.stage === nextStage) return;
    const fromLabel = STAGES.find((s) => s.id === unit.stage)?.label ?? unit.stage;
    const toLabel = STAGES.find((s) => s.id === nextStage)?.label ?? nextStage;
    onMoveUnit(unitId, nextStage);
    setAnnouncement(`${unit.brand} ${unit.model} moved from ${fromLabel} to ${toLabel}.`);
  }

  function handleDrop(e: DragEvent<HTMLElement>, stageId: StageId) {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    if (id) handleMove(id, stageId);
    setDraggingId(null);
    setDragOverStage(null);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Kept outside the horizontally-scrolling row below so this sr-only
          region never inherits a clipped/offset containing block. */}
      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>

      <div className="flex min-h-0 flex-1 snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden pb-2">
        {STAGES.map((stage) => {
          const stageUnits = units.filter((u) => u.stage === stage.id);
          const visibleUnits = sortUnits(stageUnits.filter(unitMatchesQuery), sortBy[stage.id]);
          const isOver = dragOverStage === stage.id;

          return (
            <section
              key={stage.id}
              aria-labelledby={`col-${stage.id}-heading`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverStage(stage.id);
              }}
              onDragLeave={() => setDragOverStage((cur) => (cur === stage.id ? null : cur))}
              onDrop={(e) => handleDrop(e, stage.id)}
              className={`flex w-[85vw] min-w-0 shrink-0 snap-center flex-col rounded-xl border transition-colors duration-150 ease-out motion-reduce:transition-none sm:w-auto sm:flex-1 sm:basis-0 ${
                isOver ? "border-amber-400/50 bg-amber-400/5" : "border-white/10 bg-zinc-900/60"
              }`}
            >
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-3 py-3">
                <div className="min-w-0">
                  <h2 id={`col-${stage.id}-heading`} className="truncate text-sm font-semibold text-zinc-50">
                    {stage.label}
                  </h2>
                  <p className="truncate text-xs font-normal text-zinc-400">{stage.hint}</p>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-full border border-white/10 bg-zinc-950 px-2 py-0.5 text-[11px] font-medium tabular-nums text-zinc-200">
                  {visibleUnits.length}
                </span>
              </div>

              <div className="shrink-0 border-b border-white/10 px-3 py-2">
                <label className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                  Sort
                  <select
                    value={sortBy[stage.id]}
                    onChange={(e) =>
                      setSortBy((cur) => ({ ...cur, [stage.id]: e.target.value as SortKey }))
                    }
                    aria-label={`Sort ${stage.label} column by`}
                    className="min-w-0 flex-1 rounded-md border border-white/10 bg-zinc-950 px-1.5 py-1 text-[11px] font-medium normal-case text-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2.5">
                {visibleUnits.map((unit) => (
                  <li key={unit.id}>
                    <BoardCard
                      unit={unit}
                      pinned={unit.id === pinnedUnitId}
                      dragging={unit.id === draggingId}
                      otherStages={STAGES.filter((s) => s.id !== unit.stage)}
                      onPin={() => onPin(unit.id)}
                      onMove={(nextStage) => handleMove(unit.id, nextStage)}
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", unit.id);
                        e.dataTransfer.effectAllowed = "move";
                        setDraggingId(unit.id);
                      }}
                      onDragEnd={() => setDraggingId(null)}
                    />
                  </li>
                ))}
                {visibleUnits.length === 0 && (
                  <li className="flex flex-col items-center gap-1.5 rounded-lg border border-dashed border-white/10 px-3 py-6 text-center">
                    <PackageSearch className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                    <p className="text-xs font-normal text-zinc-400">
                      {normalizedQuery ? "No units match your search." : "No units in this stage."}
                    </p>
                  </li>
                )}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

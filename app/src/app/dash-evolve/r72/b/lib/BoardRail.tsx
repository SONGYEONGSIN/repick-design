"use client";

import { useMemo, useState } from "react";
import { ChevronRight, GripVertical, Plus } from "lucide-react";
import {
  BACKLOG_STAGES,
  CHANNEL_LABEL,
  OWNERS,
  STAGE_LABEL,
  type BacklogStage,
  type ContentItem,
} from "./data";
import { CHANNEL_ICON, OwnerMark } from "./ui";

/**
 * Secondary surface: the draft pipeline rail. It owns three real kanban lanes (Idea, Writing,
 * Review) with their own drag targets and a keyboard-reachable "Advance" fallback per card.
 * Dropping a card on the calendar (handled by the parent) is what promotes it past Review.
 *
 * Scope note: dragging or advancing a card here mutates the shared `items` list the parent owns
 * (that's real shared domain data, not a "selection"). The only *local* UI state in this file is
 * `hoverLane`, which is purely a drop-target highlight and is discarded on drop/leave — it never
 * persists and never reaches the parent.
 */
export default function BoardRail({
  items,
  onDropOnLane,
  onAdvance,
  onAddDraft,
}: {
  items: ContentItem[];
  onDropOnLane: (id: string, stage: BacklogStage) => void;
  onAdvance: (id: string) => void;
  onAddDraft: () => void;
}) {
  const [hoverLane, setHoverLane] = useState<BacklogStage | null>(null);

  const workload = useMemo(() => {
    return OWNERS.map((owner) => ({
      owner,
      count: items.filter((it) => it.owner === owner && it.stage !== "published").length,
    }));
  }, [items]);

  const scheduledTotal = items.filter((it) => it.stage === "scheduled").length;
  const publishedTotal = items.filter((it) => it.stage === "published").length;

  return (
    <section className="flex min-w-0 flex-col gap-4" aria-labelledby="pipeline-heading">
      <div className="flex items-center justify-between gap-3">
        <h2 id="pipeline-heading" className="text-base font-bold text-zinc-900">
          Draft pipeline
        </h2>
        <button
          type="button"
          onClick={onAddDraft}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          New draft
        </button>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2">
        {workload.map((row) => (
          <span key={row.owner} className="inline-flex items-center gap-1.5 text-xs text-zinc-600">
            <OwnerMark name={row.owner} />
            {row.owner}
            <span className="font-bold tabular-nums text-zinc-900">{row.count}</span>
          </span>
        ))}
      </div>

      <div className="flex flex-col gap-4">
        {BACKLOG_STAGES.map((stage) => {
          const laneItems = items.filter((it) => it.stage === stage);
          const isHovered = hoverLane === stage;
          return (
            <div
              key={stage}
              onDragOver={(e) => {
                e.preventDefault();
                setHoverLane(stage);
              }}
              onDragLeave={() => setHoverLane(null)}
              onDrop={(e) => {
                e.preventDefault();
                const id = e.dataTransfer.getData("text/plain");
                if (id) onDropOnLane(id, stage);
                setHoverLane(null);
              }}
              className={`min-w-0 rounded-xl border p-3 transition-colors ${
                isHovered ? "border-lime-600 bg-lime-50" : "border-zinc-200 bg-white"
              }`}
            >
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-900">{STAGE_LABEL[stage]}</h3>
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium tabular-nums text-zinc-600">
                  {laneItems.length}
                </span>
              </div>
              <ul className="flex flex-col gap-2">
                {laneItems.map((item) => {
                  const Icon = CHANNEL_ICON[item.channel];
                  return (
                    <li
                      key={item.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", item.id);
                        e.dataTransfer.effectAllowed = "move";
                      }}
                      className="min-w-0 cursor-grab rounded-lg border border-zinc-200 bg-white p-2.5 shadow-sm active:cursor-grabbing"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="line-clamp-2 min-w-0 flex-1 text-sm font-medium text-zinc-900">
                          {item.title}
                        </p>
                        <GripVertical className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-xs text-zinc-600">
                          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{CHANNEL_LABEL[item.channel]}</span>
                        </span>
                        <OwnerMark name={item.owner} />
                      </div>
                      <button
                        type="button"
                        onClick={() => onAdvance(item.id)}
                        className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded-md border border-zinc-200 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600"
                      >
                        Advance
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
                {laneItems.length === 0 && (
                  <li className="rounded-lg border border-dashed border-zinc-200 px-2.5 py-3 text-center text-xs text-zinc-600">
                    Drop a card here
                  </li>
                )}
              </ul>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-zinc-500">
        <span className="font-bold tabular-nums text-zinc-700">{scheduledTotal}</span> scheduled
        {" · "}
        <span className="font-bold tabular-nums text-zinc-700">{publishedTotal}</span> published this
        month
      </p>
    </section>
  );
}

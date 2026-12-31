"use client";

import { useState } from "react";
import type { DragEvent } from "react";
import { ArrowRightLeft } from "lucide-react";
import { techById, isOverdue, type Stage, type Unit, type StageId } from "../lib/data";
import { DaysBadge, GradeBadge, InitialsAvatar, FOCUS_RING } from "./ui";
import { useOutsideClose } from "./useOutsideClose";

export function BoardCard({
  unit,
  pinned,
  dragging,
  otherStages,
  onPin,
  onMove,
  onDragStart,
  onDragEnd,
}: {
  unit: Unit;
  pinned: boolean;
  dragging: boolean;
  otherStages: Stage[];
  onPin: () => void;
  onMove: (stage: StageId) => void;
  onDragStart: (e: DragEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useOutsideClose<HTMLDivElement>(menuOpen, () => setMenuOpen(false));
  const tech = techById(unit.techId);
  const overdue = isOverdue(unit);

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={`relative rounded-lg border bg-zinc-900 transition-[transform,opacity,box-shadow] duration-150 ease-out motion-reduce:transition-none motion-reduce:scale-100 ${
        pinned ? "border-amber-400/50 ring-1 ring-amber-400/30" : "border-white/10"
      } ${dragging ? "scale-[1.02] opacity-60 shadow-lg shadow-black/40" : "shadow-none"}`}
    >
      <button
        type="button"
        onClick={onPin}
        className={`block w-full min-w-0 rounded-lg px-3 py-2.5 pr-9 text-left ${FOCUS_RING} hover:bg-zinc-800/60`}
      >
        {pinned && <span className="sr-only">Currently pinned. </span>}
        <p className="truncate text-sm font-medium text-zinc-50">{unit.brand}</p>
        <p className="mb-2 line-clamp-2 text-xs font-normal text-zinc-400">{unit.model}</p>
        <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          <GradeBadge grade={unit.grade} />
          <DaysBadge days={unit.daysInStage} overdue={overdue} />
        </div>
        <div className="flex min-w-0 items-center gap-1.5">
          <InitialsAvatar initials={tech.initials} size={18} className="text-[9px]" />
          <span className="min-w-0 truncate text-xs font-normal text-zinc-400">{tech.name}</span>
        </div>
      </button>

      <div ref={menuRef} className="absolute right-1.5 top-1.5">
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-haspopup="true"
          aria-expanded={menuOpen}
          aria-label={`Move ${unit.brand} ${unit.model} to a different stage`}
          className={`flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 opacity-70 transition-opacity duration-150 ease-out hover:bg-zinc-800 hover:text-zinc-50 hover:opacity-100 focus-visible:opacity-100 motion-reduce:transition-none ${FOCUS_RING}`}
        >
          <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        {menuOpen && (
          <div
            role="menu"
            aria-label={`Move ${unit.brand} ${unit.model} to`}
            className="absolute right-0 top-7 z-20 w-44 overflow-hidden rounded-lg border border-white/10 bg-zinc-950 py-1 shadow-lg shadow-black/40"
          >
            {otherStages.map((s) => (
              <button
                key={s.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  onMove(s.id);
                  setMenuOpen(false);
                }}
                className={`flex w-full items-center px-3 py-2 text-left text-xs font-medium text-zinc-200 hover:bg-zinc-800 ${FOCUS_RING}`}
              >
                Move to {s.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

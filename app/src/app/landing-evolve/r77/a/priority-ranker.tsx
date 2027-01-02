"use client";

import { Reorder, useDragControls, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import { useCallback } from "react";
import { CRITERIA, type Criterion, type CriterionId } from "./data";

interface PriorityRankerProps {
  order: CriterionId[];
  onReorder: (next: CriterionId[]) => void;
  announce: string;
}

/**
 * The hero's hard-requirement interaction device: a real pointer-drag reorder list
 * (framer-motion's Reorder primitives, which track pointer position, not a decorative
 * static list) paired with a fully keyboard-operable alternative — visible, labeled
 * "move up" / "move down" buttons on every row, wired to the exact same `onReorder`
 * callback the drag gesture uses, so there is only ever one source of truth for order.
 */
export function PriorityRanker({ order, onReorder, announce }: PriorityRankerProps) {
  const prefersReducedMotion = useReducedMotion();

  const move = useCallback(
    (id: CriterionId, direction: -1 | 1) => {
      const index = order.indexOf(id);
      const target = index + direction;
      if (target < 0 || target >= order.length) return;
      const next = order.slice();
      [next[index], next[target]] = [next[target], next[index]];
      onReorder(next);
    },
    [order, onReorder],
  );

  return (
    <div>
      <Reorder.Group
        as="ol"
        axis="y"
        values={order}
        onReorder={onReorder}
        aria-label="Your priorities, drag to reorder, highest priority first"
        className="flex flex-col gap-2"
      >
        {order.map((id, index) => {
          const criterion = CRITERIA.find((c) => c.id === id);
          if (!criterion) return null;
          return (
            <RankerRow
              key={id}
              id={id}
              criterion={criterion}
              index={index}
              total={order.length}
              reduceMotion={Boolean(prefersReducedMotion)}
              onMove={move}
            />
          );
        })}
      </Reorder.Group>

      {/* Keyboard users and screen-reader users both get a spoken confirmation of the new
          order — the drag gesture alone would otherwise leave non-pointer users unaware
          anything changed. */}
      <p aria-live="polite" className="sr-only">
        {announce}
      </p>

      <p className="mt-3 max-w-[22rem] text-[12px] leading-[1.5] text-zinc-500">
        Drag a row, or use the{" "}
        <span className="font-semibold text-[#111113]">↑ / ↓</span> buttons — both update your
        matches{" "}
        <span className="font-semibold" style={{ color: "#047857" }}>
          instantly
        </span>
        , what you see below never waits for a click.
      </p>
    </div>
  );
}

interface RankerRowProps {
  id: CriterionId;
  criterion: Criterion;
  index: number;
  total: number;
  reduceMotion: boolean;
  onMove: (id: CriterionId, direction: -1 | 1) => void;
}

/**
 * One chip row. Drag is started only from the grip handle (`dragListener={false}` on the
 * item plus `dragControls.start` on the handle's pointer-down) so the up/down buttons never
 * fight the drag gesture for a pointer-down event — a tap on either button always reaches
 * its own onClick.
 */
function RankerRow({ id, criterion, index, total, reduceMotion, onMove }: RankerRowProps) {
  const dragControls = useDragControls();
  const isTop = index === 0;

  return (
    <Reorder.Item
      value={id}
      as="li"
      dragListener={false}
      dragControls={dragControls}
      transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 42 }}
      className={`flex items-center gap-3 rounded-[10px] border px-3 py-2.5 ${
        isTop ? "border-[#047857] bg-[#ECFDF5]" : "border-zinc-200 bg-white"
      }`}
      whileDrag={{ boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}
    >
      <span
        aria-hidden="true"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold text-white"
        style={{ background: isTop ? "#047857" : "#52525B" }}
      >
        {index + 1}
      </span>

      {/* Pointer-only drag handle. Not focusable: it has no keyboard action of its own —
          the up/down buttons below are the real keyboard path for reordering — so it stays
          out of tab order rather than offering a focus stop that does nothing on Enter. */}
      <span
        aria-hidden="true"
        onPointerDown={(event) => dragControls.start(event)}
        className="flex h-6 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-[5px] text-zinc-500 active:cursor-grabbing"
      >
        <GripVertical className="h-4 w-4" aria-hidden="true" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[14px] font-semibold text-[#111113]">
          {criterion.label}
        </span>
        <span
          className={`block text-[12px] leading-[1.3] ${isTop ? "text-zinc-600" : "text-zinc-500"}`}
        >
          {criterion.hint}
        </span>
      </span>

      <span className="flex shrink-0 flex-col gap-0.5">
        <button
          type="button"
          onClick={() => onMove(id, -1)}
          disabled={index === 0}
          aria-label={`Move ${criterion.label} up, currently priority ${index + 1} of ${total}`}
          className="flex h-6 w-6 items-center justify-center rounded-[5px] text-zinc-500 enabled:hover:bg-zinc-100 enabled:hover:text-[#111113] disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-1"
        >
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onMove(id, 1)}
          disabled={index === total - 1}
          aria-label={`Move ${criterion.label} down, currently priority ${index + 1} of ${total}`}
          className="flex h-6 w-6 items-center justify-center rounded-[5px] text-zinc-500 enabled:hover:bg-zinc-100 enabled:hover:text-[#111113] disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-1"
        >
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </span>
    </Reorder.Item>
  );
}

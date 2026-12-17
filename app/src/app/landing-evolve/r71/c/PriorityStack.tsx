"use client";

// The device itself: four criteria chips the visitor can drag into their own most-important-
// first order. Two independent ways to reorder live on the same four chips, because a drag
// gesture has no keyboard equivalent on its own:
//   1. Pointer drag, via framer-motion's Reorder primitives (real drag physics -- a lifted chip
//      scales up slightly and the rest of the stack slides to make room).
//   2. A move-up / move-down button pair on every chip, fully keyboard-reachable and announced
//      through the same aria-live region the drag path also updates.
// Both paths call the exact same `onReorder`, so there is only one place that ever writes a new
// order -- whichever input produced it.

import { Reorder, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import { CRITERIA, type CriterionKey } from "./scoring";
import { BORDER_CLASS, CAPTION, FOCUS_RING, MUTED_TEXT, SURFACE_CLASS } from "./tokens";

interface PriorityStackProps {
  order: CriterionKey[];
  onReorder: (next: CriterionKey[]) => void;
}

export function PriorityStack({ order, onReorder }: PriorityStackProps) {
  const prefersReducedMotion = useReducedMotion();

  function move(key: CriterionKey, direction: -1 | 1) {
    const from = order.indexOf(key);
    const to = from + direction;
    if (to < 0 || to >= order.length) return;
    const next = order.slice();
    [next[from], next[to]] = [next[to], next[from]];
    onReorder(next);
  }

  return (
    <div>
      <Reorder.Group
        axis="y"
        values={order}
        onReorder={onReorder}
        className="flex flex-col gap-2"
        as="ol"
        aria-label="Your priority order, most important first. Drag to reorder, or use the up and down buttons."
      >
        {order.map((key, i) => {
          const meta = CRITERIA.find((c) => c.key === key)!;
          return (
            <Reorder.Item
              key={key}
              value={key}
              as="li"
              whileDrag={prefersReducedMotion ? undefined : { scale: 1.03 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: "easeOut" }}
              className={`${SURFACE_CLASS} ${BORDER_CLASS} flex min-w-0 items-center gap-3 rounded-xl border px-3 py-2.5 sm:px-4 sm:py-3`}
            >
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 cursor-grab items-center justify-center rounded-lg text-[#7DD3FC] active:cursor-grabbing"
              >
                <GripVertical size={18} strokeWidth={2} />
              </span>
              <span className={`${CAPTION} w-5 shrink-0 font-semibold text-[#7DD3FC]`}>{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14.5px] font-semibold text-white sm:text-[15px]">
                  {meta.label}
                </span>
                <span className={`hidden truncate text-[12px] ${MUTED_TEXT} sm:block`}>{meta.hint}</span>
              </span>
              <span className="flex shrink-0 flex-col gap-0.5">
                <button
                  type="button"
                  onClick={() => move(key, -1)}
                  disabled={i === 0}
                  aria-label={`Move ${meta.label} up, to priority ${i}`}
                  className={`${FOCUS_RING} flex h-6 w-6 items-center justify-center rounded text-white disabled:pointer-events-none disabled:text-[#3A3A44]`}
                >
                  <ArrowUp size={14} strokeWidth={2.5} />
                </button>
                <button
                  type="button"
                  onClick={() => move(key, 1)}
                  disabled={i === order.length - 1}
                  aria-label={`Move ${meta.label} down, to priority ${i + 2}`}
                  className={`${FOCUS_RING} flex h-6 w-6 items-center justify-center rounded text-white disabled:pointer-events-none disabled:text-[#3A3A44]`}
                >
                  <ArrowDown size={14} strokeWidth={2.5} />
                </button>
              </span>
            </Reorder.Item>
          );
        })}
      </Reorder.Group>
      <p role="status" aria-live="polite" className="sr-only">
        Priority order, most important first: {order.map((k) => CRITERIA.find((c) => c.key === k)!.label).join(", ")}.
      </p>
    </div>
  );
}

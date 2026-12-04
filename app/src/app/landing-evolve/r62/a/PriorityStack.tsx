"use client";

import { Reorder, useReducedMotion } from "framer-motion";
import { ChevronDown, ChevronUp, GripVertical } from "lucide-react";
import { FACTORS, type FactorKey } from "./data";
import { COLOR } from "./theme";

/**
 * The "device" for this archetype: a 5-item permutation control (5! = 120 reachable states).
 *
 * Two independent, equally capable ways to reorder it:
 * 1. Pointer drag, via framer-motion's `Reorder.Group`/`Reorder.Item` (axis="y").
 * 2. The up/down icon buttons on every row — real `<button>`s, fully Tab + Enter/Space
 *    operable, and NOT a decorative fallback: they call the exact same `onReorder` callback
 *    drag does, so keyboard users reach all 120 orderings drag users can.
 *
 * Below `lg`, each row drops its text label to an icon + a single `sr-only` span carrying the
 * full accessible name — kept tight for the mobile fold budget without losing any information
 * for assistive tech. `min-w-0` is applied to the row, the group wrapper, and the label block
 * defensively, since a drag row is exactly the kind of flex content that silently overflows at
 * 390px without it.
 */
export function PriorityStack({
  order,
  onReorder,
}: {
  order: FactorKey[];
  onReorder: (next: FactorKey[]) => void;
}) {
  const reduceMotion = useReducedMotion();

  function move(key: FactorKey, direction: -1 | 1) {
    const i = order.indexOf(key);
    const j = i + direction;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    onReorder(next);
  }

  const orderSummary = order
    .map((key, i) => `${i + 1}. ${FACTORS[key].label}`)
    .join(", ");

  return (
    <div className="min-w-0">
      <Reorder.Group
        as="ul"
        axis="y"
        values={order}
        onReorder={onReorder}
        aria-label="Priority order. Drag an item, or use its up and down buttons, to change the order."
        className="flex min-w-0 list-none flex-col gap-1.5"
      >
        {order.map((key, i) => {
          const factor = FACTORS[key];
          const Icon = factor.icon;
          const rank = i + 1;
          const isTop = rank === 1;
          return (
            <Reorder.Item
              key={key}
              value={key}
              layout="position"
              transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }}
              className="flex min-w-0 cursor-grab items-center gap-2 rounded-lg px-2 py-1.5 active:cursor-grabbing lg:px-3 lg:py-2"
              style={{ backgroundColor: COLOR.surface, border: `1px solid ${COLOR.border}` }}
            >
              <span
                aria-hidden="true"
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold tabular-nums lg:h-6 lg:w-6 lg:text-xs"
                style={{
                  backgroundColor: isTop ? COLOR.accentStrong : COLOR.surfaceAlt,
                  color: isTop ? "#FFFFFF" : COLOR.fgSoft,
                }}
              >
                {rank}
              </span>

              <Icon size={15} aria-hidden="true" className="shrink-0" style={{ color: COLOR.fgSoft }} />

              <div className="flex min-w-0 flex-1 items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="hidden min-w-0 truncate text-[13px] font-semibold lg:inline"
                  style={{ color: COLOR.ink }}
                >
                  {factor.label}
                </span>
                <span className="sr-only">
                  {factor.label}, priority rank {rank} of {order.length}
                </span>
              </div>

              <GripVertical
                size={14}
                aria-hidden="true"
                className="hidden shrink-0 lg:block"
                style={{ color: COLOR.muted }}
              />

              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => move(key, -1)}
                  disabled={rank === 1}
                  aria-label={`Move ${factor.label} up in priority`}
                  className="rounded-md p-1 hover:bg-zinc-100 disabled:opacity-30 disabled:hover:bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ outlineColor: COLOR.accentStrong }}
                >
                  <ChevronUp size={14} aria-hidden="true" style={{ color: COLOR.fgSoft }} />
                </button>
                <button
                  type="button"
                  onClick={() => move(key, 1)}
                  disabled={rank === order.length}
                  aria-label={`Move ${factor.label} down in priority`}
                  className="rounded-md p-1 hover:bg-zinc-100 disabled:opacity-30 disabled:hover:bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ outlineColor: COLOR.accentStrong }}
                >
                  <ChevronDown size={14} aria-hidden="true" style={{ color: COLOR.fgSoft }} />
                </button>
              </div>
            </Reorder.Item>
          );
        })}
      </Reorder.Group>

      <p aria-live="polite" className="sr-only">
        Current order: {orderSummary}
      </p>
    </div>
  );
}

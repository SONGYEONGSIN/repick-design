"use client";

import { useRef } from "react";
import {
  CATEGORIES,
  MIN_SEGMENT,
  STEP,
  TOTAL_BUDGET,
  clampBoundaries,
  formatCurrency,
  roundToStep,
  type Budgets,
} from "./data";
import { FOCUS, STAT_LABEL } from "./ui";

const SEGMENT_STYLES = [
  { bg: "#E11D48" },
  { bg: "#52525B" },
  { bg: "#27272A" },
];

export function BudgetAllocator({
  boundaries,
  budgets,
  onChange,
}: {
  boundaries: [number, number];
  budgets: Budgets;
  onChange: (next: [number, number]) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  function valueFromClientX(clientX: number): number {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return 0;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return roundToStep(ratio * TOTAL_BUDGET);
  }

  function moveHandle(which: 0 | 1, rawValue: number) {
    const proposal: [number, number] =
      which === 0 ? [rawValue, boundaries[1]] : [boundaries[0], rawValue];
    onChange(clampBoundaries(proposal, which));
  }

  function stepHandle(which: 0 | 1, delta: number) {
    moveHandle(which, boundaries[which] + delta);
  }

  const widths = [
    (budgets.bodies / TOTAL_BUDGET) * 100,
    (budgets.lenses / TOTAL_BUDGET) * 100,
    (budgets.accessories / TOTAL_BUDGET) * 100,
  ];
  const amounts = [budgets.bodies, budgets.lenses, budgets.accessories];

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className={STAT_LABEL}>Total to place</span>
        <span className="tabular-nums text-sm font-bold text-zinc-200">
          {formatCurrency(TOTAL_BUDGET)}
        </span>
      </div>

      <p className="sr-only" id="allocator-instructions">
        Drag a boundary, or focus it and use the left and right arrow keys, to move money between
        the two neighboring categories. The total always stays at {formatCurrency(TOTAL_BUDGET)}.
      </p>

      <div className="relative mt-3" role="group" aria-label="Budget allocation bar">
        <div
          ref={trackRef}
          className="relative flex h-20 w-full overflow-hidden rounded-2xl sm:h-24"
        >
          {CATEGORIES.map((cat, i) => (
            <div
              key={cat.id}
              className="flex min-w-0 flex-col justify-center overflow-hidden px-3 transition-[width] duration-150"
              style={{ width: `${widths[i]}%`, backgroundColor: SEGMENT_STYLES[i].bg }}
            >
              <span className="truncate text-[10px] font-bold uppercase tracking-[0.12em] text-white/80">
                {cat.shortLabel}
              </span>
              <span className="tabular-nums truncate text-lg font-bold text-white sm:text-xl">
                {formatCurrency(amounts[i])}
              </span>
            </div>
          ))}
        </div>

        {([0, 1] as const).map((which) => {
          const leftPct = (boundaries[which] / TOTAL_BUDGET) * 100;
          const neighborLabel =
            which === 0
              ? `${CATEGORIES[0].shortLabel} and ${CATEGORIES[1].shortLabel}`
              : `${CATEGORIES[1].shortLabel} and ${CATEGORIES[2].shortLabel}`;
          return (
            <div
              key={which}
              role="slider"
              tabIndex={0}
              aria-orientation="horizontal"
              aria-label={`Boundary between ${neighborLabel}`}
              aria-valuemin={which === 0 ? MIN_SEGMENT : boundaries[0] + MIN_SEGMENT}
              aria-valuemax={which === 0 ? boundaries[1] - MIN_SEGMENT : TOTAL_BUDGET - MIN_SEGMENT}
              aria-valuenow={boundaries[which]}
              aria-valuetext={formatCurrency(boundaries[which])}
              aria-describedby="allocator-instructions"
              className={`absolute top-0 flex h-20 w-6 -translate-x-1/2 cursor-col-resize items-center justify-center sm:h-24 ${FOCUS}`}
              style={{ left: `${leftPct}%`, touchAction: "none" }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (e.buttons !== 1) return;
                moveHandle(which, valueFromClientX(e.clientX));
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  stepHandle(which, -STEP);
                } else if (e.key === "ArrowRight") {
                  e.preventDefault();
                  stepHandle(which, STEP);
                } else if (e.key === "Home") {
                  e.preventDefault();
                  moveHandle(which, 0);
                } else if (e.key === "End") {
                  e.preventDefault();
                  moveHandle(which, TOTAL_BUDGET);
                }
              }}
            >
              <span aria-hidden="true" className="h-full w-1.5 rounded-full bg-[#FB7185]" />
            </div>
          );
        })}
      </div>

      <div className="mt-2 flex justify-between text-[11px] font-normal text-zinc-400">
        <span>{formatCurrency(0)}</span>
        <span>{formatCurrency(TOTAL_BUDGET)} total</span>
      </div>
    </div>
  );
}

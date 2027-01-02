"use client";

import { useId } from "react";
import { TRAIT_KEYS, TRAIT_LABEL, TOTAL_POINTS, type TraitKey, type Weights } from "./data";
import { ACCENT, ACCENT_SOFT_BG, ACCENT_TEXT, BORDER_STRONG, FG, FOCUS_RING, MUTED } from "./tokens";

/**
 * The device itself: four native range sliders whose values are always forced to sum to exactly
 * 100. Dragging any one of them doesn't just trim its neighbor -- `reallocate()` (in data.ts)
 * redistributes the difference across ALL three other traits, in proportion to their own current
 * share. That's the real zero-sum trade-off the brief asks for: there is no way to raise
 * "Seller trust" without visibly giving up points somewhere else, and you can watch exactly where
 * they come from because every other thumb moves in the same interaction.
 *
 * Rendered identically in the Hero (the richest, first manifestation) and again in the Value
 * section further down the page -- both instances read and write the SAME lifted `weights` state
 * from Client.tsx, so there is only ever one real allocation, never a compact copy and a "real"
 * copy that could drift apart.
 */
export function AllocatorSliders({
  weights,
  onSliderChange,
}: {
  weights: Weights;
  onSliderChange: (key: TraitKey, rawValue: number) => void;
}) {
  const baseId = useId();
  const instructionsId = `${baseId}-instructions`;

  return (
    <div role="group" aria-describedby={instructionsId}>
      <p id={instructionsId} className="sr-only">
        Four sliders share a fixed 100 points. Raising one slider, by dragging it or by focusing
        it and using the left and right arrow keys, proportionally lowers the other three so the
        total always stays at 100.
      </p>

      <div className="flex flex-col gap-4">
        {TRAIT_KEYS.map((key) => {
          const inputId = `${baseId}-${key}`;
          const value = weights[key];
          return (
            <div key={key} className="min-w-0">
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor={inputId} className="text-sm font-semibold" style={{ color: FG }}>
                  {TRAIT_LABEL[key]}
                </label>
                <span
                  className="min-w-[2.75rem] shrink-0 rounded-full px-2 py-0.5 text-center text-xs font-extrabold tabular-nums"
                  style={{ backgroundColor: ACCENT_SOFT_BG, color: ACCENT_TEXT, letterSpacing: "0.12em" }}
                >
                  {value}
                </span>
              </div>
              <input
                id={inputId}
                type="range"
                min={0}
                max={TOTAL_POINTS}
                step={1}
                value={value}
                onChange={(event) => onSliderChange(key, Number(event.target.value))}
                aria-valuetext={`${value} of 100 points`}
                className={`mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full ${FOCUS_RING}`}
                style={{ backgroundColor: BORDER_STRONG, accentColor: ACCENT }}
              />
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-xs font-normal leading-[1.5]" style={{ color: MUTED }} aria-live="polite">
        <span className="font-extrabold tabular-nums" style={{ color: FG }}>
          {weights.condition + weights.price + weights.speed + weights.trust}/{TOTAL_POINTS}
        </span>{" "}
        points allocated -- always a fixed total, never independent.
      </p>
    </div>
  );
}

"use client";

import { useId } from "react";
import type { ConditionBlend } from "./conditionBlend";
import { formatUsd } from "./conditionBlend";

/**
 * The one true-continuous range input. Every value shown anywhere near it —
 * price, label, note — is read off the same `blend` object the parent
 * computed from `getConditionBlend(value)`; this component never recomputes
 * or hardcodes a second copy.
 *
 * Thumb is rendered at 24×24px (`[&::-webkit-slider-thumb]:h-6 ...w-6`), so
 * the visible hit target already clears the 24×24 minimum with no extra
 * padding trick needed. Focus uses a real `outline` (not `ring`), which
 * Tailwind v4 renders transparent, and nothing upstream sets `outline-none`
 * to cancel it.
 */
export function ConditionSlider({
  value,
  onChange,
  blend,
}: {
  value: number;
  onChange: (next: number) => void;
  blend: ConditionBlend;
}) {
  const sliderId = useId();
  const liveId = useId();
  const pct = Number(value.toFixed(2));

  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={sliderId} className="text-[11px] font-semibold tracking-[0.28em] text-violet-700">
          CONDITION BLEND
        </label>
        <span className="tabular-nums text-[11px] font-semibold tracking-[0.12em] text-zinc-600">
          {pct.toFixed(0)}/100
        </span>
      </div>

      <div className="relative mt-3 min-w-0">
        <input
          id={sliderId}
          type="range"
          min={0}
          max={100}
          step={0.1}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
          aria-describedby={liveId}
          aria-valuetext={`${pct.toFixed(0)} of 100. ${blend.label}. Estimated resale price ${formatUsd(blend.price)}.`}
          className="h-6 w-full min-w-0 cursor-pointer appearance-none rounded-full bg-transparent outline-offset-4 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-violet-700 [&::-webkit-slider-runnable-track]:h-2 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-violet-600 [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_rgba(109,40,217,0.35)] [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-violet-600 [&::-moz-range-track]:h-2 [&::-moz-range-track]:rounded-full"
          style={{
            background: `linear-gradient(to right, #7c3aed 0%, #7c3aed ${pct}%, #e4e4e7 ${pct}%, #e4e4e7 100%)`,
          }}
        />
        <span id={liveId} aria-live="polite" className="sr-only">
          {`Condition ${blend.label}, ${pct.toFixed(0)} of 100. Estimated resale price ${formatUsd(blend.price)}, ${blend.discountPercent}% below retail.`}
        </span>
      </div>

      <div className="mt-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
        <span>Like New</span>
        <span>Heavy Wear</span>
      </div>
    </div>
  );
}

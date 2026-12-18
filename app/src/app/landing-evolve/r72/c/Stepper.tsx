"use client";

import { MIN_COUNT, MAX_COUNT, clampCount } from "./data";
import { FOCUS_RING, BORDER_CLASS, SURFACE_CLASS, ACCENT_BORDER } from "./tokens";

interface StepperProps {
  id: string;
  label: string;
  value: number;
  onChange: (next: number) => void;
}

const STEP_BUTTON =
  `flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${BORDER_CLASS} text-base font-bold text-white transition-colors hover:${ACCENT_BORDER} disabled:cursor-not-allowed disabled:opacity-30 sm:h-11 sm:w-11 sm:text-lg ${FOCUS_RING}`;

export function Stepper({ id, label, value, onChange }: StepperProps) {
  const labelId = `${id}-label`;

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className={`min-w-0 rounded-2xl border ${BORDER_CLASS} ${SURFACE_CLASS} p-3 sm:p-4`}
    >
      <p id={labelId} className="text-[12.5px] font-semibold leading-snug text-white sm:text-[13px]">
        {label}
      </p>
      <div className="mt-2 flex items-center gap-2.5 sm:mt-3 sm:gap-3">
        <button
          type="button"
          onClick={() => onChange(clampCount(value - 1))}
          disabled={value <= MIN_COUNT}
          aria-label={`Decrease — ${label}`}
          className={STEP_BUTTON}
        >
          −
        </button>
        <span aria-live="polite" className="min-w-0 flex-1 text-center text-xl font-bold tabular-nums text-white sm:text-2xl">
          {value}
        </span>
        <button
          type="button"
          onClick={() => onChange(clampCount(value + 1))}
          disabled={value >= MAX_COUNT}
          aria-label={`Increase — ${label}`}
          className={STEP_BUTTON}
        >
          +
        </button>
      </div>
    </div>
  );
}

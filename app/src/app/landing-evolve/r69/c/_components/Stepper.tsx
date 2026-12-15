"use client";

import { AXES, type AxisId, GRADE_LADDER, type GradeValue } from "../lib/data";

const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34d399]";

export interface StepperProps {
  grades: Partial<Record<AxisId, GradeValue>>;
  activeIndex: number;
  onActivate: (index: number) => void;
  onSelect: (axisId: AxisId, value: GradeValue) => void;
}

export default function Stepper({ grades, activeIndex, onActivate, onSelect }: StepperProps) {
  return (
    <ol className="flex flex-col gap-2">
      {AXES.map((axis, index) => {
        const selected = grades[axis.id];
        const isActive = index === activeIndex;
        const selectedOption = GRADE_LADDER.find((g) => g.value === selected);

        return (
          <li
            key={axis.id}
            className={`min-w-0 rounded-xl border px-4 py-3 transition-colors duration-200 ${
              isActive
                ? "border-[#10b981]/60 bg-[#10b981]/5"
                : "border-zinc-800 bg-zinc-900/40"
            }`}
          >
            <button
              type="button"
              onClick={() => onActivate(index)}
              aria-current={isActive ? "step" : undefined}
              className={`flex w-full min-w-0 items-center justify-between gap-3 rounded-lg text-left ${FOCUS_RING}`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                    isActive
                      ? "bg-[#10b981] text-zinc-950"
                      : selected
                        ? "border border-[#10b981]/60 text-[#10b981]"
                        : "border border-zinc-700 text-zinc-400"
                  }`}
                >
                  {index + 1}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-zinc-50">
                    {axis.title}
                  </span>
                  <span className="block truncate text-xs font-normal text-zinc-400">
                    {selectedOption ? `${selectedOption.short} · ${selectedOption.label}` : "Not graded yet"}
                  </span>
                </span>
              </span>
            </button>

            {isActive && (
              <div
                role="group"
                aria-label={`${axis.title} grade`}
                className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4"
              >
                {GRADE_LADDER.map((option) => {
                  const isSelected = selected === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => onSelect(axis.id, option.value)}
                      className={`min-w-0 rounded-lg border px-2 py-2 text-xs transition-colors duration-150 ${FOCUS_RING} ${
                        isSelected
                          ? "border-[#10b981] bg-[#10b981] text-zinc-950"
                          : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
                      }`}
                    >
                      <span className="block font-semibold">{option.short}</span>
                      <span className="block truncate font-normal">{option.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <p className="mt-2 text-xs font-normal leading-relaxed text-zinc-400">
              {axis.description}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

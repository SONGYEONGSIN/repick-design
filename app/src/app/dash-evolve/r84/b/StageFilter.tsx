"use client";

import { useRef, type KeyboardEvent } from "react";
import { Camera, ClipboardCheck, Layers, PackageSearch, ScanLine } from "lucide-react";
import { STAGE_META, type Stage } from "./data";

const OPTIONS: Array<{ value: Stage | "all"; label: string; icon: typeof Layers }> = [
  { value: "all", label: "All stages", icon: Layers },
  { value: "intake", label: STAGE_META.intake.label, icon: PackageSearch },
  { value: "auth", label: STAGE_META.auth.label, icon: ScanLine },
  { value: "grading", label: STAGE_META.grading.label, icon: ClipboardCheck },
  { value: "photo", label: STAGE_META.photo.label, icon: Camera },
];

/**
 * Independent axis #3: this toggle never reads or writes the day-selection state. It only
 * changes how the calendar colors/labels its cells (and which single stage the detail panel's
 * breakdown highlights) — a stage filter and a day click are two unrelated pieces of state.
 */
export function StageFilter({ value, onChange }: { value: Stage | "all"; onChange: (v: Stage | "all") => void }) {
  const buttonRefs = useRef<Partial<Record<Stage | "all", HTMLButtonElement | null>>>({});

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const idx = OPTIONS.findIndex((o) => o.value === value);
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      nextIdx = (idx + 1) % OPTIONS.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      nextIdx = (idx - 1 + OPTIONS.length) % OPTIONS.length;
    }
    if (nextIdx !== null) {
      const next = OPTIONS[nextIdx].value;
      onChange(next);
      buttonRefs.current[next]?.focus();
    }
  }

  return (
    <div
      role="radiogroup"
      aria-label="Filter calendar by processing stage"
      onKeyDown={handleKeyDown}
      className="flex flex-wrap gap-1 rounded-lg border border-white/10 bg-white/5 p-1"
    >
      {OPTIONS.map(({ value: v, label, icon: Icon }) => {
        const checked = v === value;
        return (
          <button
            key={v}
            ref={(el) => {
              buttonRefs.current[v] = el;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            onClick={() => onChange(v)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 ${
              checked ? "bg-rose-600 text-white" : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
            }`}
          >
            <Icon className="size-3.5 shrink-0" aria-hidden="true" />
            {label}
          </button>
        );
      })}
    </div>
  );
}

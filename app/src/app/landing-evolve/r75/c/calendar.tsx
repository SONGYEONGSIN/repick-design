"use client";

import { Circle, Flame, Lock, TrendingUp } from "lucide-react";
import type { Tier } from "./data";
import {
  CALENDAR_DAYS,
  CAPACITY,
  LEADING_BLANKS,
  TIER_LABEL,
  TRAILING_BLANKS,
  formatDateLong,
} from "./data";

const TIER_ICON_CLASS: Record<Tier, string> = {
  standard: "text-zinc-400",
  elevated: "text-amber-300",
  peak: "text-amber-300",
  full: "text-zinc-400",
};

export function TierIcon({ tier, className = "" }: { tier: Tier; className?: string }) {
  const cls = `${TIER_ICON_CLASS[tier]} ${className}`;
  switch (tier) {
    case "standard":
      return <Circle aria-hidden="true" className={cls} strokeWidth={2.25} />;
    case "elevated":
      return <TrendingUp aria-hidden="true" className={cls} strokeWidth={2.25} />;
    case "peak":
      return <Flame aria-hidden="true" className={cls} strokeWidth={2.25} />;
    case "full":
      return <Lock aria-hidden="true" className={cls} strokeWidth={2.25} />;
  }
}

// `aspect-square` + `w-full` lets the grid's own column width (driven by `grid-cols-7` on the
// parent) set the cell size, rather than a fixed min-width — a fixed floor here is what pushes
// the 7-column row past the viewport on a 390px phone.
const CELL_BASE =
  "relative flex aspect-square w-full flex-col items-center justify-center gap-0.5 rounded-lg border px-0.5 text-center leading-none transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";

export function CalendarGrid({
  selectedIndex,
  onSelect,
  alternateIndex,
}: {
  selectedIndex: number;
  onSelect: (index: number) => void;
  alternateIndex: number | null;
}) {
  const selectedDay = CALENDAR_DAYS[selectedIndex];
  const showAlternate = selectedDay.tier === "full" && alternateIndex !== null;

  return (
    <div>
      <div
        className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold tracking-[0.12em] text-zinc-400 sm:gap-1.5"
        aria-hidden="true"
      >
        {["S", "M", "T", "W", "T", "F", "S"].map((label, i) => (
          <div key={i} className="py-1 uppercase">
            {label}
          </div>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-1.5">
        {Array.from({ length: LEADING_BLANKS }).map((_, i) => (
          <div key={`lead-${i}`} aria-hidden="true" />
        ))}
        {CALENDAR_DAYS.map((d) => {
          const isSelected = d.index === selectedIndex;
          const isAlternate = showAlternate && d.index === alternateIndex;
          const stateClass = isSelected
            ? "border-amber-300/80 bg-amber-500/10"
            : isAlternate
              ? "border-dashed border-amber-300/70 bg-amber-500/5"
              : "border-zinc-800 bg-zinc-900/60 hover:border-zinc-600";
          return (
            <button
              key={d.iso}
              type="button"
              onClick={() => onSelect(d.index)}
              aria-pressed={isSelected}
              className={`${CELL_BASE} ${stateClass}`}
            >
              <TierIcon tier={d.tier} className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              <span className="font-semibold tabular-nums text-sm text-white sm:text-base">
                {d.day}
              </span>
              <span
                className={`text-[9px] tabular-nums sm:text-[10px] ${
                  isAlternate ? "font-semibold uppercase tracking-[0.04em] text-amber-300" : "text-zinc-400"
                }`}
              >
                {isAlternate ? "Open" : d.remaining === 0 ? "0 left" : `${d.remaining} left`}
              </span>
              <span className="sr-only">
                {" "}
                — {formatDateLong(d)}, {TIER_LABEL[d.tier]}, {d.remaining} of {CAPACITY} slots open
                {isAlternate ? ", nearest fully open date to your sold-out selection" : ""}
              </span>
            </button>
          );
        })}
        {Array.from({ length: TRAILING_BLANKS }).map((_, i) => (
          <div key={`trail-${i}`} aria-hidden="true" />
        ))}
      </div>
    </div>
  );
}

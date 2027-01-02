"use client";

import { Check } from "lucide-react";
import type { Category, CategoryId } from "../data";
import { FOCUS_RING } from "../lib/focus";

/** Syncs the radar, the bar fallback and the comparison table to the same
 * attribute subset — the "selection syncing multiple widgets" interaction. */
export function CategoryFilter({
  categories,
  activeIds,
  onToggle,
}: {
  categories: Category[];
  activeIds: CategoryId[];
  onToggle: (id: CategoryId) => void;
}) {
  return (
    <div role="group" aria-label="Filter attributes by category" className="flex flex-wrap gap-2">
      {categories.map((category) => {
        const active = activeIds.includes(category.id);
        return (
          <button
            key={category.id}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(category.id)}
            className={`${FOCUS_RING} flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium motion-safe:transition-colors motion-safe:duration-150 ${
              active
                ? "border-white/20 bg-white/10 text-zinc-100"
                : "border-dashed border-white/15 text-zinc-300 hover:border-white/30"
            }`}
          >
            {active ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
            {category.label}
          </button>
        );
      })}
    </div>
  );
}

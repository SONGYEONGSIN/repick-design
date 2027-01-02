"use client";

import { TAGS, MAX_TAGS_PER_GROUP, type Tag } from "./data";
import { ACCENT, ACCENT_SOFT, FOCUS } from "./ui";

type Props = {
  legend: string;
  selected: string[];
  onToggle: (tagId: string) => void;
  idPrefix: string;
  accentWash?: boolean;
};

/**
 * One editable chip group: a fieldset whose legend is the visible group label ("Your filters" /
 * "A friend's saved search"), holding every tag in the fixed pool as a real `<button
 * aria-pressed>` — so each one is keyboard-operable by default with no extra wiring. Below `sm`
 * (mobile, where the hero's vertical budget is tightest) tags sit in a single horizontally-
 * scrolling row to keep height to ~34px; at `sm` and up they wrap across lines instead, because a
 * local horizontal scroll region at desktop widths is a hard-gate violation (page-brief-core §4 —
 * local horizontal scroll is mobile-only) and desktop has the vertical room to spare anyway.
 */
export function ChipGroup({ legend, selected, onToggle, idPrefix, accentWash = false }: Props) {
  const atLimit = selected.length >= MAX_TAGS_PER_GROUP;

  return (
    <fieldset className="min-w-0">
      <legend className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#52525B]">
        {legend} <span className="font-normal tracking-normal text-[#52525B]">· up to {MAX_TAGS_PER_GROUP}</span>
      </legend>
      <div
        className="mt-2 flex flex-nowrap gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-x-visible sm:pb-0"
        role="group"
      >
        {TAGS.map((tag: Tag) => {
          const isSelected = selected.includes(tag.id);
          const disabled = !isSelected && atLimit;
          return (
            <button
              key={`${idPrefix}-${tag.id}`}
              type="button"
              aria-pressed={isSelected}
              aria-disabled={disabled || undefined}
              onClick={() => {
                if (disabled) return;
                onToggle(tag.id);
              }}
              className={`flex-none rounded-full border px-3 py-1.5 text-[12px] font-semibold whitespace-nowrap transition-colors ${FOCUS} ${
                disabled ? "cursor-not-allowed opacity-45" : ""
              }`}
              style={
                isSelected
                  ? { backgroundColor: accentWash ? ACCENT_SOFT : "#F4F4F5", borderColor: accentWash ? ACCENT : "#A1A1AA", color: accentWash ? ACCENT : "#27272A" }
                  : { backgroundColor: "#FFFFFF", borderColor: "#E4E4E7", color: "#52525B" }
              }
            >
              {tag.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

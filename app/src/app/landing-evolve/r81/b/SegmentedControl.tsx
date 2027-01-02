"use client";

import { WEAR_OPTIONS, type WearId } from "./data";
import { ACCENT, ACCENT_INK, FOCUS } from "./tokens";

/**
 * One three-way wear selector. Shared verbatim by the hero's compact control
 * row and the full valuation memo below — both read and write the exact same
 * lifted state in Client.tsx, so adjusting either copy updates the other.
 * Native <button> elements with aria-pressed; never a custom widget that
 * needs its own keyboard handling.
 */
export function SegmentedControl({
  categoryId,
  scope,
  label,
  value,
  onChange,
  size = "md",
}: {
  categoryId: string;
  /** Distinguishes this instance's ids from any other SegmentedControl
   * rendered elsewhere on the page for the same categoryId (the hero's
   * compact row and the memo's full row both exist at once) — prevents
   * duplicate-id violations across the document. */
  scope: string;
  label: string;
  value: WearId;
  onChange: (id: string, wear: WearId) => void;
  size?: "sm" | "md";
}) {
  const groupId = `wear-${scope}-${categoryId}`;
  const pad = size === "sm" ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-[12.5px]";

  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex flex-wrap gap-1 rounded-full border border-white/10 bg-[#141419] p-1"
    >
      {WEAR_OPTIONS.map((opt) => {
        const selected = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={selected}
            aria-describedby={groupId}
            onClick={() => onChange(categoryId, opt.id)}
            className={`rounded-full font-semibold transition-colors duration-150 ease-out motion-reduce:transition-none ${pad} ${FOCUS}`}
            style={
              selected
                ? { backgroundColor: ACCENT, color: ACCENT_INK }
                : { color: "#A1A1AA" }
            }
          >
            {opt.label}
          </button>
        );
      })}
      <span id={groupId} className="sr-only">
        {label} condition
      </span>
    </div>
  );
}

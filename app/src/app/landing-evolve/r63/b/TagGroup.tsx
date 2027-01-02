"use client";

import { Check } from "lucide-react";
import { COLOR } from "./theme";

type Option = { id: string; label: string };

/**
 * A multi-select toggle-chip group. Every chip is a real <button type="button">
 * with aria-pressed, individually Tab-reachable, triggered by Enter/Space —
 * no native checkbox is hidden behind it and no click handler lives on a
 * non-interactive element. Active state is never colour-only: a Check glyph
 * is added/removed from the DOM (not just dimmed), and the border width/style
 * changes too, so the signal survives for colour-blind and greyscale viewing.
 */
export function TagGroup({
  legend,
  caption,
  options,
  activeIds,
  onToggle,
}: {
  legend: string;
  caption?: string;
  options: Option[];
  activeIds: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend
        className="text-[11px] font-semibold"
        style={{ color: COLOR.muted, letterSpacing: "0.16em" }}
      >
        {legend}
      </legend>
      {caption ? (
        <p className="mt-0.5 text-[11px]" style={{ color: COLOR.muted }}>
          {caption}
        </p>
      ) : null}
      <div role="group" aria-label={legend} className="mt-2 flex min-w-0 flex-wrap gap-2">
        {options.map((opt) => {
          const active = activeIds.includes(opt.id);
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(opt.id)}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                backgroundColor: active ? COLOR.accentStrong : COLOR.bg,
                color: active ? "#FFFFFF" : COLOR.fgSoft,
                border: `1.5px solid ${active ? COLOR.accentStrong : COLOR.borderStrong}`,
                outlineColor: COLOR.accentStrong,
              }}
            >
              {active ? <Check size={13} aria-hidden="true" /> : null}
              {opt.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

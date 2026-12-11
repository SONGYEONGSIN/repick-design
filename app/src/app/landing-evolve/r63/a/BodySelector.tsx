"use client";

import { BODIES, BODY_KEYS, formatUSD, type BodyKey } from "./data";
import { COLOR } from "./theme";

/**
 * Single-select chip group for the primary listing. Built on native radio inputs (not custom
 * ARIA) so keyboard and screen-reader semantics come for free: a visually-hidden `<legend>`
 * names the group, each `<input>` is `sr-only` and its sibling `<label>` carries the visible
 * chip styling plus `:focus-within` for a visible keyboard focus ring (native radios can't be
 * `focus-visible` targets directly once visually hidden, so the ring lives on the label instead).
 */
export function BodySelector({ value, onChange }: { value: BodyKey; onChange: (key: BodyKey) => void }) {
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">Choose the camera body to bundle around</legend>
      <div className="flex min-w-0 flex-wrap gap-2">
        {BODY_KEYS.map((key) => {
          const body = BODIES[key];
          const checked = value === key;
          return (
            <label
              key={key}
              className="group flex min-w-0 cursor-pointer items-center gap-2 rounded-xl px-3 py-2 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2"
              style={{
                backgroundColor: checked ? COLOR.accent : COLOR.bg,
                border: `1px solid ${checked ? COLOR.accent : COLOR.border}`,
                outlineColor: COLOR.accentText,
              }}
            >
              <input
                type="radio"
                name="body-select"
                value={key}
                checked={checked}
                onChange={() => onChange(key)}
                className="sr-only"
              />
              <span className="min-w-0">
                <span
                  className="block truncate text-[13px]"
                  style={{ color: checked ? COLOR.inkOnAccent : COLOR.ink, fontWeight: 600 }}
                >
                  {body.title}
                </span>
                <span
                  className="block text-[11px] tabular-nums"
                  style={{ color: checked ? COLOR.inkOnAccent : COLOR.muted }}
                >
                  {formatUSD(body.price)} · {body.grade} · {body.matchPct}% match
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

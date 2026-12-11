"use client";

import { motion } from "framer-motion";
import { COLOR } from "./theme";
import { TOGGLE_IDS, TOGGLES, type ToggleId, type ToggleState } from "./data";

/**
 * The hero's one input mechanism: three independent require/don't-require switches, laid out as
 * a definition list (icon inside `dt`, the caption + control inside `dd`, both direct children of
 * one `div` per `dl` — the pattern the brief's gate checks). Each switch is a real `role="switch"`
 * button with its own `aria-checked`; the visible icon is `aria-hidden` and a single `sr-only`
 * span supplies the whole accessible name, so there is never a second, differently-worded name
 * fighting it.
 */
export function CriteriaToggles({
  toggles,
  onToggle,
}: {
  toggles: ToggleState;
  onToggle: (id: ToggleId) => void;
}) {
  return (
    <dl className="flex flex-col gap-2">
      {TOGGLE_IDS.map((id) => {
        const def = TOGGLES[id];
        const checked = toggles[id];
        const Icon = def.icon;
        return (
          <div
            key={id}
            className="flex min-w-0 items-center justify-between gap-3 rounded-lg px-2.5 py-2"
            style={{ backgroundColor: checked ? COLOR.accentSoft : "transparent" }}
          >
            <dt className="flex min-w-0 items-center gap-2.5">
              <Icon
                aria-hidden="true"
                size={16}
                className="shrink-0"
                style={{ color: checked ? COLOR.accentBright : COLOR.muted }}
              />
              <span className="min-w-0 truncate text-[13px] font-semibold" style={{ color: COLOR.fg }}>
                {def.label}
              </span>
            </dt>
            <dd className="shrink-0">
              <button
                type="button"
                role="switch"
                aria-checked={checked}
                onClick={() => onToggle(id)}
                className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  backgroundColor: checked ? COLOR.accent : COLOR.surfaceAlt,
                  border: `1px solid ${checked ? COLOR.accent : COLOR.borderStrong}`,
                  outlineColor: COLOR.accentBright,
                }}
              >
                <span className="sr-only">
                  {def.label}: {def.caption} {checked ? "Currently required." : "Currently not required."}
                </span>
                <motion.span
                  aria-hidden="true"
                  className="block h-4 w-4 rounded-full"
                  style={{ backgroundColor: checked ? COLOR.ink : COLOR.muted }}
                  animate={{ x: checked ? 22 : 3 }}
                  transition={{ type: "spring", stiffness: 500, damping: 36 }}
                />
              </button>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

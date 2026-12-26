"use client";

import { CONDITION_TIERS } from "../data";

/**
 * The page's one live control: a vertical stepper, not a horizontal slider or a flat row of
 * toggle chips. Four native `<input type="radio">` elements sharing one `name`, so arrow-key
 * navigation and screen-reader "N of 4" announcements come from the browser's own radiogroup
 * behaviour — the only hand-built parts are the connecting rail and the highlight state.
 */
export function ConditionDial({
  value,
  onChange,
}: {
  value: number;
  onChange: (next: number) => void;
}) {
  return (
    <div role="radiogroup" aria-label="Condition floor" className="flex flex-col">
      {CONDITION_TIERS.map((tier, i) => {
        const selected = i === value;
        const filled = i <= value;
        return (
          <label
            key={tier.label}
            className="relative flex cursor-pointer items-start gap-2 rounded-lg px-1.5 py-1.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#34D399] sm:gap-3 sm:px-2 sm:py-2.5"
          >
            <input
              type="radio"
              name="condition-floor"
              value={i}
              checked={selected}
              onChange={() => onChange(i)}
              className="sr-only"
            />
            <span aria-hidden className="flex flex-col items-center pt-0.5">
              <span
                className="h-3 w-3 shrink-0 rounded-full border-2 transition-colors"
                style={{
                  borderColor: filled ? "#059669" : "rgba(255,255,255,0.2)",
                  backgroundColor: selected ? "#34D399" : "transparent",
                }}
              />
              {i < CONDITION_TIERS.length - 1 && (
                <span
                  className="mt-0.5 w-px flex-1 transition-colors"
                  style={{ minHeight: "22px", backgroundColor: i < value ? "#059669" : "rgba(255,255,255,0.12)" }}
                />
              )}
            </span>
            <span className="flex-1 pb-0.5">
              <span className={`block text-[13px] font-semibold tracking-[-0.01em] ${selected ? "text-white" : "text-zinc-300"}`}>
                {tier.label}
              </span>
              <span className="mt-0.5 block text-[12px] font-normal leading-[1.4] text-zinc-400">
                {tier.caption}
              </span>
            </span>
          </label>
        );
      })}
    </div>
  );
}

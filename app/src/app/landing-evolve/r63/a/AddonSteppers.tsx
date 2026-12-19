"use client";

import { Minus, Plus } from "lucide-react";
import { ADDONS, formatUSD, type AddonKey, type Quantities } from "./data";
import { COLOR } from "./theme";

/**
 * Five independent quantity steppers — the hero's primary manipulation. Each row is its own
 * `+`/`-` pair (not a single shared control), because the discount function reads BOTH how many
 * distinct kinds are selected and how many total units are selected, and only independent
 * per-item counters let a viewer explore that difference (e.g. one battery vs two).
 *
 * Buttons are 28x28px (`h-7 w-7`), clearing the 24x24 `target-size` floor with margin, and are
 * disabled (not hidden) at 0 and at `maxQty` so the reachable range stays discoverable by touch
 * and by screen reader (`aria-label` names the action, the item, AND the resulting count).
 */
export function AddonSteppers({
  quantities,
  onChange,
}: {
  quantities: Quantities;
  onChange: (key: AddonKey, qty: number) => void;
}) {
  return (
    <ul className="flex min-w-0 list-none flex-col gap-1.5">
      {ADDONS.map((addon) => {
        const qty = quantities[addon.key];
        const Icon = addon.icon;
        return (
          <li
            key={addon.key}
            className="flex min-w-0 items-center gap-2 rounded-lg px-2.5 py-1.5"
            style={{ backgroundColor: COLOR.bg, border: `1px solid ${COLOR.border}` }}
          >
            <Icon size={15} aria-hidden="true" className="shrink-0" style={{ color: COLOR.fgSoft }} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px]" style={{ color: COLOR.ink, fontWeight: 600 }}>
                {addon.label}
              </p>
              <p className="truncate text-[11px] tabular-nums" style={{ color: COLOR.muted }}>
                {formatUSD(addon.unitPrice)} each
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5" role="group" aria-label={`${addon.label} quantity`}>
              <button
                type="button"
                onClick={() => onChange(addon.key, Math.max(0, qty - 1))}
                disabled={qty <= 0}
                aria-label={`Remove one ${addon.unitLabel}, currently ${qty} selected`}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ backgroundColor: COLOR.surfaceAlt, outlineColor: COLOR.accentText }}
              >
                <Minus size={13} aria-hidden="true" style={{ color: COLOR.fgSoft }} />
              </button>
              <span
                className="w-4 shrink-0 text-center text-[13px] tabular-nums"
                style={{ color: COLOR.ink, fontWeight: 600 }}
                aria-hidden="true"
              >
                {qty}
              </span>
              <button
                type="button"
                onClick={() => onChange(addon.key, Math.min(addon.maxQty, qty + 1))}
                disabled={qty >= addon.maxQty}
                aria-label={`Add one ${addon.unitLabel}, currently ${qty} selected, maximum ${addon.maxQty}`}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ backgroundColor: COLOR.accent, outlineColor: COLOR.accentText }}
              >
                <Plus size={13} aria-hidden="true" style={{ color: COLOR.inkOnAccent }} />
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

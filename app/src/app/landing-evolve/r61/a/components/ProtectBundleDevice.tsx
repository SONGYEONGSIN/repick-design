"use client";

import { Check } from "lucide-react";
import { Fragment, useId } from "react";
import { ADDONS, MAX_TOTAL, PAIR_DISCOUNT_LABEL, formatUsd } from "../lib/bundle";
import { useBundle } from "./BundleContext";

const SEGMENT_FILL: Record<string, string> = {
  shield: "bg-emerald-700",
  battery: "bg-emerald-500",
  buyback: "bg-emerald-600",
};

interface ProtectBundleDeviceProps {
  variant?: "compact" | "full";
}

/**
 * The device. Rendered twice on this page (compact inside Hero, full inside the Value section) —
 * both instances read the same `useBundle()` state, so toggling either one updates both, the
 * receipt, the bar, and the closing CTA in lockstep.
 */
export default function ProtectBundleDevice({ variant = "full" }: ProtectBundleDeviceProps) {
  const { toggles, breakdown, toggle } = useBundle();
  const { items, subtotal, pairActive, discount, total } = breakdown;
  const trackId = useId();
  const compact = variant === "compact";

  // Stacked-bar geometry. Every width is derived from `breakdown`, rounded to 2dp — nothing here
  // is a second hand-typed number. Running left-offset is the reduce's own accumulator (not a
  // `let` captured from the surrounding scope), so nothing outside the expression is mutated.
  const segments = ADDONS.filter((a) => toggles[a.id]).reduce<
    { addon: (typeof ADDONS)[number]; leftPct: number; widthPct: number }[]
  >((acc, a) => {
    const priorEnd = acc.length === 0 ? 0 : acc[acc.length - 1].leftPct + acc[acc.length - 1].widthPct;
    const widthPct = Number(((a.price / MAX_TOTAL) * 100).toFixed(2));
    return [...acc, { addon: a, leftPct: Number(priorEnd.toFixed(2)), widthPct }];
  }, []);
  const subtotalPct = Number(((subtotal / MAX_TOTAL) * 100).toFixed(2));
  const totalPct = Number(((total / MAX_TOTAL) * 100).toFixed(2));
  const discountPct = Number(((discount / MAX_TOTAL) * 100).toFixed(2));

  const barAriaLabel = pairActive
    ? `Billed ${formatUsd(total)} per month. Sticker price ${formatUsd(subtotal)}, reduced by ${formatUsd(discount)} with ${PAIR_DISCOUNT_LABEL}.`
    : `Billed ${formatUsd(total)} per month across ${items.length} active add-on${items.length === 1 ? "" : "s"}.`;

  return (
    <div
      className={
        compact
          ? "rounded-2xl border border-zinc-200 bg-white p-3.5"
          : "rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8"
      }
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
          Protect Bundle
        </p>
        <p className="text-[11px] tabular-nums text-zinc-500">{items.length}/3 active</p>
      </div>

      {/* Toggles */}
      <div
        role="group"
        aria-label="Protect Bundle add-ons"
        className={compact ? "mt-3 flex flex-wrap gap-2" : "mt-4 grid gap-2.5"}
      >
        {ADDONS.map((addon) => {
          const on = toggles[addon.id];
          return (
            <button
              key={addon.id}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(addon.id)}
              className={[
                "flex items-center gap-2 rounded-xl border text-left transition-colors",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700",
                compact ? "px-3 py-2" : "px-3.5 py-3",
                on
                  ? "border-emerald-600 bg-emerald-600 text-zinc-900"
                  : "border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400",
              ].join(" ")}
            >
              <span
                aria-hidden="true"
                className={[
                  "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                  on ? "border-zinc-900 bg-zinc-900" : "border-zinc-400 bg-white",
                ].join(" ")}
              >
                {on && <Check className="h-3 w-3 text-emerald-600" strokeWidth={3} />}
              </span>
              <span className="min-w-0">
                <span className={compact ? "block text-[13px] font-semibold" : "block text-sm font-semibold"}>
                  {addon.label}
                </span>
                {!compact && (
                  <span className={on ? "block text-xs text-zinc-900" : "block text-xs text-zinc-500"}>
                    {addon.blurb}
                  </span>
                )}
              </span>
              <span className="ml-auto shrink-0 text-xs font-semibold tabular-nums">
                +{formatUsd(addon.price)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Dual representation #1 — itemized receipt */}
      <div className={compact ? "mt-4" : "mt-6"}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
          Live receipt
        </p>
        {/*
          `dl` children must be `dt`/`dd` directly — no wrapping `div` per row, or axe's
          `definition-list` audit fails (promoted hard-fail, see page-brief-core §1). A CSS grid on
          the `dl` itself lays each dt/dd pair into a label/price row without a wrapper element.
        */}
        <dl className="mt-2 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 text-sm">
          {items.length === 0 && (
            <>
              <dt className="text-zinc-500">No add-ons selected</dt>
              <dd className="tabular-nums text-zinc-500">$0</dd>
            </>
          )}
          {items.map((item) => (
            <Fragment key={item.id}>
              <dt className="text-zinc-700">{item.label}</dt>
              <dd className="tabular-nums text-zinc-700">{formatUsd(item.price)}</dd>
            </Fragment>
          ))}
          {pairActive && (
            <>
              <dt className="font-semibold text-emerald-700">{PAIR_DISCOUNT_LABEL}</dt>
              <dd className="tabular-nums font-semibold text-emerald-700">
                −{formatUsd(discount)}
              </dd>
            </>
          )}
        </dl>
        <div className="mt-2.5 flex justify-between border-t border-zinc-200 pt-2.5 text-sm font-extrabold text-zinc-900">
          <span>Total / mo</span>
          <span className="tabular-nums">{formatUsd(total)}</span>
        </div>
      </div>

      {/* Dual representation #2 — proportional stacked bar, same breakdown */}
      <div className={compact ? "mt-4" : "mt-6"}>
        <div className="flex items-baseline justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
            Share of total
          </p>
          {pairActive && (
            <p className="text-[11px] font-semibold tabular-nums text-emerald-700">
              Sticker {formatUsd(subtotal)} → billed {formatUsd(total)}
            </p>
          )}
        </div>
        <div
          id={trackId}
          role="img"
          aria-label={barAriaLabel}
          className="relative mt-2 h-6 w-full overflow-hidden rounded-full bg-zinc-100"
        >
          {segments.map((seg) => (
            <div
              key={seg.addon.id}
              aria-hidden="true"
              className={`absolute inset-y-0 ${SEGMENT_FILL[seg.addon.id]}`}
              style={{ left: `${seg.leftPct}%`, width: `${seg.widthPct}%` }}
            />
          ))}
          {pairActive && discountPct > 0 && (
            <div
              aria-hidden="true"
              className="absolute inset-y-0 border-l border-white/70"
              style={{
                left: `${totalPct}%`,
                width: `${discountPct}%`,
                backgroundImage:
                  "repeating-linear-gradient(135deg, rgba(255,255,255,0.75) 0px, rgba(255,255,255,0.75) 3px, transparent 3px, transparent 6px)",
              }}
            />
          )}
          {/* End-of-track marker where the sticker price would sit, for scale context */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 w-px bg-zinc-300"
            style={{ left: `${subtotalPct < 100 ? subtotalPct : 100}%` }}
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px] tracking-[0.12em] text-zinc-500">
          <span>$0</span>
          <span className="tabular-nums">cap {formatUsd(MAX_TOTAL)}/mo</span>
        </div>
        {!compact && (
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
            {ADDONS.map((addon) => (
              <li key={addon.id} className="flex items-center gap-1.5 text-xs text-zinc-600">
                <span aria-hidden="true" className={`h-2 w-2 rounded-full ${SEGMENT_FILL[addon.id]}`} />
                {addon.label}
              </li>
            ))}
            {pairActive && (
              <li className="flex items-center gap-1.5 text-xs text-emerald-700">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full border border-emerald-700"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(135deg, rgba(4,120,87,0.9) 0px, rgba(4,120,87,0.9) 1.5px, transparent 1.5px, transparent 3px)",
                  }}
                />
                Waived by Protection Pair
              </li>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}

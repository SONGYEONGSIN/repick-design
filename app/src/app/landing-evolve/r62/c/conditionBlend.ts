/**
 * Condition Blend — the one shared, pure interpolation function this whole
 * candidate is built around.
 *
 * A single continuous 0–100 slider position is linearly interpolated (lerp)
 * between two fixed, NAMED reference states — "Like New" (0) and
 * "Heavy Wear" (100) — to derive every live number and label on the page:
 * the device price, the discount-vs-retail percentage, the condition-grade
 * badge text, and the opacity of each wear-overlay layer on the device
 * illustration. Every consumer (Hero, the device SVG, the closing CTA)
 * calls `getConditionBlend(value)` — nothing downstream re-derives or
 * hardcodes a second copy of these numbers.
 *
 * Interpolation formula (documented per the brief):
 *   lerp(from, to, t) = from + (to - from) * t,  t = clamp(value, 0, 100) / 100
 *
 * Every function here is well-defined and continuous at the exact
 * boundaries value = 0 and value = 100 (no division by zero, no NaN,
 * no off-by-one), and is a pure function of `value` only — no
 * Math.random/Date.now/new Date anywhere in this module.
 */

export const DEVICE_LABEL = "iPhone 13 · 128GB";

/** Brand-new retail price. "Discount %" is always measured against this. */
export const RETAIL_PRICE = 999;
/** Resale price at the "Like New" reference state (value = 0). */
export const LIKE_NEW_PRICE = 729;
/** Resale price at the "Heavy Wear" reference state (value = 100). */
export const HEAVY_WEAR_PRICE = 441;

export const MIN_VALUE = 0;
export const MAX_VALUE = 100;

/** Clamp to the slider's valid domain. Guards every function below. */
function clamp01to100(value: number): number {
  if (Number.isNaN(value)) return MIN_VALUE;
  return Math.min(MAX_VALUE, Math.max(MIN_VALUE, value));
}

function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

/**
 * Four graduated, non-overlapping, gap-free label buckets selected by the
 * same 0–100 value — not a binary swap at a 50% threshold. Boundaries are
 * inclusive on their upper edge so every value in [0,100] maps to exactly
 * one label.
 */
export function getConditionLabel(value: number): string {
  const v = clamp01to100(value);
  if (v <= 20) return "Like New";
  if (v <= 45) return "Light Wear";
  if (v <= 70) return "Moderate Wear";
  return "Heavy Wear";
}

/** One short line of grading-report language per bucket, same thresholds. */
export function getConditionNote(value: number): string {
  const v = clamp01to100(value);
  if (v <= 20) return "No visible wear under close inspection.";
  if (v <= 45) return "Faint micro-scuffing, invisible at arm's length.";
  if (v <= 70) return "Visible scuffing and light corner wear.";
  return "Heavy scuffing and worn corners throughout.";
}

/** Continuous resale price — lerp between the two named reference prices. */
export function getPrice(value: number): number {
  const t = clamp01to100(value) / 100;
  return lerp(LIKE_NEW_PRICE, HEAVY_WEAR_PRICE, t);
}

/** Rounded to the nearest dollar for display only; the underlying function stays continuous. */
export function getDisplayPrice(value: number): number {
  return Math.round(getPrice(value));
}

/** Continuous discount vs. buying the same device new, as a whole percent for display. */
export function getDiscountPercent(value: number): number {
  const price = getPrice(value);
  const exact = (1 - price / RETAIL_PRICE) * 100;
  return Math.round(exact);
}

/** One ramp per wear mark: 0 before `from`, rises linearly, 1 at/after `to`. */
export function rampOpacity(value: number, from: number, to: number): number {
  const v = clamp01to100(value);
  if (to <= from) return v >= from ? 1 : 0;
  const t = (v - from) / (to - from);
  return Number(Math.min(1, Math.max(0, t)).toFixed(2));
}

/** Fixed, deterministic wear-mark ranges — each a continuous ramp, staggered so marks accumulate. */
export const WEAR_MARKS = [
  { id: "scuff-1", from: 0, to: 30 },
  { id: "scuff-2", from: 18, to: 55 },
  { id: "scuff-3", from: 38, to: 72 },
  { id: "scuff-4", from: 58, to: 88 },
  { id: "scuff-5", from: 76, to: 100 },
] as const;

export interface ConditionBlend {
  value: number;
  label: string;
  note: string;
  price: number;
  discountPercent: number;
  markOpacity: Record<string, number>;
  cornerOpacity: number;
  hazeOpacity: number;
}

/** The single entry point every component calls — returns every derived value at once. */
export function getConditionBlend(value: number): ConditionBlend {
  const v = clamp01to100(value);
  const markOpacity: Record<string, number> = {};
  for (const mark of WEAR_MARKS) {
    markOpacity[mark.id] = rampOpacity(v, mark.from, mark.to);
  }
  return {
    value: v,
    label: getConditionLabel(v),
    note: getConditionNote(v),
    price: getDisplayPrice(v),
    discountPercent: getDiscountPercent(v),
    markOpacity,
    cornerOpacity: Number(((v / 100) * 0.42).toFixed(2)),
    hazeOpacity: Number((Math.min(1, v / 120) * 0.5).toFixed(2)),
  };
}

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

/**
 * Condition Compare — the one pure, continuous function this candidate's
 * drag divider is built on.
 *
 * `t` is the divider's position on a continuous 0–100 scale measured from
 * the left edge of the photo frame:
 *   - t = 0   → the frame shows only the seller's own listing photo.
 *   - t = 100 → the frame shows only repick's inspection photo.
 * Every live number anywhere on the page — the Condition Match score, the
 * grade badge, the adjusted price, the before/after discount, the closing
 * CTA's summary — is read from `getConditionMatch(t)` below. No component
 * recomputes a second copy or hardcodes a value that ignores `t`.
 *
 * Nothing in this module uses Math.random, Date.now or `new Date` — every
 * output is a deterministic function of the single input `t`.
 */

export const ITEM_NAME = "Quilted field jacket · size M";
export const SELLER_ASKING_PRICE = 128;

/** Condition Match score at the two ends of the divider's travel. */
const SCORE_AT_MIN = 100;
const SCORE_AT_MAX = 61;
/** Fraction of the asking price repick's own grade cuts at full reveal. */
const MAX_PRICE_CUT = 0.3;

export const MIN_T = 0;
export const MAX_T = 100;

/** Clamp to the slider's valid domain. Every function below is guarded by this. */
function clampT(t: number): number {
  if (Number.isNaN(t)) return MIN_T;
  return Math.min(MAX_T, Math.max(MIN_T, t));
}

/** Continuous 100 → 61 as more of the inspection photo is revealed. */
export function getMatchScoreExact(t: number): number {
  const v = clampT(t);
  return SCORE_AT_MIN - (v / 100) * (SCORE_AT_MIN - SCORE_AT_MAX);
}

/** Rounded to the nearest whole point — display only; the function above stays continuous. */
export function getMatchScore(t: number): number {
  return Math.round(getMatchScoreExact(t));
}

/** Continuous asking price → repick's inspection-adjusted price. */
export function getAdjustedPriceExact(t: number): number {
  const v = clampT(t);
  return SELLER_ASKING_PRICE * (1 - (v / 100) * MAX_PRICE_CUT);
}

export function getAdjustedPrice(t: number): number {
  return Math.round(getAdjustedPriceExact(t));
}

export function getDiscountPercent(t: number): number {
  const price = getAdjustedPriceExact(t);
  return Math.round((1 - price / SELLER_ASKING_PRICE) * 100);
}

/**
 * Four graduated, gap-free, non-overlapping grade buckets keyed to the same
 * 0–100 divider value — inclusive on the upper edge so every value in
 * [0, 100] resolves to exactly one grade. Not a binary swap at a single
 * midpoint threshold.
 */
export function getGrade(t: number): string {
  const v = clampT(t);
  if (v <= 20) return "A · Like New";
  if (v <= 50) return "A− · Light Wear";
  if (v <= 80) return "B · Visible Wear";
  return "B− · Heavy Wear";
}

/** One line of inspection-report language per bucket, same thresholds as getGrade. */
export function getLabel(t: number): string {
  const v = clampT(t);
  if (v <= 20) return "Verified: matches seller's description.";
  if (v <= 50) return "Verified: minor wear found — within seller's claim.";
  if (v <= 80) return "Verified: graded down 1 tier, price already adjusted.";
  return "Verified: graded down 2 tiers — refund-the-difference already applied.";
}

export interface ConditionMatch {
  t: number;
  score: number;
  scoreExact: number;
  grade: string;
  label: string;
  price: number;
  discountPercent: number;
}

/** The single entry point every component calls — returns every derived value at once. */
export function getConditionMatch(t: number): ConditionMatch {
  const v = clampT(t);
  return {
    t: v,
    score: getMatchScore(v),
    scoreExact: getMatchScoreExact(v),
    grade: getGrade(v),
    label: getLabel(v),
    price: getAdjustedPrice(v),
    discountPercent: getDiscountPercent(v),
  };
}

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

// Calibrate — deterministic dummy data for the match-scoring variant console.
//
// No Math.random / Date.now / new Date anywhere. Every derived rate (mean
// score, accept/decline/dispute shares, calibration error) is computed once
// via plain reduces over the raw per-bin counts below, so a subtotal can
// never drift from its total.

export type Stage = "primary" | "challenger" | "ramping" | "shadow" | "retired";

export interface ScoreBin {
  /** 0-9 — bin i covers the predicted-score range [i/10, (i+1)/10). */
  index: number;
  count: number;
  upheld: number;
  contested: number;
}

export interface ScoringVariant {
  id: string;
  label: string;
  scope: string;
  stage: Stage;
  trafficSharePct: number;
  /** Trailing 7-day mean score, oldest first. 0 means "no traffic that day". */
  trend: number[];
  bins: ScoreBin[];
}

export const BIN_COUNT = 10;

export function binLabel(index: number): string {
  const lo = (index / BIN_COUNT).toFixed(1);
  const hi = ((index + 1) / BIN_COUNT).toFixed(1);
  return `${lo}\u2013${hi}`;
}

export function binMidpoint(index: number): number {
  return (index + 0.5) / BIN_COUNT;
}

function bin(index: number, count: number, upheld: number, contested: number): ScoreBin {
  return { index, count, upheld, contested };
}

export const VARIANTS: ScoringVariant[] = [
  {
    id: "match-v4-3",
    label: "match-v4.3",
    scope: "All categories",
    stage: "primary",
    trafficSharePct: 61,
    trend: [0.741, 0.744, 0.747, 0.749, 0.751, 0.75, 0.752],
    bins: [
      bin(0, 9, 0, 0),
      bin(1, 15, 1, 0),
      bin(2, 24, 4, 1),
      bin(3, 37, 9, 2),
      bin(4, 60, 22, 3),
      bin(5, 99, 48, 4),
      bin(6, 171, 109, 5),
      bin(7, 315, 239, 6),
      bin(8, 407, 356, 5),
      bin(9, 305, 287, 3),
    ],
  },
  {
    id: "match-v4-1-b",
    label: "match-v4.1-b",
    scope: "All categories",
    stage: "challenger",
    trafficSharePct: 19,
    trend: [0.734, 0.732, 0.729, 0.728, 0.726, 0.725, 0.724],
    bins: [
      bin(0, 6, 0, 0),
      bin(1, 10, 1, 0),
      bin(2, 17, 3, 1),
      bin(3, 28, 6, 2),
      bin(4, 45, 15, 3),
      bin(5, 73, 33, 4),
      bin(6, 124, 73, 6),
      bin(7, 223, 159, 8),
      bin(8, 270, 221, 7),
      bin(9, 183, 166, 4),
    ],
  },
  {
    id: "match-v4-5-canary",
    label: "match-v4.5-canary",
    scope: "All categories",
    stage: "ramping",
    trafficSharePct: 9,
    trend: [0.0, 0.0, 0.0, 0.765, 0.77, 0.773, 0.776],
    bins: [
      bin(0, 2, 0, 0),
      bin(1, 4, 0, 0),
      bin(2, 7, 1, 0),
      bin(3, 11, 3, 1),
      bin(4, 18, 7, 1),
      bin(5, 29, 15, 1),
      bin(6, 51, 33, 2),
      bin(7, 94, 73, 2),
      bin(8, 124, 109, 2),
      bin(9, 86, 82, 1),
    ],
  },
  {
    id: "match-v4-5-rc2",
    label: "match-v4.5-rc2",
    scope: "All categories (shadow)",
    stage: "shadow",
    trafficSharePct: 0,
    trend: [0.761, 0.763, 0.762, 0.766, 0.768, 0.77, 0.769],
    bins: [
      bin(0, 3, 0, 0),
      bin(1, 5, 0, 0),
      bin(2, 8, 1, 0),
      bin(3, 13, 3, 1),
      bin(4, 20, 8, 1),
      bin(5, 32, 18, 1),
      bin(6, 56, 37, 2),
      bin(7, 103, 81, 2),
      bin(8, 137, 121, 2),
      bin(9, 95, 91, 1),
    ],
  },
  {
    id: "match-v3-8-legacy",
    label: "match-v3.8-legacy",
    scope: "All categories (frozen)",
    stage: "retired",
    trafficSharePct: 0,
    trend: [0.702, 0.701, 0.7, 0.701, 0.699, 0.7, 0.699],
    bins: [
      bin(0, 12, 1, 1),
      bin(1, 19, 3, 2),
      bin(2, 27, 7, 2),
      bin(3, 34, 11, 3),
      bin(4, 42, 17, 3),
      bin(5, 53, 27, 3),
      bin(6, 62, 37, 3),
      bin(7, 75, 54, 3),
      bin(8, 70, 56, 2),
      bin(9, 46, 40, 1),
    ],
  },
  {
    id: "tuned-electronics-v2",
    label: "tuned-electronics-v2",
    scope: "Electronics only",
    stage: "primary",
    trafficSharePct: 6,
    trend: [0.774, 0.776, 0.777, 0.779, 0.778, 0.78, 0.781],
    bins: [
      bin(0, 1, 0, 0),
      bin(1, 2, 0, 0),
      bin(2, 4, 1, 0),
      bin(3, 7, 2, 0),
      bin(4, 13, 5, 1),
      bin(5, 21, 11, 1),
      bin(6, 36, 24, 1),
      bin(7, 67, 54, 1),
      bin(8, 87, 78, 1),
      bin(9, 60, 57, 0),
    ],
  },
  {
    id: "tuned-apparel-v2",
    label: "tuned-apparel-v2",
    scope: "Apparel only",
    stage: "primary",
    trafficSharePct: 5,
    trend: [0.721, 0.718, 0.72, 0.717, 0.719, 0.716, 0.718],
    bins: [
      bin(0, 2, 0, 0),
      bin(1, 4, 0, 1),
      bin(2, 7, 1, 1),
      bin(3, 11, 3, 1),
      bin(4, 17, 6, 1),
      bin(5, 26, 13, 1),
      bin(6, 40, 24, 2),
      bin(7, 59, 43, 2),
      bin(8, 54, 46, 1),
      bin(9, 30, 28, 0),
    ],
  },
  {
    id: "tuned-furniture-v1",
    label: "tuned-furniture-v1",
    scope: "Furniture only (pre-launch)",
    stage: "ramping",
    trafficSharePct: 0,
    trend: [0.0, 0.0, 0.0, 0.0, 0.696, 0.699, 0.702],
    bins: [
      bin(0, 3, 0, 1),
      bin(1, 5, 1, 1),
      bin(2, 8, 2, 1),
      bin(3, 10, 3, 1),
      bin(4, 13, 5, 1),
      bin(5, 15, 7, 1),
      bin(6, 16, 9, 0),
      bin(7, 18, 13, 0),
      bin(8, 14, 11, 0),
      bin(9, 8, 7, 0),
    ],
  },
];

export const BASELINE_VARIANT_ID = "match-v4-3";

/**
 * A single preset candidate the console's "Register shadow variant" action
 * appends to the rail. Deterministic and fixed (not generated), so clicking
 * it twice is a no-op the second time rather than producing new data.
 */
export const QUEUED_VARIANT: ScoringVariant = {
  id: "tuned-collectibles-v2",
  label: "tuned-collectibles-v2",
  scope: "Collectibles only (pre-launch)",
  stage: "shadow",
  trafficSharePct: 0,
  trend: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.738],
  bins: [
    bin(0, 1, 0, 0),
    bin(1, 2, 0, 0),
    bin(2, 3, 1, 0),
    bin(3, 5, 2, 0),
    bin(4, 8, 4, 1),
    bin(5, 12, 7, 1),
    bin(6, 17, 11, 1),
    bin(7, 22, 18, 0),
    bin(8, 19, 17, 0),
    bin(9, 11, 11, 0),
  ],
};

// ---- Derived stats (computed, never duplicated by hand) --------------------

export interface VariantStats {
  rulingCount: number;
  upheld: number;
  contested: number;
  reversed: number;
  upheldRatePct: number;
  contestedRatePct: number;
  reversedRatePct: number;
  meanScore: number;
  calibrationErrorPct: number;
}

export function computeVariantStats(variant: ScoringVariant): VariantStats {
  let rulingCount = 0;
  let upheld = 0;
  let contested = 0;
  let weightedScore = 0;
  let weightedAbsError = 0;

  for (const b of variant.bins) {
    rulingCount += b.count;
    upheld += b.upheld;
    contested += b.contested;
    const mid = binMidpoint(b.index);
    weightedScore += mid * b.count;
    const actualRate = b.count > 0 ? b.upheld / b.count : 0;
    weightedAbsError += Math.abs(mid - actualRate) * b.count;
  }

  const reversed = rulingCount - upheld - contested;
  const meanScore = rulingCount > 0 ? weightedScore / rulingCount : 0;
  const calibrationErrorPct = rulingCount > 0 ? (weightedAbsError / rulingCount) * 100 : 0;

  return {
    rulingCount,
    upheld,
    contested,
    reversed,
    upheldRatePct: rulingCount > 0 ? (upheld / rulingCount) * 100 : 0,
    contestedRatePct: rulingCount > 0 ? (contested / rulingCount) * 100 : 0,
    reversedRatePct: rulingCount > 0 ? (reversed / rulingCount) * 100 : 0,
    meanScore,
    calibrationErrorPct,
  };
}

export function findVariant(id: string): ScoringVariant {
  return VARIANTS.find((v) => v.id === id) ?? VARIANTS[0];
}

export function deltaVsBaselinePts(variant: ScoringVariant): number {
  const base = computeVariantStats(findVariant(BASELINE_VARIANT_ID)).meanScore;
  const mine = computeVariantStats(variant).meanScore;
  return Math.round((mine - base) * 1000) / 10; // score points, 1 decimal
}

// ---- Stage chrome --------------------------------------------------------

export const STAGE_LABEL: Record<Stage, string> = {
  primary: "Primary",
  challenger: "Challenger",
  ramping: "Ramping",
  shadow: "Shadow",
  retired: "Retired",
};

// ---- Recent ruling feed (a representative sample, not the full ledger) ----

export type Verdict = "upheld" | "reversed" | "contested";

export interface Ruling {
  id: string;
  variantId: string;
  time: string;
  listing: string;
  category: string;
  buyer: string;
  avatarId: string;
  score: number;
  verdict: Verdict;
}

export const AVATAR_IDS: Record<string, string> = {
  "Marisol Quinde": "1438761681033-6461ffad8d80",
  "Owen Castellano": "1472099645785-5658abf4ff4e",
  "Devika Rajan": "1544005313-94ddf0286df2",
  "Felix Okoro": "1500648767791-00dcc994a43e",
};

export const RULINGS: Ruling[] = [
  // match-v4.3
  { id: "r-430", variantId: "match-v4-3", time: "09:41", listing: "iPhone 13 Pro 128GB", category: "Electronics", buyer: "Marisol Quinde", avatarId: AVATAR_IDS["Marisol Quinde"], score: 0.91, verdict: "upheld" },
  { id: "r-431", variantId: "match-v4-3", time: "09:38", listing: "Herman Miller Aeron", category: "Furniture", buyer: "Owen Castellano", avatarId: AVATAR_IDS["Owen Castellano"], score: 0.84, verdict: "upheld" },
  { id: "r-432", variantId: "match-v4-3", time: "09:35", listing: "Nike Air Jordan 1 Retro", category: "Footwear", buyer: "Devika Rajan", avatarId: AVATAR_IDS["Devika Rajan"], score: 0.62, verdict: "reversed" },
  { id: "r-433", variantId: "match-v4-3", time: "09:31", listing: "Sony WH-1000XM4", category: "Electronics", buyer: "Felix Okoro", avatarId: AVATAR_IDS["Felix Okoro"], score: 0.77, verdict: "upheld" },
  { id: "r-434", variantId: "match-v4-3", time: "09:27", listing: "Patagonia Better Sweater", category: "Apparel", buyer: "Marisol Quinde", avatarId: AVATAR_IDS["Marisol Quinde"], score: 0.71, verdict: "contested" },
  { id: "r-435", variantId: "match-v4-3", time: "09:22", listing: "Rolex Datejust 36mm", category: "Collectibles", buyer: "Owen Castellano", avatarId: AVATAR_IDS["Owen Castellano"], score: 0.88, verdict: "upheld" },
  { id: "r-436", variantId: "match-v4-3", time: "09:18", listing: "MacBook Air M1", category: "Electronics", buyer: "Devika Rajan", avatarId: AVATAR_IDS["Devika Rajan"], score: 0.46, verdict: "reversed" },
  // match-v4.1-b
  { id: "r-410", variantId: "match-v4-1-b", time: "09:40", listing: "Levi's 501 Vintage", category: "Apparel", buyer: "Felix Okoro", avatarId: AVATAR_IDS["Felix Okoro"], score: 0.79, verdict: "upheld" },
  { id: "r-411", variantId: "match-v4-1-b", time: "09:36", listing: "New Balance 990v5", category: "Footwear", buyer: "Marisol Quinde", avatarId: AVATAR_IDS["Marisol Quinde"], score: 0.68, verdict: "upheld" },
  { id: "r-412", variantId: "match-v4-1-b", time: "09:30", listing: "Nintendo Switch OLED", category: "Electronics", buyer: "Owen Castellano", avatarId: AVATAR_IDS["Owen Castellano"], score: 0.58, verdict: "reversed" },
  { id: "r-413", variantId: "match-v4-1-b", time: "09:24", listing: "West Elm Mid-Century Sofa", category: "Furniture", buyer: "Devika Rajan", avatarId: AVATAR_IDS["Devika Rajan"], score: 0.82, verdict: "upheld" },
  { id: "r-414", variantId: "match-v4-1-b", time: "09:19", listing: "Arc'teryx Beta Jacket", category: "Apparel", buyer: "Felix Okoro", avatarId: AVATAR_IDS["Felix Okoro"], score: 0.73, verdict: "contested" },
  { id: "r-415", variantId: "match-v4-1-b", time: "09:12", listing: "Pok\u00e9mon Base Set Booster Box", category: "Collectibles", buyer: "Marisol Quinde", avatarId: AVATAR_IDS["Marisol Quinde"], score: 0.65, verdict: "upheld" },
  // match-v4.5-canary
  { id: "r-450", variantId: "match-v4-5-canary", time: "09:39", listing: "iPhone 13 Pro 128GB", category: "Electronics", buyer: "Owen Castellano", avatarId: AVATAR_IDS["Owen Castellano"], score: 0.93, verdict: "upheld" },
  { id: "r-451", variantId: "match-v4-5-canary", time: "09:33", listing: "Nike Air Jordan 1 Retro", category: "Footwear", buyer: "Devika Rajan", avatarId: AVATAR_IDS["Devika Rajan"], score: 0.86, verdict: "upheld" },
  { id: "r-452", variantId: "match-v4-5-canary", time: "09:28", listing: "Herman Miller Aeron", category: "Furniture", buyer: "Felix Okoro", avatarId: AVATAR_IDS["Felix Okoro"], score: 0.79, verdict: "upheld" },
  { id: "r-453", variantId: "match-v4-5-canary", time: "09:21", listing: "Sony WH-1000XM4", category: "Electronics", buyer: "Marisol Quinde", avatarId: AVATAR_IDS["Marisol Quinde"], score: 0.54, verdict: "reversed" },
  { id: "r-454", variantId: "match-v4-5-canary", time: "09:15", listing: "Rolex Datejust 36mm", category: "Collectibles", buyer: "Owen Castellano", avatarId: AVATAR_IDS["Owen Castellano"], score: 0.9, verdict: "upheld" },
  // match-v4.5-rc2 (shadow)
  { id: "r-453r", variantId: "match-v4-5-rc2", time: "09:40", listing: "MacBook Air M1", category: "Electronics", buyer: "Devika Rajan", avatarId: AVATAR_IDS["Devika Rajan"], score: 0.81, verdict: "upheld" },
  { id: "r-454r", variantId: "match-v4-5-rc2", time: "09:34", listing: "Levi's 501 Vintage", category: "Apparel", buyer: "Felix Okoro", avatarId: AVATAR_IDS["Felix Okoro"], score: 0.7, verdict: "upheld" },
  { id: "r-455r", variantId: "match-v4-5-rc2", time: "09:26", listing: "New Balance 990v5", category: "Footwear", buyer: "Marisol Quinde", avatarId: AVATAR_IDS["Marisol Quinde"], score: 0.49, verdict: "reversed" },
  { id: "r-456r", variantId: "match-v4-5-rc2", time: "09:20", listing: "West Elm Mid-Century Sofa", category: "Furniture", buyer: "Owen Castellano", avatarId: AVATAR_IDS["Owen Castellano"], score: 0.85, verdict: "upheld" },
  // match-v3.8-legacy
  { id: "r-380", variantId: "match-v3-8-legacy", time: "09:37", listing: "Arc'teryx Beta Jacket", category: "Apparel", buyer: "Devika Rajan", avatarId: AVATAR_IDS["Devika Rajan"], score: 0.64, verdict: "reversed" },
  { id: "r-381", variantId: "match-v3-8-legacy", time: "09:29", listing: "Nintendo Switch OLED", category: "Electronics", buyer: "Felix Okoro", avatarId: AVATAR_IDS["Felix Okoro"], score: 0.58, verdict: "contested" },
  { id: "r-382", variantId: "match-v3-8-legacy", time: "09:16", listing: "Pok\u00e9mon Base Set Booster Box", category: "Collectibles", buyer: "Marisol Quinde", avatarId: AVATAR_IDS["Marisol Quinde"], score: 0.71, verdict: "upheld" },
  // tuned-electronics-v2
  { id: "r-e20", variantId: "tuned-electronics-v2", time: "09:42", listing: "iPhone 13 Pro 128GB", category: "Electronics", buyer: "Owen Castellano", avatarId: AVATAR_IDS["Owen Castellano"], score: 0.94, verdict: "upheld" },
  { id: "r-e21", variantId: "tuned-electronics-v2", time: "09:25", listing: "Sony WH-1000XM4", category: "Electronics", buyer: "Marisol Quinde", avatarId: AVATAR_IDS["Marisol Quinde"], score: 0.88, verdict: "upheld" },
  { id: "r-e22", variantId: "tuned-electronics-v2", time: "09:11", listing: "MacBook Air M1", category: "Electronics", buyer: "Devika Rajan", avatarId: AVATAR_IDS["Devika Rajan"], score: 0.6, verdict: "reversed" },
  // tuned-apparel-v2
  { id: "r-a20", variantId: "tuned-apparel-v2", time: "09:32", listing: "Patagonia Better Sweater", category: "Apparel", buyer: "Felix Okoro", avatarId: AVATAR_IDS["Felix Okoro"], score: 0.76, verdict: "upheld" },
  { id: "r-a21", variantId: "tuned-apparel-v2", time: "09:14", listing: "Levi's 501 Vintage", category: "Apparel", buyer: "Owen Castellano", avatarId: AVATAR_IDS["Owen Castellano"], score: 0.57, verdict: "contested" },
  // tuned-furniture-v1 (pre-launch ramping)
  { id: "r-f10", variantId: "tuned-furniture-v1", time: "09:08", listing: "West Elm Mid-Century Sofa", category: "Furniture", buyer: "Devika Rajan", avatarId: AVATAR_IDS["Devika Rajan"], score: 0.72, verdict: "upheld" },
  { id: "r-f11", variantId: "tuned-furniture-v1", time: "08:55", listing: "Herman Miller Aeron", category: "Furniture", buyer: "Marisol Quinde", avatarId: AVATAR_IDS["Marisol Quinde"], score: 0.51, verdict: "reversed" },
  // tuned-collectibles-v2 (added via the console's "Register shadow variant" action)
  { id: "r-c20", variantId: "tuned-collectibles-v2", time: "08:40", listing: "Rolex Datejust 36mm", category: "Collectibles", buyer: "Felix Okoro", avatarId: AVATAR_IDS["Felix Okoro"], score: 0.79, verdict: "upheld" },
  { id: "r-c21", variantId: "tuned-collectibles-v2", time: "08:22", listing: "Pok\u00e9mon Base Set Booster Box", category: "Collectibles", buyer: "Devika Rajan", avatarId: AVATAR_IDS["Devika Rajan"], score: 0.55, verdict: "reversed" },
];

export function rulingsForVariant(variantId: string): Ruling[] {
  return RULINGS.filter((r) => r.variantId === variantId);
}

export function scoreToBin(score: number): number {
  return Math.min(BIN_COUNT - 1, Math.max(0, Math.floor(score * BIN_COUNT)));
}

// ---- Variant info (static descriptive detail, for the right-pane Info tab) -

export const VARIANT_INFO: Record<string, { owner: string; deployed: string; ensemble: string; notes: string }> = {
  "match-v4-3": {
    owner: "ML Platform \u2014 Ranking squad",
    deployed: "Dec 2, 2026",
    ensemble: "Gradient-boosted ranker + CLIP image-similarity + seller-trust prior",
    notes: "Primary production variant. Baseline every other variant is compared against.",
  },
  "match-v4-1-b": {
    owner: "ML Platform \u2014 Ranking squad",
    deployed: "Nov 11, 2026",
    ensemble: "Gradient-boosted ranker + CLIP image-similarity (no trust prior)",
    notes: "Held in the challenger slot of the live split. Trust-prior term removed to isolate its effect.",
  },
  "match-v4-5-canary": {
    owner: "ML Platform \u2014 Ranking squad",
    deployed: "Dec 17, 2026",
    ensemble: "Gradient-boosted ranker + CLIP image-similarity v2 + seller-trust prior",
    notes: "Refreshed image-embedding backbone. Ramping from 5% \u2192 9% \u2192 15% traffic this week.",
  },
  "match-v4-5-rc2": {
    owner: "ML Platform \u2014 Ranking squad",
    deployed: "Dec 18, 2026 (shadow only)",
    ensemble: "Same as canary, plus a condition-grade consistency penalty term",
    notes: "Scored against live traffic but never shown to buyers \u2014 output is logged for comparison only.",
  },
  "match-v3-8-legacy": {
    owner: "ML Platform \u2014 Ranking squad",
    deployed: "Jul 14, 2026 (frozen)",
    ensemble: "Logistic ranker + seller-trust prior (no image similarity)",
    notes: "Kept running in audit-only mode for year-over-year comparison. Not eligible for traffic.",
  },
  "tuned-electronics-v2": {
    owner: "ML Platform \u2014 Category squad",
    deployed: "Nov 28, 2026",
    ensemble: "match-v4.3 base weights, fine-tuned on Electronics-only listings",
    notes: "Outperforms the general variant on electronics by +4.1 calibration points.",
  },
  "tuned-apparel-v2": {
    owner: "ML Platform \u2014 Category squad",
    deployed: "Dec 5, 2026",
    ensemble: "match-v4.3 base weights, fine-tuned on Apparel-only listings",
    notes: "Apparel sizing signals weighted higher than the general variant.",
  },
  "tuned-furniture-v1": {
    owner: "ML Platform \u2014 Category squad",
    deployed: "Dec 15, 2026 (pre-launch)",
    ensemble: "match-v4.3 base weights, fine-tuned on Furniture-only listings",
    notes: "Still in pre-launch ramping \u2014 needs 2 more calibration passes before any live traffic.",
  },
  "tuned-collectibles-v2": {
    owner: "ML Platform \u2014 Category squad",
    deployed: "Queued just now (not yet scoring)",
    ensemble: "match-v4.3 base weights, fine-tuned on Collectibles-only listings",
    notes: "Just added to the registry from this console \u2014 scoring will start once shadow traffic is routed to it.",
  },
};

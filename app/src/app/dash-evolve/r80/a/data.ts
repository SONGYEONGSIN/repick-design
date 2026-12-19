// Arbiter — deterministic dummy data for the match-model console.
//
// Nothing here uses Math.random/Date.now/new Date. Every derived number (mean
// score, accept/decline/dispute rates, calibration error) is computed from the
// raw per-bucket counts below via plain reduces, so a subtotal can never drift
// from its total — there is exactly one place each number is allowed to be
// written down, and everything else reads it back out.

export type ModelStatus = "live" | "live-b" | "canary" | "shadow" | "deprecated";

export interface BucketStat {
  /** 0-9, score bucket index: bucket i covers [i/10, (i+1)/10). */
  index: number;
  count: number;
  accepted: number;
  disputed: number;
}

export interface ModelEntity {
  id: string;
  label: string;
  scope: string;
  status: ModelStatus;
  trafficSharePct: number;
  /** Trailing 7-day mean score, oldest first. */
  sparkline: number[];
  buckets: BucketStat[];
}

export const BUCKET_COUNT = 10;

export function bucketLabel(index: number): string {
  const lo = (index / BUCKET_COUNT).toFixed(1);
  const hi = ((index + 1) / BUCKET_COUNT).toFixed(1);
  return `${lo}\u2013${hi}`;
}

export function bucketMidpoint(index: number): number {
  return (index + 0.5) / BUCKET_COUNT;
}

function bucket(index: number, count: number, accepted: number, disputed: number): BucketStat {
  return { index, count, accepted, disputed };
}

export const MODELS: ModelEntity[] = [
  {
    id: "match-v4-3",
    label: "match-v4.3",
    scope: "All categories",
    status: "live",
    trafficSharePct: 62,
    sparkline: [0.74, 0.745, 0.748, 0.75, 0.752, 0.751, 0.753],
    buckets: [
      bucket(0, 8, 0, 0),
      bucket(1, 14, 1, 0),
      bucket(2, 22, 4, 1),
      bucket(3, 35, 9, 2),
      bucket(4, 58, 21, 3),
      bucket(5, 96, 47, 4),
      bucket(6, 168, 107, 5),
      bucket(7, 312, 237, 6),
      bucket(8, 404, 354, 5),
      bucket(9, 303, 285, 3),
    ],
  },
  {
    id: "match-v4-2",
    label: "match-v4.2",
    scope: "All categories",
    status: "live-b",
    trafficSharePct: 18,
    sparkline: [0.736, 0.734, 0.731, 0.73, 0.728, 0.727, 0.726],
    buckets: [
      bucket(0, 5, 0, 0),
      bucket(1, 9, 1, 0),
      bucket(2, 16, 3, 1),
      bucket(3, 27, 6, 2),
      bucket(4, 44, 14, 3),
      bucket(5, 71, 32, 4),
      bucket(6, 122, 72, 6),
      bucket(7, 221, 157, 8),
      bucket(8, 268, 219, 7),
      bucket(9, 181, 164, 4),
    ],
  },
  {
    id: "match-v4-4-canary",
    label: "match-v4.4-canary",
    scope: "All categories",
    status: "canary",
    trafficSharePct: 8,
    sparkline: [0.0, 0.0, 0.0, 0.762, 0.768, 0.771, 0.774],
    buckets: [
      bucket(0, 2, 0, 0),
      bucket(1, 3, 0, 0),
      bucket(2, 6, 1, 0),
      bucket(3, 10, 3, 1),
      bucket(4, 17, 7, 1),
      bucket(5, 28, 15, 1),
      bucket(6, 49, 32, 2),
      bucket(7, 92, 71, 2),
      bucket(8, 121, 107, 2),
      bucket(9, 84, 80, 1),
    ],
  },
  {
    id: "match-v4-4-rc3",
    label: "match-v4.4-rc3",
    scope: "All categories (shadow)",
    status: "shadow",
    trafficSharePct: 0,
    sparkline: [0.758, 0.761, 0.759, 0.763, 0.765, 0.767, 0.766],
    buckets: [
      bucket(0, 3, 0, 0),
      bucket(1, 4, 0, 0),
      bucket(2, 7, 1, 0),
      bucket(3, 12, 3, 1),
      bucket(4, 19, 8, 1),
      bucket(5, 31, 17, 1),
      bucket(6, 54, 36, 2),
      bucket(7, 101, 79, 2),
      bucket(8, 134, 119, 2),
      bucket(9, 93, 89, 1),
    ],
  },
  {
    id: "match-v3-9-legacy",
    label: "match-v3.9-legacy",
    scope: "All categories (frozen)",
    status: "deprecated",
    trafficSharePct: 0,
    sparkline: [0.706, 0.705, 0.704, 0.705, 0.703, 0.704, 0.703],
    buckets: [
      bucket(0, 11, 1, 1),
      bucket(1, 18, 3, 2),
      bucket(2, 26, 7, 2),
      bucket(3, 33, 11, 3),
      bucket(4, 41, 17, 3),
      bucket(5, 52, 27, 3),
      bucket(6, 61, 37, 3),
      bucket(7, 74, 54, 3),
      bucket(8, 69, 56, 2),
      bucket(9, 45, 40, 1),
    ],
  },
  {
    id: "tuned-electronics-v1",
    label: "tuned-electronics-v1",
    scope: "Electronics only",
    status: "live",
    trafficSharePct: 7,
    sparkline: [0.771, 0.773, 0.774, 0.776, 0.775, 0.777, 0.778],
    buckets: [
      bucket(0, 1, 0, 0),
      bucket(1, 2, 0, 0),
      bucket(2, 4, 1, 0),
      bucket(3, 7, 2, 0),
      bucket(4, 12, 5, 1),
      bucket(5, 20, 11, 1),
      bucket(6, 35, 24, 1),
      bucket(7, 66, 54, 1),
      bucket(8, 86, 78, 1),
      bucket(9, 59, 57, 0),
    ],
  },
  {
    id: "tuned-apparel-v1",
    label: "tuned-apparel-v1",
    scope: "Apparel only",
    status: "live",
    trafficSharePct: 5,
    sparkline: [0.718, 0.715, 0.717, 0.714, 0.716, 0.713, 0.715],
    buckets: [
      bucket(0, 2, 0, 0),
      bucket(1, 4, 0, 1),
      bucket(2, 7, 1, 1),
      bucket(3, 11, 3, 1),
      bucket(4, 17, 6, 1),
      bucket(5, 26, 13, 1),
      bucket(6, 40, 24, 2),
      bucket(7, 59, 43, 2),
      bucket(8, 54, 46, 1),
      bucket(9, 30, 28, 0),
    ],
  },
  {
    id: "tuned-furniture-v1",
    label: "tuned-furniture-v1",
    scope: "Furniture only (pre-launch)",
    status: "canary",
    trafficSharePct: 0,
    sparkline: [0.0, 0.0, 0.0, 0.0, 0.694, 0.698, 0.701],
    buckets: [
      bucket(0, 3, 0, 1),
      bucket(1, 5, 1, 1),
      bucket(2, 8, 2, 1),
      bucket(3, 10, 3, 1),
      bucket(4, 13, 5, 1),
      bucket(5, 15, 7, 1),
      bucket(6, 16, 9, 0),
      bucket(7, 18, 13, 0),
      bucket(8, 14, 11, 0),
      bucket(9, 8, 7, 0),
    ],
  },
];

export const BASELINE_MODEL_ID = "match-v4-3";

/**
 * A single preset candidate the console's "New shadow variant" action appends
 * to the rail. Deterministic and fixed (not generated), so clicking it twice
 * is a no-op the second time rather than producing new data.
 */
export const EXTRA_CANDIDATE_MODEL: ModelEntity = {
  id: "tuned-collectibles-v1",
  label: "tuned-collectibles-v1",
  scope: "Collectibles only (pre-launch)",
  status: "shadow",
  trafficSharePct: 0,
  sparkline: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.741],
  buckets: [
    bucket(0, 1, 0, 0),
    bucket(1, 2, 0, 0),
    bucket(2, 3, 1, 0),
    bucket(3, 5, 2, 0),
    bucket(4, 8, 4, 1),
    bucket(5, 12, 7, 1),
    bucket(6, 17, 11, 1),
    bucket(7, 22, 18, 0),
    bucket(8, 19, 17, 0),
    bucket(9, 11, 11, 0),
  ],
};

// ---- Derived stats (computed, never duplicated by hand) --------------------

export interface ModelStats {
  decisionCount: number;
  accepted: number;
  disputed: number;
  declined: number;
  acceptRatePct: number;
  disputeRatePct: number;
  declineRatePct: number;
  meanScore: number;
  calibrationErrorPct: number;
}

export function computeModelStats(model: ModelEntity): ModelStats {
  let decisionCount = 0;
  let accepted = 0;
  let disputed = 0;
  let weightedScore = 0;
  let weightedAbsError = 0;

  for (const b of model.buckets) {
    decisionCount += b.count;
    accepted += b.accepted;
    disputed += b.disputed;
    const mid = bucketMidpoint(b.index);
    weightedScore += mid * b.count;
    const actualRate = b.count > 0 ? b.accepted / b.count : 0;
    weightedAbsError += Math.abs(mid - actualRate) * b.count;
  }

  const declined = decisionCount - accepted - disputed;
  const meanScore = decisionCount > 0 ? weightedScore / decisionCount : 0;
  const calibrationErrorPct = decisionCount > 0 ? (weightedAbsError / decisionCount) * 100 : 0;

  return {
    decisionCount,
    accepted,
    disputed,
    declined,
    acceptRatePct: decisionCount > 0 ? (accepted / decisionCount) * 100 : 0,
    disputeRatePct: decisionCount > 0 ? (disputed / decisionCount) * 100 : 0,
    declineRatePct: decisionCount > 0 ? (declined / decisionCount) * 100 : 0,
    meanScore,
    calibrationErrorPct,
  };
}

export function findModel(id: string): ModelEntity {
  return MODELS.find((m) => m.id === id) ?? MODELS[0];
}

export function deltaVsBaselinePts(model: ModelEntity): number {
  const base = computeModelStats(findModel(BASELINE_MODEL_ID)).meanScore;
  const mine = computeModelStats(model).meanScore;
  return Math.round((mine - base) * 1000) / 10; // score points, 1 decimal
}

// ---- Status chrome -----------------------------------------------------

export const STATUS_LABEL: Record<ModelStatus, string> = {
  live: "Live",
  "live-b": "Live \u2014 B slot",
  canary: "Canary",
  shadow: "Shadow",
  deprecated: "Deprecated",
};

// ---- Recent decision feed (a representative sample, not the full ledger) ---

export type Outcome = "accepted" | "declined" | "disputed";

export interface Decision {
  id: string;
  modelId: string;
  time: string;
  listing: string;
  category: string;
  buyer: string;
  avatarId: string;
  score: number;
  outcome: Outcome;
}

export const AVATAR_IDS: Record<string, string> = {
  "Nora Fenwick": "1438761681033-6461ffad8d80",
  "Theo Marchetti": "1472099645785-5658abf4ff4e",
  "Priya Natarajan": "1544005313-94ddf0286df2",
  "Elias Voss": "1500648767791-00dcc994a43e",
};

export const DECISIONS: Decision[] = [
  // match-v4.3
  { id: "d-430", modelId: "match-v4-3", time: "09:41", listing: "iPhone 13 Pro 128GB", category: "Electronics", buyer: "Nora Fenwick", avatarId: AVATAR_IDS["Nora Fenwick"], score: 0.91, outcome: "accepted" },
  { id: "d-431", modelId: "match-v4-3", time: "09:38", listing: "Herman Miller Aeron", category: "Furniture", buyer: "Theo Marchetti", avatarId: AVATAR_IDS["Theo Marchetti"], score: 0.84, outcome: "accepted" },
  { id: "d-432", modelId: "match-v4-3", time: "09:35", listing: "Nike Air Jordan 1 Retro", category: "Footwear", buyer: "Priya Natarajan", avatarId: AVATAR_IDS["Priya Natarajan"], score: 0.62, outcome: "declined" },
  { id: "d-433", modelId: "match-v4-3", time: "09:31", listing: "Sony WH-1000XM4", category: "Electronics", buyer: "Elias Voss", avatarId: AVATAR_IDS["Elias Voss"], score: 0.77, outcome: "accepted" },
  { id: "d-434", modelId: "match-v4-3", time: "09:27", listing: "Patagonia Better Sweater", category: "Apparel", buyer: "Nora Fenwick", avatarId: AVATAR_IDS["Nora Fenwick"], score: 0.71, outcome: "disputed" },
  { id: "d-435", modelId: "match-v4-3", time: "09:22", listing: "Rolex Datejust 36mm", category: "Collectibles", buyer: "Theo Marchetti", avatarId: AVATAR_IDS["Theo Marchetti"], score: 0.88, outcome: "accepted" },
  { id: "d-436", modelId: "match-v4-3", time: "09:18", listing: "MacBook Air M1", category: "Electronics", buyer: "Priya Natarajan", avatarId: AVATAR_IDS["Priya Natarajan"], score: 0.46, outcome: "declined" },
  // match-v4.2
  { id: "d-420", modelId: "match-v4-2", time: "09:40", listing: "Levi's 501 Vintage", category: "Apparel", buyer: "Elias Voss", avatarId: AVATAR_IDS["Elias Voss"], score: 0.79, outcome: "accepted" },
  { id: "d-421", modelId: "match-v4-2", time: "09:36", listing: "New Balance 990v5", category: "Footwear", buyer: "Nora Fenwick", avatarId: AVATAR_IDS["Nora Fenwick"], score: 0.68, outcome: "accepted" },
  { id: "d-422", modelId: "match-v4-2", time: "09:30", listing: "Nintendo Switch OLED", category: "Electronics", buyer: "Theo Marchetti", avatarId: AVATAR_IDS["Theo Marchetti"], score: 0.58, outcome: "declined" },
  { id: "d-423", modelId: "match-v4-2", time: "09:24", listing: "West Elm Mid-Century Sofa", category: "Furniture", buyer: "Priya Natarajan", avatarId: AVATAR_IDS["Priya Natarajan"], score: 0.82, outcome: "accepted" },
  { id: "d-424", modelId: "match-v4-2", time: "09:19", listing: "Arc'teryx Beta Jacket", category: "Apparel", buyer: "Elias Voss", avatarId: AVATAR_IDS["Elias Voss"], score: 0.73, outcome: "disputed" },
  { id: "d-425", modelId: "match-v4-2", time: "09:12", listing: "Pok\u00e9mon Base Set Booster Box", category: "Collectibles", buyer: "Nora Fenwick", avatarId: AVATAR_IDS["Nora Fenwick"], score: 0.65, outcome: "accepted" },
  // match-v4.4-canary
  { id: "d-440", modelId: "match-v4-4-canary", time: "09:39", listing: "iPhone 13 Pro 128GB", category: "Electronics", buyer: "Theo Marchetti", avatarId: AVATAR_IDS["Theo Marchetti"], score: 0.93, outcome: "accepted" },
  { id: "d-441", modelId: "match-v4-4-canary", time: "09:33", listing: "Nike Air Jordan 1 Retro", category: "Footwear", buyer: "Priya Natarajan", avatarId: AVATAR_IDS["Priya Natarajan"], score: 0.86, outcome: "accepted" },
  { id: "d-442", modelId: "match-v4-4-canary", time: "09:28", listing: "Herman Miller Aeron", category: "Furniture", buyer: "Elias Voss", avatarId: AVATAR_IDS["Elias Voss"], score: 0.79, outcome: "accepted" },
  { id: "d-443", modelId: "match-v4-4-canary", time: "09:21", listing: "Sony WH-1000XM4", category: "Electronics", buyer: "Nora Fenwick", avatarId: AVATAR_IDS["Nora Fenwick"], score: 0.54, outcome: "declined" },
  { id: "d-444", modelId: "match-v4-4-canary", time: "09:15", listing: "Rolex Datejust 36mm", category: "Collectibles", buyer: "Theo Marchetti", avatarId: AVATAR_IDS["Theo Marchetti"], score: 0.9, outcome: "accepted" },
  // match-v4.4-rc3 (shadow)
  { id: "d-443r", modelId: "match-v4-4-rc3", time: "09:40", listing: "MacBook Air M1", category: "Electronics", buyer: "Priya Natarajan", avatarId: AVATAR_IDS["Priya Natarajan"], score: 0.81, outcome: "accepted" },
  { id: "d-444r", modelId: "match-v4-4-rc3", time: "09:34", listing: "Levi's 501 Vintage", category: "Apparel", buyer: "Elias Voss", avatarId: AVATAR_IDS["Elias Voss"], score: 0.7, outcome: "accepted" },
  { id: "d-445r", modelId: "match-v4-4-rc3", time: "09:26", listing: "New Balance 990v5", category: "Footwear", buyer: "Nora Fenwick", avatarId: AVATAR_IDS["Nora Fenwick"], score: 0.49, outcome: "declined" },
  { id: "d-446r", modelId: "match-v4-4-rc3", time: "09:20", listing: "West Elm Mid-Century Sofa", category: "Furniture", buyer: "Theo Marchetti", avatarId: AVATAR_IDS["Theo Marchetti"], score: 0.85, outcome: "accepted" },
  // match-v3.9-legacy
  { id: "d-390", modelId: "match-v3-9-legacy", time: "09:37", listing: "Arc'teryx Beta Jacket", category: "Apparel", buyer: "Priya Natarajan", avatarId: AVATAR_IDS["Priya Natarajan"], score: 0.64, outcome: "declined" },
  { id: "d-391", modelId: "match-v3-9-legacy", time: "09:29", listing: "Nintendo Switch OLED", category: "Electronics", buyer: "Elias Voss", avatarId: AVATAR_IDS["Elias Voss"], score: 0.58, outcome: "disputed" },
  { id: "d-392", modelId: "match-v3-9-legacy", time: "09:16", listing: "Pok\u00e9mon Base Set Booster Box", category: "Collectibles", buyer: "Nora Fenwick", avatarId: AVATAR_IDS["Nora Fenwick"], score: 0.71, outcome: "accepted" },
  // tuned-electronics-v1
  { id: "d-e10", modelId: "tuned-electronics-v1", time: "09:42", listing: "iPhone 13 Pro 128GB", category: "Electronics", buyer: "Theo Marchetti", avatarId: AVATAR_IDS["Theo Marchetti"], score: 0.94, outcome: "accepted" },
  { id: "d-e11", modelId: "tuned-electronics-v1", time: "09:25", listing: "Sony WH-1000XM4", category: "Electronics", buyer: "Nora Fenwick", avatarId: AVATAR_IDS["Nora Fenwick"], score: 0.88, outcome: "accepted" },
  { id: "d-e12", modelId: "tuned-electronics-v1", time: "09:11", listing: "MacBook Air M1", category: "Electronics", buyer: "Priya Natarajan", avatarId: AVATAR_IDS["Priya Natarajan"], score: 0.6, outcome: "declined" },
  // tuned-apparel-v1
  { id: "d-a10", modelId: "tuned-apparel-v1", time: "09:32", listing: "Patagonia Better Sweater", category: "Apparel", buyer: "Elias Voss", avatarId: AVATAR_IDS["Elias Voss"], score: 0.76, outcome: "accepted" },
  { id: "d-a11", modelId: "tuned-apparel-v1", time: "09:14", listing: "Levi's 501 Vintage", category: "Apparel", buyer: "Theo Marchetti", avatarId: AVATAR_IDS["Theo Marchetti"], score: 0.57, outcome: "disputed" },
  // tuned-furniture-v1 (pre-launch canary)
  { id: "d-f10", modelId: "tuned-furniture-v1", time: "09:08", listing: "West Elm Mid-Century Sofa", category: "Furniture", buyer: "Priya Natarajan", avatarId: AVATAR_IDS["Priya Natarajan"], score: 0.72, outcome: "accepted" },
  { id: "d-f11", modelId: "tuned-furniture-v1", time: "08:55", listing: "Herman Miller Aeron", category: "Furniture", buyer: "Nora Fenwick", avatarId: AVATAR_IDS["Nora Fenwick"], score: 0.51, outcome: "declined" },
  // tuned-collectibles-v1 (added via the console's "New shadow variant" action)
  { id: "d-c10", modelId: "tuned-collectibles-v1", time: "08:40", listing: "Rolex Datejust 36mm", category: "Collectibles", buyer: "Elias Voss", avatarId: AVATAR_IDS["Elias Voss"], score: 0.79, outcome: "accepted" },
  { id: "d-c11", modelId: "tuned-collectibles-v1", time: "08:22", listing: "Pok\u00e9mon Base Set Booster Box", category: "Collectibles", buyer: "Priya Natarajan", avatarId: AVATAR_IDS["Priya Natarajan"], score: 0.55, outcome: "declined" },
];

export function decisionsForModel(modelId: string): Decision[] {
  return DECISIONS.filter((d) => d.modelId === modelId);
}

export function scoreToBucket(score: number): number {
  return Math.min(BUCKET_COUNT - 1, Math.max(0, Math.floor(score * BUCKET_COUNT)));
}

// ---- Model info (static descriptive detail, for the right-pane Info tab) --

export const MODEL_INFO: Record<string, { owner: string; deployed: string; ensemble: string; notes: string }> = {
  "match-v4-3": {
    owner: "ML Platform \u2014 Ranking squad",
    deployed: "Dec 2, 2026",
    ensemble: "Gradient-boosted ranker + CLIP image-similarity + seller-trust prior",
    notes: "Primary production model. Baseline all other variants are compared against.",
  },
  "match-v4-2": {
    owner: "ML Platform \u2014 Ranking squad",
    deployed: "Nov 11, 2026",
    ensemble: "Gradient-boosted ranker + CLIP image-similarity (no trust prior)",
    notes: "Held in the B slot of the live A/B split. Trust-prior term removed to isolate its effect.",
  },
  "match-v4-4-canary": {
    owner: "ML Platform \u2014 Ranking squad",
    deployed: "Dec 17, 2026",
    ensemble: "Gradient-boosted ranker + CLIP image-similarity v2 + seller-trust prior",
    notes: "Refreshed image-embedding backbone. Ramping from 5% \u2192 8% \u2192 15% traffic this week.",
  },
  "match-v4-4-rc3": {
    owner: "ML Platform \u2014 Ranking squad",
    deployed: "Dec 18, 2026 (shadow only)",
    ensemble: "Same as canary, plus a condition-grade consistency penalty term",
    notes: "Scored against live traffic but never shown to buyers \u2014 output is logged for comparison only.",
  },
  "match-v3-9-legacy": {
    owner: "ML Platform \u2014 Ranking squad",
    deployed: "Jul 14, 2026 (frozen)",
    ensemble: "Logistic ranker + seller-trust prior (no image similarity)",
    notes: "Kept running in audit-only mode for year-over-year comparison. Not eligible for traffic.",
  },
  "tuned-electronics-v1": {
    owner: "ML Platform \u2014 Category squad",
    deployed: "Nov 28, 2026",
    ensemble: "match-v4.3 base weights, fine-tuned on Electronics-only listings",
    notes: "Outperforms the general model on electronics by +4.1 calibration points.",
  },
  "tuned-apparel-v1": {
    owner: "ML Platform \u2014 Category squad",
    deployed: "Dec 5, 2026",
    ensemble: "match-v4.3 base weights, fine-tuned on Apparel-only listings",
    notes: "Apparel sizing signals weighted higher than the general model.",
  },
  "tuned-furniture-v1": {
    owner: "ML Platform \u2014 Category squad",
    deployed: "Dec 15, 2026 (pre-launch)",
    ensemble: "match-v4.3 base weights, fine-tuned on Furniture-only listings",
    notes: "Still in pre-launch canary \u2014 needs 2 more calibration passes before any live traffic.",
  },
  "tuned-collectibles-v1": {
    owner: "ML Platform \u2014 Category squad",
    deployed: "Queued just now (not yet scoring)",
    ensemble: "match-v4.3 base weights, fine-tuned on Collectibles-only listings",
    notes: "Just added to the registry from this console \u2014 scoring will start once shadow traffic is routed to it.",
  },
};

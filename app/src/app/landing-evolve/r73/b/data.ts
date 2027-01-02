/**
 * Deterministic dummy data for candidate r73/b. Nothing in this file calls Math.random, Date.now,
 * or `new Date()` — every number below is a constant I chose by hand, documented in the concept
 * note under "브리프에 없던 것" wherever the brief left the value up to me. The two comparison
 * listings (ORBIT and HAVEN) are shared between the hero teaser cards and the drag-to-resize panel
 * in the value section, so the "proof" a visitor sees in the hero is literally the same record the
 * slider later tears open — not a second, unrelated set of numbers.
 */

export type ConditionGrade = "Mint" | "Like New" | "Excellent" | "Good" | "Fair";

export type FactorKey = "price" | "condition" | "verification" | "aiMatch";

export const FACTOR_ORDER: readonly FactorKey[] = ["price", "condition", "verification", "aiMatch"];

export const FACTOR_LABEL: Record<FactorKey, string> = {
  price: "Price & discount",
  condition: "Condition breakdown",
  verification: "Verification history",
  aiMatch: "AI match reasoning",
};

export interface ConditionSubscore {
  label: string;
  score: number;
  max: number;
}

export interface VerificationEvent {
  label: string;
  detail: string;
}

export interface ComparisonListing {
  id: "a" | "b";
  name: string;
  category: string;
  originalPrice: number;
  resalePrice: number;
  matchScore: number;
  conditionGrade: ConditionGrade;
  conditionSubscores: ConditionSubscore[];
  verification: VerificationEvent[];
  matchTags: string[];
  /** Editorial point allocation per factor, out of 25 each — see concept note for how these were set. */
  points: Record<FactorKey, number>;
}

export function discountPercent(listing: Pick<ComparisonListing, "originalPrice" | "resalePrice">): number {
  return Math.round((1 - listing.resalePrice / listing.originalPrice) * 100);
}

export function conditionIndex(listing: Pick<ComparisonListing, "conditionSubscores">): number {
  const total = listing.conditionSubscores.reduce((sum, s) => sum + s.score, 0);
  const max = listing.conditionSubscores.reduce((sum, s) => sum + s.max, 0);
  return Math.round((total / max) * 100);
}

export const LISTING_A: ComparisonListing = {
  id: "a",
  name: "Orbit X2 Mirrorless Kit",
  category: "Camera",
  originalPrice: 1899,
  resalePrice: 1101,
  matchScore: 91,
  conditionGrade: "Excellent",
  conditionSubscores: [
    { label: "Cosmetic", score: 9, max: 10 },
    { label: "Functional", score: 10, max: 10 },
    { label: "Battery health", score: 8, max: 10 },
  ],
  verification: [
    { label: "Seller identity verified", detail: "Government ID matched to account, cross-checked against 2 prior listings." },
    { label: "Diagnostic scan passed", detail: "47-point hardware scan completed, zero flagged components." },
    { label: "Physical inspection completed", detail: "On-site inspection by a repick-certified partner, photos cross-referenced to the listing." },
  ],
  matchTags: [
    "Fits your $1,200 budget cap",
    "Matches saved category: Mirrorless",
    "Similar to 2 items in your watchlist",
  ],
  points: { price: 22, condition: 19, verification: 20, aiMatch: 16 },
};

export const LISTING_B: ComparisonListing = {
  id: "b",
  name: "Haven M6 Mirrorless Kit",
  category: "Camera",
  originalPrice: 2199,
  resalePrice: 1825,
  matchScore: 88,
  conditionGrade: "Like New",
  conditionSubscores: [
    { label: "Cosmetic", score: 10, max: 10 },
    { label: "Functional", score: 10, max: 10 },
    { label: "Battery health", score: 9, max: 10 },
  ],
  verification: [
    { label: "Seller identity verified", detail: "Government ID and business registration matched to account." },
    { label: "Diagnostic scan passed", detail: "52-point hardware scan completed, zero flagged components." },
    { label: "Physical inspection completed", detail: "On-site inspection by a repick-certified partner, serial number confirmed." },
    { label: "Return window honored", detail: "Prior buyer completed a 14-day return window with no dispute filed." },
  ],
  matchTags: [
    "Closest match to your \u201CLike New or better\u201D filter",
    "Matches saved category: Mirrorless",
    "Verified seller you've bought from before",
    "Ships from your preferred region",
  ],
  points: { price: 17, condition: 23, verification: 21, aiMatch: 21 },
};

/** Which detail tier a panel has earned, purely as a function of how much width it currently holds. */
export function tierForWidth(widthPercent: number): 1 | 2 | 3 | 4 {
  if (widthPercent < 30) return 1;
  if (widthPercent < 50) return 2;
  if (widthPercent < 70) return 3;
  return 4;
}

export function scoreForTier(points: ComparisonListing["points"], tier: number): number {
  let total = 0;
  for (let i = 0; i < tier; i += 1) {
    total += points[FACTOR_ORDER[i]];
  }
  return total;
}

export interface CompareResult {
  widthA: number;
  widthB: number;
  tierA: 1 | 2 | 3 | 4;
  tierB: 1 | 2 | 3 | 4;
  scoreA: number;
  scoreB: number;
  diff: number;
  leader: "a" | "b" | "tie";
}

/** The one function the drag handle actually drives. Everything downstream — panel contents, the
 *  verdict line, and the closing-CTA summary — reads from this same result, so there is no second,
 *  hand-typed number anywhere that could drift out of sync with where the divider sits. */
export function compareListings(dividerPercent: number): CompareResult {
  const widthA = dividerPercent;
  const widthB = 100 - dividerPercent;
  const tierA = tierForWidth(widthA);
  const tierB = tierForWidth(widthB);
  const scoreA = scoreForTier(LISTING_A.points, tierA);
  const scoreB = scoreForTier(LISTING_B.points, tierB);
  const diff = scoreA - scoreB;
  const leader: CompareResult["leader"] = diff > 0 ? "a" : diff < 0 ? "b" : "tie";
  return { widthA, widthB, tierA, tierB, scoreA, scoreB, diff: Math.abs(diff), leader };
}

export const LISTING_BY_SIDE = { a: LISTING_A, b: LISTING_B } as const;

export const DIVIDER_MIN = 15;
export const DIVIDER_MAX = 85;
export const DIVIDER_DEFAULT = 50;

/* ---------------------------------------------------------------------------------------------- */
/* Product preview — three listings from different categories, unrelated to the two above, to show */
/* the grading pipeline isn't camera-specific.                                                      */
/* ---------------------------------------------------------------------------------------------- */

export interface PreviewListing {
  id: string;
  name: string;
  category: string;
  originalPrice: number;
  resalePrice: number;
  matchScore: number;
  conditionGrade: ConditionGrade;
  verified: boolean;
  matchTags: string[];
  icon: "Backpack" | "Lamp" | "Bike";
  tone: string;
}

export const PREVIEW_LISTINGS: PreviewListing[] = [
  {
    id: "trailhead",
    name: "Trailhead 60L Backpack",
    category: "Outdoor",
    originalPrice: 240,
    resalePrice: 132,
    matchScore: 86,
    conditionGrade: "Good",
    verified: true,
    matchTags: ["Matches saved category: Hiking gear", "Ships within your delivery radius"],
    icon: "Backpack",
    tone: "#17171D",
  },
  {
    id: "lumen",
    name: "Lumen Arc Desk Lamp",
    category: "Home",
    originalPrice: 180,
    resalePrice: 108,
    matchScore: 79,
    conditionGrade: "Excellent",
    verified: true,
    matchTags: ["Matches saved style: Minimal", "From a seller you've rated 5 stars before"],
    icon: "Lamp",
    tone: "#15151B",
  },
  {
    id: "keystone",
    name: "Keystone Road Bike Frame",
    category: "Cycling",
    originalPrice: 950,
    resalePrice: 646,
    matchScore: 93,
    conditionGrade: "Like New",
    verified: true,
    matchTags: [
      "Fits your frame-size filter: 56cm",
      "Matches saved category: Road cycling",
      "Verified seller: 112 completed sales",
    ],
    icon: "Bike",
    tone: "#19151F",
  },
];

/* ---------------------------------------------------------------------------------------------- */
/* Social proof                                                                                      */
/* ---------------------------------------------------------------------------------------------- */

export const CATALOG_STATS = [
  { label: "Graded listings live", value: "12,400+" },
  { label: "Match-score accuracy, audited monthly", value: "94%" },
  { label: "Verification checks per listing, average", value: "3.4" },
];

export const TESTIMONIALS = [
  {
    quote:
      "I usually lose comparison-shopping to decision fatigue around the third open tab. Dragging one divider and watching the grade quietly flip sides is the first comparison I've actually finished reading.",
    name: "Priya K.",
    detail: "Bought a graded mirrorless kit, Excellent condition",
  },
  {
    quote:
      "The seller verification history is the part I screenshot for my partner. Four dated checks on a used frame is more paperwork than the bike shop gave me on a new one.",
    name: "Dae-ho S.",
    detail: "Bought a Like New road bike frame",
  },
];

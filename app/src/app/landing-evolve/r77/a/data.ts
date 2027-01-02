// Deterministic data + scoring for the repick priority-ranking device.
// No Math.random / Date.now anywhere — every number here is fixed ahead of time so the
// only thing that ever changes the output is the `order` array a visitor builds.

export type CriterionId =
  | "price"
  | "condition"
  | "sellerTrust"
  | "shipping"
  | "matchAccuracy";

export interface Criterion {
  id: CriterionId;
  label: string;
  hint: string;
}

// The five chips a visitor drags into their own order. Wording is deliberately specific to
// what repick actually verifies (condition grade, seller trust, AI match accuracy) rather than
// generic marketplace filters.
export const CRITERIA: Criterion[] = [
  { id: "price", label: "Price", hint: "Lower cost scores higher" },
  { id: "condition", label: "Condition", hint: "Inspection grade, A to C" },
  { id: "sellerTrust", label: "Seller Trust", hint: "Verified history and rating" },
  { id: "shipping", label: "Shipping Speed", hint: "Days to your door" },
  { id: "matchAccuracy", label: "Match Accuracy", hint: "AI fit to what you told us" },
];

export const DEFAULT_ORDER: CriterionId[] = [
  "matchAccuracy",
  "condition",
  "sellerTrust",
  "price",
  "shipping",
];

// Rank-based weight schedule: whichever chip sits first carries far more of the total than the
// chip in last place, so moving one chip past another produces a visible change in the leader
// instead of a cosmetic one-point shuffle. Sum = 20. Index 0 = top-ranked chip.
export const RANK_WEIGHTS: readonly number[] = [9, 5, 3, 2, 1];
const WEIGHT_SUM = RANK_WEIGHTS.reduce((a, b) => a + b, 0);

export interface Listing {
  id: string;
  name: string;
  type: string;
  location: string;
  sellerName: string;
  priceLabel: string;
  retailLabel: string;
  discountPct: number;
  grade: string;
  gradeDetail: string;
  verified: boolean;
  daysListed: number;
  image: string;
  imageAlt: string;
  tags: string[];
  scores: Record<CriterionId, number>;
}

// Four fixed listings. Each is written to be the clear specialist on exactly one criterion and
// weaker everywhere else, so dragging that criterion to the top of the stack visibly promotes a
// different listing to #1 rather than nudging the same leader by a point or two.
export const LISTINGS: Listing[] = [
  {
    id: "trail-forge-gx",
    name: "Trail Forge GX",
    type: "Hybrid commuter",
    location: "Portland, OR",
    sellerName: "Harlan M.",
    priceLabel: "$540",
    retailLabel: "$890",
    discountPct: 39,
    grade: "B",
    gradeDetail: "Light drivetrain wear, original paint, serviced brakes",
    verified: true,
    daysListed: 2,
    image:
      "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Grey hybrid commuter bicycle leaning against a plain concrete wall",
    tags: ["Fastest shipper in pool", "Lowest price in pool"],
    scores: { price: 97, condition: 55, sellerTrust: 60, shipping: 93, matchAccuracy: 58 },
  },
  {
    id: "solstice-ti",
    name: "Solstice Allroad Ti",
    type: "Titanium road",
    location: "Boulder, CO",
    sellerName: "Frame & Co.",
    priceLabel: "$2,340",
    retailLabel: "$3,400",
    discountPct: 31,
    grade: "A",
    gradeDetail: "No frame wear found, ceramic bearings, two owners on file",
    verified: true,
    daysListed: 9,
    image:
      "https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Titanium road bicycle frame photographed in a studio against a plain backdrop",
    tags: ["Best condition in pool", "Highest AI match in pool"],
    scores: { price: 38, condition: 98, sellerTrust: 78, shipping: 50, matchAccuracy: 90 },
  },
  {
    id: "harbor-line",
    name: "Harbor Line Step-Through",
    type: "City step-through",
    location: "Providence, RI",
    sellerName: "Nadia R.",
    priceLabel: "$410",
    retailLabel: "$650",
    discountPct: 37,
    grade: "A-",
    gradeDetail: "Cosmetic scuffs only, new tires, full-service record attached",
    verified: true,
    daysListed: 5,
    image:
      "https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Cream city step-through bicycle parked on a quiet street",
    tags: ["Most trusted seller in pool", "4th straight 5-star sale"],
    scores: { price: 72, condition: 65, sellerTrust: 97, shipping: 80, matchAccuracy: 62 },
  },
  {
    id: "canfield-aria",
    name: "Canfield Aria 2022",
    type: "Gravel",
    location: "Bend, OR",
    sellerName: "Rows Outdoor",
    priceLabel: "$1,180",
    retailLabel: "$1,650",
    discountPct: 28,
    grade: "B+",
    gradeDetail: "Normal gravel-use wear, drivetrain replaced at 1,200 mi",
    verified: true,
    daysListed: 1,
    image:
      "https://images.unsplash.com/photo-1544191696-102dbdaeeaa0?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Gravel bicycle with drop bars resting against a wooden fence",
    tags: ["Closest fit to your stated use", "Newest listing in pool"],
    scores: { price: 68, condition: 74, sellerTrust: 70, shipping: 60, matchAccuracy: 95 },
  },
];

export function criterionLabel(id: CriterionId): string {
  return CRITERIA.find((c) => c.id === id)?.label ?? id;
}

/** Pure weighted-score function: a listing's percentage match for a given priority order. */
export function computeScore(listing: Listing, order: CriterionId[]): number {
  const total = order.reduce(
    (sum, criterionId, index) => sum + (RANK_WEIGHTS[index] ?? 0) * listing.scores[criterionId],
    0,
  );
  return Math.round(total / WEIGHT_SUM);
}

export interface RankedListing extends Listing {
  score: number;
  rank: number;
}

/** Pure re-rank function: the whole fixed pool, scored and sorted for the current order. */
export function rankListings(order: CriterionId[]): RankedListing[] {
  const scored = LISTINGS.map((listing) => ({ ...listing, score: computeScore(listing, order) }));
  scored.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  return scored.map((listing, index) => ({ ...listing, rank: index + 1 }));
}

/** The live, human-readable reason a listing sits where it does, given the current order. */
export function matchReason(listing: RankedListing, order: CriterionId[]): string {
  const topId = order[0];
  const topLabel = criterionLabel(topId);
  const topSub = listing.scores[topId];
  if (listing.rank === 1) {
    return `ranked #1 because you prioritized ${topLabel} (scores ${topSub}/100 there)`;
  }
  return `ranked #${listing.rank} of ${LISTINGS.length} — scores ${topSub}/100 on ${topLabel}, your top priority`;
}

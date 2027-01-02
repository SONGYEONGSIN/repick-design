// The weighting function behind the drag-reorder device. Everything here is a pure calculation
// over the fixed LISTINGS array and whatever order the four criteria chips are currently in --
// no randomness, no fetch, no clock. Call it again with the same order and you get the same
// numbers back, every time.

import { GRADE_RANK, type Listing } from "./data";

export type CriterionKey = "price" | "condition" | "trust" | "shipping";

export interface CriterionMeta {
  key: CriterionKey;
  label: string;
  hint: string;
}

export const CRITERIA: CriterionMeta[] = [
  { key: "price", label: "Price", hint: "Lower price scores higher" },
  { key: "condition", label: "Condition Grade", hint: "Mint scores higher than Good" },
  { key: "trust", label: "Seller Trust", hint: "Verified, dispute-free history scores higher" },
  { key: "shipping", label: "Shipping Speed", hint: "Ships-today scores higher than a 2-week wait" },
];

export const CRITERION_LABEL: Record<CriterionKey, string> = Object.fromEntries(
  CRITERIA.map((c) => [c.key, c.label]),
) as Record<CriterionKey, string>;

// Rank-to-weight: whichever criterion sits first in the stack carries the most weight, and the
// gap between ranks is even (4, 3, 2, 1) so dragging one chip past another always changes the
// weight split by the same amount, regardless of which two chips it was.
const WEIGHT_BY_RANK = [4, 3, 2, 1];
const WEIGHT_SUM = WEIGHT_BY_RANK.reduce((a, b) => a + b, 0); // 10

function weightsForOrder(order: CriterionKey[]): Record<CriterionKey, number> {
  const out = {} as Record<CriterionKey, number>;
  order.forEach((key, i) => {
    out[key] = WEIGHT_BY_RANK[i];
  });
  return out;
}

// One 0-100 subscore per criterion, normalized against the min/max actually present in the
// fixed pool -- so "cheapest" always lands at 100 and "priciest" at 0 no matter what the raw
// dollar figures are, and the same for lead time. Condition and trust are not pool-relative:
// a grade is a grade and a trust composite is a trust composite, independent of who else is
// listed this run.
function subscores(listing: Listing, pool: Listing[]): Record<CriterionKey, number> {
  const prices = pool.map((l) => l.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceSpan = maxPrice - minPrice || 1;

  const leadDays = pool.map((l) => l.leadDays);
  const minLead = Math.min(...leadDays);
  const maxLead = Math.max(...leadDays);
  const leadSpan = maxLead - minLead || 1;

  return {
    price: (100 * (maxPrice - listing.price)) / priceSpan,
    condition: (100 * (GRADE_RANK[listing.grade] - 1)) / 2, // rank 1..3 -> 0,50,100
    trust: listing.trustScore,
    shipping: (100 * (maxLead - listing.leadDays)) / leadSpan,
  };
}

export interface Contribution {
  key: CriterionKey;
  label: string;
  subscore: number; // 0-100, before weighting
  weight: number; // 1-4
  points: number; // subscore * weight / WEIGHT_SUM -- what this criterion actually added
}

export interface ScoredListing {
  listing: Listing;
  score: number; // 0-100, sum of every contribution's points
  contributions: Contribution[]; // in the current priority order, most-weighted first
}

/**
 * Re-score and re-sort the whole pool against one priority order. Pure function: same `order`
 * array in, same ranked array out, every time -- the drag gesture never touches a listing's
 * score directly, it only ever changes which weights get multiplied in here.
 */
export function rankListings(pool: Listing[], order: CriterionKey[]): ScoredListing[] {
  const weights = weightsForOrder(order);

  const scored = pool.map((listing) => {
    const subs = subscores(listing, pool);
    const contributions: Contribution[] = order.map((key) => ({
      key,
      label: CRITERION_LABEL[key],
      subscore: subs[key],
      weight: weights[key],
      points: (subs[key] * weights[key]) / WEIGHT_SUM,
    }));
    const score = contributions.reduce((sum, c) => sum + c.points, 0);
    return { listing, score, contributions };
  });

  // Stable by score, then by id as a last-resort tiebreak so two equal scores never swap order
  // from render to render.
  return scored.sort((a, b) => b.score - a.score || a.listing.id.localeCompare(b.listing.id));
}

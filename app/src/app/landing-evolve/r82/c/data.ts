// All data below is literal/fixed -- no Math.random(), no Date.now(), no new Date(), nothing
// time-based. The "live" feeling of this page comes entirely from the four allocation weights the
// visitor sets with the sliders, never from anything that changes on its own between two renders
// of the same state.
//
// ---------------------------------------------------------------------------------------------
// The device: a constrained-sum (zero-sum) 4-slider allocator.
// ---------------------------------------------------------------------------------------------
// Four trait weights always sum to exactly 100. Raising one slider pulls the other three down
// *proportionally to their current relative share* (not just the two physical neighbors the way a
// single-bar "drag a boundary" control would -- every other slider moves). This is the genuine
// trade-off tension the brief asks for: there is no way to raise one priority without giving up
// real points somewhere else.

export type TraitKey = "condition" | "price" | "speed" | "trust";

/** Fixed axis order -- used for layout, radar geometry, and every tie-break below. */
export const TRAIT_KEYS: readonly TraitKey[] = ["condition", "price", "speed", "trust"];

export const TRAIT_LABEL: Record<TraitKey, string> = {
  condition: "Condition",
  price: "Price fairness",
  speed: "Speed of delivery",
  trust: "Seller trust",
};

export const TRAIT_SHORT: Record<TraitKey, string> = {
  condition: "Condition",
  price: "Price",
  speed: "Speed",
  trust: "Trust",
};

export type Weights = Record<TraitKey, number>;

export const TOTAL_POINTS = 100;
export const DEFAULT_WEIGHTS: Weights = { condition: 25, price: 25, speed: 25, trust: 25 };

/**
 * Distributes `total` whole points across `values` (floats that already sum to `total`) using the
 * largest-remainder method: floor every value, then hand out the leftover single points to the
 * largest fractional remainders first, breaking ties by the lower original index. Fully
 * deterministic -- no randomness, no iteration-order dependence on object key insertion.
 */
function largestRemainderRound(values: readonly number[], total: number): number[] {
  const floors = values.map(Math.floor);
  const flooredSum = floors.reduce((a, b) => a + b, 0);
  const leftover = total - flooredSum;
  const order = values
    .map((v, i) => ({ i, frac: v - floors[i] }))
    .sort((a, b) => b.frac - a.frac || a.i - b.i);
  const result = floors.slice();
  for (let n = 0; n < leftover; n += 1) {
    result[order[n].i] += 1;
  }
  return result;
}

/**
 * The core allocator math. `changed` is set to exactly `rawValue` (clamped + rounded), and the
 * remaining `100 - rawValue` points are re-split across the other three traits in proportion to
 * their OWN current relative share (or split evenly if they were all already at zero) -- so
 * increasing one slider visibly pulls every other slider down together, never just its immediate
 * neighbor.
 */
export function reallocate(weights: Weights, changed: TraitKey, rawValue: number): Weights {
  const clampedNew = Math.max(0, Math.min(TOTAL_POINTS, Math.round(rawValue)));
  const others = TRAIT_KEYS.filter((key) => key !== changed);
  const othersOldSum = others.reduce((sum, key) => sum + weights[key], 0);
  const remaining = TOTAL_POINTS - clampedNew;

  const floatShares = others.map((key) =>
    othersOldSum > 0 ? (remaining * weights[key]) / othersOldSum : remaining / others.length
  );
  const rounded = largestRemainderRound(floatShares, remaining);

  const next: Weights = { ...weights };
  next[changed] = clampedNew;
  others.forEach((key, i) => {
    next[key] = rounded[i];
  });
  return next;
}

// ---------------------------------------------------------------------------------------------
// Fixed listing pool -- five real-feeling repick listings, each with fixed 0-100 trait scores on
// all four axes. The "best fit" is always a genuine weighted dot-product over these fixed scores,
// never a hardcoded/illustrative swap.
// ---------------------------------------------------------------------------------------------

export type Category = "Tech" | "Outerwear" | "Footwear" | "Bags";

export interface Listing {
  id: string;
  title: string;
  kind: string;
  category: Category;
  photoId: string;
  alt: string;
  grade: string;
  verified: boolean;
  originalPrice: number;
  verifiedPrice: number;
  traits: Record<TraitKey, number>;
  reasoning: string;
  reasoningDetail: string;
}

export const LISTINGS: Listing[] = [
  {
    id: "camera",
    title: "Mirrorless Camera Body",
    kind: "Tech, APS-C mount",
    category: "Tech",
    photoId: "1502920917128-1aa500764cbd",
    alt: "A mirrorless camera body resting on a wooden table",
    grade: "A-",
    verified: true,
    originalPrice: 900,
    verifiedPrice: 561,
    traits: { condition: 94, price: 55, speed: 48, trust: 92 },
    reasoning: "Serial number cross-checked against the manufacturer's ledger",
    reasoningDetail:
      "Shutter speeds tested across the full range; battery contacts cleaned and light seals replaced before listing.",
  },
  {
    id: "jacket",
    title: "Waxed Field Jacket",
    kind: "Outerwear, size M",
    category: "Outerwear",
    photoId: "1551028719-00167b16eac5",
    alt: "A folded waxed field jacket laid flat on a light surface",
    grade: "B",
    verified: true,
    originalPrice: 260,
    verifiedPrice: 143,
    traits: { condition: 72, price: 95, speed: 80, trust: 66 },
    reasoning: "Wax finish re-proofed and every seam inspected under raking light",
    reasoningDetail:
      "Checked panel by panel for thread pulls and snap-hardware play -- none found on this unit before it was listed.",
  },
  {
    id: "shoes",
    title: "Trail Running Shoe",
    kind: "Footwear, size 9",
    category: "Footwear",
    photoId: "1549298916-b41d501d3772",
    alt: "A white trail running shoe on a pastel background",
    grade: "B-",
    verified: true,
    originalPrice: 150,
    verifiedPrice: 99,
    traits: { condition: 58, price: 70, speed: 96, trust: 55 },
    reasoning: "Outsole tread depth measured against factory spec",
    reasoningDetail:
      "No structural midsole compression detected; laces and insole are the original factory set, ships same day.",
  },
  {
    id: "bag",
    title: "Saffiano Leather Tote",
    kind: "Bags, top handle",
    category: "Bags",
    photoId: "1489987707025-afc232f7ea0f",
    alt: "A structured saffiano-leather tote bag photographed on a plain background",
    grade: "A-",
    verified: true,
    originalPrice: 420,
    verifiedPrice: 315,
    traits: { condition: 88, price: 48, speed: 40, trust: 96 },
    reasoning: "Hardware and stitching authenticated against brand archive photos",
    reasoningDetail:
      "Saffiano grain and zipper-pull stamp matched to the brand's production-year reference set by our authentication partner.",
  },
  {
    id: "watch",
    title: "Automatic Field Watch",
    kind: "Tech, steel case",
    category: "Tech",
    photoId: "1524805444758-089113d48a6d",
    alt: "An automatic wristwatch with a brown leather strap laid flat",
    grade: "B+",
    verified: true,
    originalPrice: 520,
    verifiedPrice: 354,
    traits: { condition: 80, price: 80, speed: 62, trust: 75 },
    reasoning: "Movement opened and confirmed authentic by our horologist partner",
    reasoningDetail:
      "Case back opened and the movement photographed against the reference caliber before grading.",
  },
];

export const CATEGORIES: Category[] = ["Tech", "Outerwear", "Footwear", "Bags"];

/** Ground truth for every "-NN%" discount chip on the page -- always derived, never typed twice. */
export function discountPercent(item: Listing): number {
  return Math.round((1 - item.verifiedPrice / item.originalPrice) * 100);
}

/** The genuine weighted dot-product: each listing's fixed 0-100 trait scores, weighted by the
 * visitor's current 100-point allocation. Because weights always sum to exactly 100, this lands
 * directly in 0-100 and doubles as the listing's live "match %". */
export function fitScore(item: Listing, weights: Weights): number {
  return Math.round(
    TRAIT_KEYS.reduce((sum, key) => sum + weights[key] * item.traits[key], 0) / TOTAL_POINTS
  );
}

/** How many of a listing's fitScore points came from each trait -- used for the Value section's
 * breakdown panel. Rounded with the same largest-remainder helper so the four contributions sum
 * exactly to fitScore(item, weights), never drifting apart from it by a rounding point. */
export function traitContributions(item: Listing, weights: Weights): Record<TraitKey, number> {
  const raw = TRAIT_KEYS.map((key) => (weights[key] * item.traits[key]) / TOTAL_POINTS);
  const rounded = largestRemainderRound(raw, fitScore(item, weights));
  const out = {} as Record<TraitKey, number>;
  TRAIT_KEYS.forEach((key, i) => {
    out[key] = rounded[i];
  });
  return out;
}

/** The trait currently carrying the most weight -- ties break toward the fixed axis order. */
export function dominantTrait(weights: Weights): TraitKey {
  return TRAIT_KEYS.reduce((best, key) => (weights[key] > weights[best] ? key : best), TRAIT_KEYS[0]);
}

export interface BestFit {
  listing: Listing;
  score: number;
}

/** The single highest-scoring listing under the current weights -- ties break toward the fixed
 * LISTINGS array order, so the winner is always deterministic for a given weight state. */
export function bestFitListing(weights: Weights): BestFit {
  let bestIndex = 0;
  let bestScore = -1;
  LISTINGS.forEach((item, i) => {
    const score = fitScore(item, weights);
    if (score > bestScore) {
      bestScore = score;
      bestIndex = i;
    }
  });
  return { listing: LISTINGS[bestIndex], score: bestScore };
}

/** Reused verbatim by the Value section and the Closing CTA, so the sentence that reaches the end
 * of the page is provably the same live state the allocator just produced -- not a second,
 * hand-typed copy of the numbers. */
export function echoAllocationSentence(weights: Weights): string {
  const { listing, score } = bestFitListing(weights);
  const dominant = dominantTrait(weights);
  return `At ${weights.condition} condition / ${weights.price} price / ${weights.speed} speed / ${weights.trust} trust, your top match is the ${listing.title} at a ${score}% fit -- ${TRAIT_LABEL[dominant]} is carrying the most weight for you right now.`;
}

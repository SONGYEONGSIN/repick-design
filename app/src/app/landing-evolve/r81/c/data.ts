// All data below is literal/fixed -- no Math.random(), no Date.now(), nothing time-based. The
// radar's "live" feeling comes entirely from the radius the visitor chooses, not from anything
// that changes on its own between two renders of the same state.

// ---------------------------------------------------------------------------
// Product-preview + hero listings (4 fixed items, reused by Hero and ProductPreview)
// ---------------------------------------------------------------------------

export type Category = "Outerwear" | "Footwear" | "Tech";

export interface PreviewListing {
  id: string;
  title: string;
  kind: string;
  category: Category;
  photoId: string;
  alt: string;
  grade: string;
  matchScore: number;
  originalPrice: number;
  verifiedPrice: number;
  /** Pre-computed to stay consistent with originalPrice/verifiedPrice -- not re-derived twice. */
  discountPct: number;
  reasoning: string;
  reasoningDetail: string;
}

export const PREVIEW_LISTINGS: PreviewListing[] = [
  {
    id: "denim",
    title: "Waxed Denim Jacket",
    kind: "Outerwear, size M",
    category: "Outerwear",
    photoId: "1551028719-00167b16eac5",
    alt: "Folded blue denim jacket laid flat on a light surface",
    grade: "A-",
    matchScore: 95,
    originalPrice: 210,
    verifiedPrice: 132,
    discountPct: 37,
    reasoning: "Matches your saved search for vintage denim",
    reasoningDetail:
      "Stitch pattern and hardware stamp cross-checked against brand archive photos from the same production run.",
  },
  {
    id: "sneaker",
    title: "Trail Running Sneaker",
    kind: "Footwear, size 9",
    category: "Footwear",
    photoId: "1549298916-b41d501d3772",
    alt: "White running sneaker on a pastel background",
    grade: "B+",
    matchScore: 89,
    originalPrice: 150,
    verifiedPrice: 109,
    discountPct: 27,
    reasoning: "Outsole wear consistent with light trail use",
    reasoningDetail:
      "Tread depth and midsole compression measured against factory spec — no structural wear detected.",
  },
  {
    id: "camera",
    title: "35mm Film Camera",
    kind: "Tech, film format",
    category: "Tech",
    photoId: "1502920917128-1aa500764cbd",
    alt: "Vintage film camera resting on a wooden table",
    grade: "A",
    matchScore: 92,
    originalPrice: 340,
    verifiedPrice: 191,
    discountPct: 44,
    reasoning: "Serial number matched to manufacturer ledger",
    reasoningDetail:
      "Shutter speeds tested across the full range and the light seal foam was replaced before listing.",
  },
  {
    id: "watch",
    title: "Automatic Field Watch",
    kind: "Tech, steel case",
    category: "Tech",
    photoId: "1524805444758-089113d48a6d",
    alt: "Automatic wristwatch with a brown leather strap laid flat",
    grade: "B+",
    matchScore: 86,
    originalPrice: 260,
    verifiedPrice: 174,
    discountPct: 33,
    reasoning: "Movement confirmed authentic by horologist partner",
    reasoningDetail:
      "Case back opened and the movement photographed against the reference caliber before grading.",
  },
];

export const CATEGORIES: Category[] = ["Outerwear", "Footwear", "Tech"];

// ---------------------------------------------------------------------------
// Coverage Radar (the assigned spatial mechanism) -- 9 fixed sellers placed by a real
// distance + bearing from "you", not by two independent slider values plotted as x/y.
// ---------------------------------------------------------------------------

export const RADIUS_STEPS = [2, 5, 10, 20, 40] as const;
export type RadiusKm = (typeof RADIUS_STEPS)[number];

const MAX_KM = 40;
const MAP_SIZE = 300;
const CENTER = MAP_SIZE / 2;
const MAX_RADIUS_PX = 122;

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Bearing measured clockwise from north (0deg = up), like a real map -- not a scatterplot. */
function polar(distanceKm: number, bearingDeg: number): { x: number; y: number } {
  const rPx = (distanceKm / MAX_KM) * MAX_RADIUS_PX;
  const rad = (bearingDeg * Math.PI) / 180;
  return {
    x: round2(CENTER + rPx * Math.sin(rad)),
    y: round2(CENTER - rPx * Math.cos(rad)),
  };
}

export interface SellerNode {
  id: string;
  label: string;
  category: Category;
  distanceKm: number;
  bearingDeg: number;
  matchScore: number;
  discountPct: number;
  grade: string;
  x: number;
  y: number;
}

interface SellerSeed {
  id: string;
  label: string;
  category: Category;
  distanceKm: number;
  bearingDeg: number;
  matchScore: number;
  discountPct: number;
  grade: string;
}

const SELLER_SEEDS: SellerSeed[] = [
  { id: "s1", label: "Denim jacket, grade A-", category: "Outerwear", distanceKm: 1.8, bearingDeg: 18, matchScore: 94, discountPct: 38, grade: "A-" },
  { id: "s2", label: "Trail sneaker, grade B+", category: "Footwear", distanceKm: 3.4, bearingDeg: 62, matchScore: 88, discountPct: 29, grade: "B+" },
  { id: "s3", label: "Film camera, grade A", category: "Tech", distanceKm: 4.6, bearingDeg: 104, matchScore: 91, discountPct: 44, grade: "A" },
  { id: "s4", label: "Field watch, grade B+", category: "Tech", distanceKm: 7.2, bearingDeg: 146, matchScore: 85, discountPct: 33, grade: "B+" },
  { id: "s5", label: "Desk lamp, grade B", category: "Outerwear", distanceKm: 9.5, bearingDeg: 188, matchScore: 79, discountPct: 21, grade: "B" },
  { id: "s6", label: "Canvas backpack, grade A-", category: "Outerwear", distanceKm: 14, bearingDeg: 224, matchScore: 82, discountPct: 26, grade: "A-" },
  { id: "s7", label: "Work boots, grade B-", category: "Footwear", distanceKm: 18, bearingDeg: 256, matchScore: 76, discountPct: 31, grade: "B-" },
  { id: "s8", label: "Commuter bike, grade A", category: "Tech", distanceKm: 27, bearingDeg: 298, matchScore: 90, discountPct: 40, grade: "A" },
  { id: "s9", label: "Desk chair, grade C+", category: "Footwear", distanceKm: 38, bearingDeg: 336, matchScore: 73, discountPct: 19, grade: "C+" },
];

export const SELLER_NODES: SellerNode[] = SELLER_SEEDS.map((seed) => ({
  ...seed,
  ...polar(seed.distanceKm, seed.bearingDeg),
}));

export const MAP_VIEWBOX_SIZE = MAP_SIZE;
export const MAP_CENTER = CENTER;
export const MAP_MAX_RADIUS_PX = MAX_RADIUS_PX;
export const MAP_MAX_KM = MAX_KM;

export function radiusToPx(radiusKm: number): number {
  return round2((radiusKm / MAX_KM) * MAX_RADIUS_PX);
}

export interface RadarAggregate {
  radiusKm: RadiusKm;
  inRange: SellerNode[];
  count: number;
  total: number;
  avgMatch: number | null;
  avgDiscount: number | null;
  closest: SellerNode | null;
}

/**
 * The single source of truth for every number the radar section and the closing CTA show. It
 * reads straight off the fixed SELLER_NODES array, filtered by the one piece of state (radiusKm)
 * -- there is no parallel counter anywhere that could drift from this.
 */
export function buildRadarAggregate(radiusKm: RadiusKm): RadarAggregate {
  const inRange = SELLER_NODES.filter((node) => node.distanceKm <= radiusKm);
  const count = inRange.length;
  const avgMatch =
    count === 0 ? null : Math.round(inRange.reduce((sum, n) => sum + n.matchScore, 0) / count);
  const avgDiscount =
    count === 0 ? null : Math.round(inRange.reduce((sum, n) => sum + n.discountPct, 0) / count);
  const closest =
    count === 0
      ? null
      : inRange.reduce((closestSoFar, n) => (n.distanceKm < closestSoFar.distanceKm ? n : closestSoFar), inRange[0]);
  return { radiusKm, inRange, count, total: SELLER_NODES.length, avgMatch, avgDiscount, closest };
}

/**
 * Reused verbatim by the radar section and the Closing CTA, so the number that reaches the end
 * of the page is provably the same number the radar just produced -- not a second, hand-typed
 * copy of it.
 */
export function echoRadarSentence(agg: RadarAggregate): string {
  if (agg.count === 0) {
    return `No verified sellers sit within ${agg.radiusKm} km yet — widen your radius above to see them appear.`;
  }
  const sellerWord = agg.count === 1 ? "seller" : "sellers";
  return `Within ${agg.radiusKm} km of you, ${agg.count} AI-verified ${sellerWord} are already matched at ${agg.avgMatch}% average fit — averaging ${agg.avgDiscount}% off retail.`;
}

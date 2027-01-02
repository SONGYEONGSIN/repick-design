// Fixed, deterministic fixtures. No Math.random / Date.now / new Date anywhere in this module or
// anything that consumes it — all "live" behaviour is pure recomputation over this array, driven
// only by which ids are selected.

export type Grade = "A" | "A-" | "B+" | "B";

// Grade rank used purely for "best condition" comparison — higher is better.
export const GRADE_RANK: Record<Grade, number> = { A: 4, "A-": 3, "B+": 2, B: 1 };

export interface Listing {
  id: string;
  name: string;
  category: string;
  price: number;
  retailPrice: number;
  match: number; // 0-100, AI match score
  grade: Grade;
  verified: boolean;
  shipping: number; // 0 = free
  blurb: string;
  matchReasons: string[];
  image: string;
  imageAlt: string;
}

// Six real-feeling listings from repick's camera-gear vertical — the fixed pool the hero
// multi-select draws from. Prices, grades and match scores are hand-authored fixtures, not live
// data; they exist so the comparison math has something real to recompute over.
export const LISTINGS: Listing[] = [
  {
    id: "leica-q2",
    name: "Leica Q2",
    category: "Full-frame compact",
    price: 3850,
    retailPrice: 5295,
    match: 96,
    grade: "A",
    verified: true,
    shipping: 0,
    blurb: "One owner, always in the leather half-case. Shutter count under 4,000.",
    matchReasons: [
      "Matches your saved search for 28mm fixed-lens full-frame",
      "Shutter count 94% lower than category average",
      "Seller's last 11 sales all graded accurately on arrival",
    ],
    image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd",
    imageAlt: "Black Leica Q2 full-frame compact camera resting on a wooden table",
  },
  {
    id: "fuji-x100v",
    name: "Fujifilm X100V",
    category: "APS-C compact",
    price: 1150,
    retailPrice: 1599,
    match: 91,
    grade: "A-",
    verified: true,
    shipping: 12,
    blurb: "Silver body, hybrid viewfinder. Small brassing on the baseplate only.",
    matchReasons: [
      "Matches your filter for hybrid optical/electronic viewfinder",
      "Same firmware revision you flagged as preferred",
      "Seller verified with 3 years on repick",
    ],
    image: "https://images.unsplash.com/photo-1495707902641-75cac588d2e9",
    imageAlt: "Silver Fujifilm X100V compact camera on a plain surface",
  },
  {
    id: "sony-a7iii",
    name: "Sony A7 III",
    category: "Full-frame mirrorless",
    price: 1480,
    retailPrice: 1998,
    match: 88,
    grade: "B+",
    verified: true,
    shipping: 0,
    blurb: "Body only. Light wear on the right grip, sensor clean on inspection.",
    matchReasons: [
      "Matches your full-frame mirrorless shortlist",
      "In-body stabilization spec you marked as required",
    ],
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32",
    imageAlt: "Sony A7 III mirrorless camera body with lens attached",
  },
  {
    id: "canon-r6",
    name: "Canon EOS R6",
    category: "Full-frame mirrorless",
    price: 1690,
    retailPrice: 2499,
    match: 84,
    grade: "B+",
    verified: false,
    shipping: 18,
    blurb: "Includes battery grip. Seller is new to repick, first listing.",
    matchReasons: [
      "Matches your full-frame mirrorless shortlist",
      "Burst rate above your minimum threshold",
    ],
    image: "https://images.unsplash.com/photo-1550439062-609e1531270e",
    imageAlt: "Canon EOS R6 mirrorless camera on a neutral background",
  },
  {
    id: "fuji-xt4",
    name: "Fujifilm X-T4",
    category: "APS-C mirrorless",
    price: 980,
    retailPrice: 1399,
    match: 93,
    grade: "A-",
    verified: true,
    shipping: 0,
    blurb: "Two batteries included. Grip shows light use, sensor and EVF spotless.",
    matchReasons: [
      "Matches your APS-C mirrorless filter with IBIS required",
      "In-body stabilization spec you marked as required",
      "Seller verified with 3 years on repick",
    ],
    image: "https://images.unsplash.com/photo-1452780212940-6f5c0d14d848",
    imageAlt: "Fujifilm X-T4 mirrorless camera with vintage-styled dials",
  },
  {
    id: "sony-a6400",
    name: "Sony A6400",
    category: "APS-C mirrorless",
    price: 620,
    retailPrice: 900,
    match: 79,
    grade: "B",
    verified: true,
    shipping: 9,
    blurb: "Kit lens included. Visible brassing on corners, glass is clean.",
    matchReasons: ["Closest price match under your stated budget"],
    image: "https://images.unsplash.com/photo-1525609004556-c46c7d6cf023",
    imageAlt: "Sony A6400 APS-C mirrorless camera with kit lens",
  },
];

export const LISTING_MAP: Record<string, Listing> = Object.fromEntries(
  LISTINGS.map((l) => [l.id, l]),
);

export const MIN_SELECTED = 2;
export const MAX_SELECTED = 4;

export const DEFAULT_SELECTED = ["leica-q2", "fuji-xt4"];

export function discountPercent(l: Listing): number {
  return Math.round((1 - l.price / l.retailPrice) * 100);
}

/** The attribute rows the comparison table/cards recompute for whatever subset is selected. */
export type RowKey = "price" | "match" | "grade" | "verified" | "discount" | "shipping";

export const ROWS: { key: RowKey; label: string }[] = [
  { key: "price", label: "Price" },
  { key: "match", label: "AI match" },
  { key: "grade", label: "Condition grade" },
  { key: "verified", label: "Seller verified" },
  { key: "discount", label: "Below retail" },
  { key: "shipping", label: "Shipping" },
];

/**
 * For the given selected listings, returns the id(s) that hold the "best" value for a row —
 * lowest price, highest match, best grade, verified over unverified, biggest discount, free
 * shipping. Ties are marked on every tying id. Pure function of the selection, recomputed on
 * every render — this is the "best value" highlight engine the whole device depends on.
 */
export function bestIdsForRow(key: RowKey, selected: Listing[]): Set<string> {
  if (selected.length === 0) return new Set();
  if (key === "price") {
    const min = Math.min(...selected.map((l) => l.price));
    return new Set(selected.filter((l) => l.price === min).map((l) => l.id));
  }
  if (key === "match") {
    const max = Math.max(...selected.map((l) => l.match));
    return new Set(selected.filter((l) => l.match === max).map((l) => l.id));
  }
  if (key === "grade") {
    const max = Math.max(...selected.map((l) => GRADE_RANK[l.grade]));
    return new Set(selected.filter((l) => GRADE_RANK[l.grade] === max).map((l) => l.id));
  }
  if (key === "verified") {
    return new Set(selected.filter((l) => l.verified).map((l) => l.id));
  }
  if (key === "discount") {
    const max = Math.max(...selected.map(discountPercent));
    return new Set(selected.filter((l) => discountPercent(l) === max).map((l) => l.id));
  }
  // shipping: free (0) wins; if nobody is free, the cheapest shipping wins.
  const min = Math.min(...selected.map((l) => l.shipping));
  return new Set(selected.filter((l) => l.shipping === min).map((l) => l.id));
}

/**
 * The single "top match" recommendation the hero, value section and closing CTA all read from —
 * highest AI match % among the current selection, ties broken by lower price. This is the one
 * live derived value the brief requires the closing CTA to quote instead of a static number.
 */
export function topMatch(selected: Listing[]): Listing | null {
  if (selected.length === 0) return null;
  return [...selected].sort((a, b) => b.match - a.match || a.price - b.price)[0];
}

import {
  BadgeCheck,
  Leaf,
  ShieldCheck,
  Tag,
  Zap,
  type LucideIcon,
} from "lucide-react";

// ---------------------------------------------------------------------------
// The five priority factors. Their order in this record is irrelevant — what
// matters is the ORDER THE VIEWER PUTS THEM IN, held as a `FactorKey[]`
// elsewhere (see DEFAULT_ORDER below and the `order` state in LandingShell).
// ---------------------------------------------------------------------------
export const FACTOR_KEYS = [
  "price",
  "speed",
  "condition",
  "trust",
  "sustainability",
] as const;

export type FactorKey = (typeof FACTOR_KEYS)[number];

export const FACTORS: Record<FactorKey, { label: string; caption: string; icon: LucideIcon }> = {
  price: { label: "Price", caption: "Lower cost after discount", icon: Tag },
  speed: { label: "Speed of sale", caption: "Ships fast, ready now", icon: Zap },
  condition: { label: "Condition match", caption: "Grade fits how you'll use it", icon: BadgeCheck },
  trust: { label: "Seller trust", caption: "Verified history, no surprises", icon: ShieldCheck },
  sustainability: { label: "Sustainability", caption: "Trade-in credit, less waste", icon: Leaf },
};

// A buyer who hasn't touched the stack yet gets a reasonable, non-arbitrary starting
// order rather than an unranked or alphabetical one: price first, then does the
// condition grade match their use, then trust, then speed, then eco credit.
export const DEFAULT_ORDER: FactorKey[] = ["price", "condition", "trust", "speed", "sustainability"];

// ---------------------------------------------------------------------------
// Weighting scheme (documented, deterministic, monotonic):
// rank 1 (first in the order array) carries weight 5, rank 2 carries 4, ...
// rank 5 carries 1. Reused everywhere a weight is needed — never redeclared.
// ---------------------------------------------------------------------------
export const TOTAL_WEIGHT = FACTOR_KEYS.length * (FACTOR_KEYS.length + 1) / 2; // 5+4+3+2+1 = 15
export const MAX_FACTOR_SCORE = 10;
export const MAX_POSSIBLE_SCORE = MAX_FACTOR_SCORE * TOTAL_WEIGHT; // 150

export function rankToWeights(order: FactorKey[]): Record<FactorKey, number> {
  const weights = {} as Record<FactorKey, number>;
  order.forEach((key, i) => {
    weights[key] = order.length - i;
  });
  return weights;
}

// ---------------------------------------------------------------------------
// Fixed listing pool (4 items) with hardcoded per-factor scores (1-10 scale).
// Hand-verified: the default order below picks a DIFFERENT winner than at
// least two other orderings — see the worked examples in the brief notes.
// ---------------------------------------------------------------------------
export type Listing = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  grade: string;
  verifiedLabel: string;
  priceBefore: number;
  priceAfter: number;
  scores: Record<FactorKey, number>;
};

export const LISTINGS: Listing[] = [
  {
    id: "iphone-13-pro",
    title: "iPhone 13 Pro",
    subtitle: "128GB · Graphite",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=480&h=480&fit=crop&q=80",
    imageAlt: "Refurbished iPhone photographed against a neutral studio background",
    grade: "Grade A-",
    verifiedLabel: "Verified Seller",
    priceBefore: 710,
    priceAfter: 489,
    scores: { price: 7, speed: 4, condition: 9, trust: 9, sustainability: 6 },
  },
  {
    id: "macbook-air-m1",
    title: "MacBook Air M1",
    subtitle: "256GB · Space Gray",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=480&h=480&fit=crop&q=80",
    imageAlt: "Refurbished laptop, closed, photographed against a neutral studio background",
    grade: "Grade A",
    verifiedLabel: "Verified Seller",
    priceBefore: 999,
    priceAfter: 679,
    scores: { price: 5, speed: 8, condition: 6, trust: 8, sustainability: 9 },
  },
  {
    id: "galaxy-s22",
    title: "Samsung Galaxy S22",
    subtitle: "128GB · Phantom Black",
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=480&h=480&fit=crop&q=80",
    imageAlt: "Refurbished Android smartphone photographed against a neutral studio background",
    grade: "Grade B+",
    verifiedLabel: "Verified Seller",
    priceBefore: 560,
    priceAfter: 349,
    scores: { price: 9, speed: 9, condition: 5, trust: 6, sustainability: 4 },
  },
  {
    id: "sony-wh1000xm4",
    title: "Sony WH-1000XM4",
    subtitle: "Over-ear · Black",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=480&h=480&fit=crop&q=80",
    imageAlt: "Refurbished over-ear headphones photographed against a neutral studio background",
    grade: "Grade B+",
    verifiedLabel: "Verified Seller",
    priceBefore: 280,
    priceAfter: 179,
    scores: { price: 6, speed: 10, condition: 8, trust: 5, sustainability: 6 },
  },
];

export function discountPct(listing: Pick<Listing, "priceBefore" | "priceAfter">): number {
  return Math.round((1 - listing.priceAfter / listing.priceBefore) * 100);
}

export function formatUSD(n: number): string {
  return `$${n.toLocaleString("en-US")}`;
}

function listingScore(listing: Listing, weights: Record<FactorKey, number>): number {
  return FACTOR_KEYS.reduce((sum, key) => sum + listing.scores[key] * weights[key], 0);
}

function listingMatchPct(listing: Listing, weights: Record<FactorKey, number>): number {
  return Math.round((listingScore(listing, weights) / MAX_POSSIBLE_SCORE) * 100);
}

export type RankedListing = Listing & { score: number; matchPct: number; rank: number };

export type Derived = {
  weights: Record<FactorKey, number>;
  ranked: RankedListing[];
  winner: RankedListing;
};

/**
 * THE single source of truth. Every live number shown anywhere on this page — the hero's cited
 * stat line, the weight-bar fractions, the top-pick card's match %, the full-rankings list, and
 * the closing CTA's figures — is read off the object this function returns for the CURRENT
 * `order`. Nothing downstream re-derives a number a different way or hardcodes a look-alike.
 *
 * Tie-break: `Array.prototype.sort` is stable, and ties are additionally broken by `id` so two
 * listings can never share a rank or silently both read as "the winner" — there's no sentinel
 * accumulator value for a tie to hide behind.
 */
export function deriveRanking(order: FactorKey[]): Derived {
  const weights = rankToWeights(order);
  const scored = LISTINGS.map((listing) => ({
    ...listing,
    score: listingScore(listing, weights),
    matchPct: listingMatchPct(listing, weights),
  }));
  const sorted = [...scored].sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  const ranked: RankedListing[] = sorted.map((listing, i) => ({ ...listing, rank: i + 1 }));
  return { weights, ranked, winner: ranked[0] };
}

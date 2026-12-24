// Fixed, deterministic deck for the swipe-decision stack. No Math.random, no Date.now, no
// `new Date()` — every listing is a literal, the array order is the deal order (no shuffle on
// load), and every derived number below is a pure function of the fixed decisions list, so the
// same sequence of swipes always produces the same taste profile, on this render or the next.

export type Decision = "accepted" | "rejected";
export type Era = "Vintage" | "Modern";
export type PriceTier = "Budget" | "Mid" | "Premium";

export interface Listing {
  id: string;
  name: string;
  category: string;
  era: Era;
  priceTier: PriceTier;
  conditionGrade: string;
  matchPct: number;
  verification: string;
  price: number;
  retailPrice: number;
  reasoning: string[]; // "why the AI picked this" tags
  image: { id: string; alt: string };
}

// Six pieces, one pass through the catalog, deliberately spread across six different categories,
// both eras and all three price tiers — a flat deck would make the mode-based taste profile read
// as a coin flip instead of an actual signal.
export const LISTINGS: Listing[] = [
  {
    id: "selvedge-straight-jean",
    name: "Raw Selvedge Straight-Leg Jean",
    category: "Denim",
    era: "Vintage",
    priceTier: "Mid",
    conditionGrade: "A-",
    matchPct: 94,
    verification: "Seller verified, 4.8-star rating",
    price: 68,
    retailPrice: 145,
    reasoning: [
      "Matches your saved inseam, 32-length",
      "Selvedge seam intact, no fraying at intake",
      "Priced under this week's comparable resales",
    ],
    image: { id: "1541099649105-f69ad21f3246", alt: "A pair of folded raw denim jeans against a plain background" },
  },
  {
    id: "shearling-collar-coat",
    name: "Shearling-Collar Wool Coat",
    category: "Outerwear",
    era: "Vintage",
    priceTier: "Premium",
    conditionGrade: "B+",
    matchPct: 89,
    verification: "Authenticated by repick specialist",
    price: 210,
    retailPrice: 420,
    reasoning: [
      "Shearling collar shows no matting under inspection",
      "Lining and buttons original, not re-set",
      "Discontinued colorway, holding resale value",
    ],
    image: { id: "1551028719-00167b16eac5", alt: "A camel wool coat laid flat against a plain background" },
  },
  {
    id: "cable-knit-cardigan",
    name: "Cable-Knit Wool Cardigan",
    category: "Knitwear",
    era: "Modern",
    priceTier: "Budget",
    conditionGrade: "A",
    matchPct: 91,
    verification: "Seller verified, smoke-free home",
    price: 42,
    retailPrice: 95,
    reasoning: [
      "No pilling across the knit, checked at intake",
      "Matches your saved size, Medium",
      "Under the budget ceiling on your saved search",
    ],
    image: { id: "1434389677669-e08b4cac3105", alt: "A cream cable-knit cardigan against a plain background" },
  },
  {
    id: "structured-leather-tote",
    name: "Structured Leather Tote",
    category: "Bags",
    era: "Modern",
    priceTier: "Premium",
    conditionGrade: "A-",
    matchPct: 86,
    verification: "Authenticated by repick specialist",
    price: 260,
    retailPrice: 540,
    reasoning: [
      "Hardware shows no tarnish under inspection",
      "Full authentication certificate included",
      "Corners and base show light wear only",
    ],
    image: { id: "1548036328-c9fa89d128fa", alt: "A structured brown leather tote bag against a plain background" },
  },
  {
    id: "suede-chelsea-boots",
    name: "Suede Chelsea Boots",
    category: "Footwear",
    era: "Vintage",
    priceTier: "Mid",
    conditionGrade: "B+",
    matchPct: 90,
    verification: "Seller verified, 4.9-star rating",
    price: 76,
    retailPrice: 160,
    reasoning: [
      "Matches your saved size, EU 42",
      "Sole wear under 10%, logged with photos",
      "Heel and welt intact, no repairs on file",
    ],
    image: { id: "1549298916-b41d501d3772", alt: "A pair of suede chelsea boots against a plain background" },
  },
  {
    id: "slip-midi-dress",
    name: "Bias-Cut Slip Midi Dress",
    category: "Dresses",
    era: "Modern",
    priceTier: "Mid",
    conditionGrade: "A",
    matchPct: 93,
    verification: "Seller verified, 4.9-star rating",
    price: 58,
    retailPrice: 120,
    reasoning: [
      "Matches your saved size, Small",
      "No snags or sun fade, checked at intake",
      "Steady resale demand for this cut",
    ],
    image: { id: "1572804013309-59a88b7e92f1", alt: "A satin slip midi dress against a plain background" },
  },
];

export function retailDiscountPct(listing: Listing): number {
  return Math.round((1 - listing.price / listing.retailPrice) * 100);
}

export function formatUsd(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

export interface TasteProfile {
  likedCount: number;
  passedCount: number;
  remaining: number;
  topCategory: string | null;
  topEra: Era | null;
  topPriceTier: PriceTier | null;
  avgMatchPct: number | null;
}

// Picks the most frequent value in `values`, breaking ties by whichever value appeared FIRST —
// i.e. whichever was accepted earliest in the swipe sequence. Because the loop only replaces the
// leader on a STRICT count increase, the first value to reach the current maximum keeps that spot
// until something else strictly beats it, which makes the result a pure function of swipe order,
// never a coin flip or an object-iteration accident.
function modeOf<T>(values: T[]): T | null {
  if (values.length === 0) return null;
  const counts = new Map<T, number>();
  let best = values[0];
  let bestCount = 0;
  for (const value of values) {
    const count = (counts.get(value) ?? 0) + 1;
    counts.set(value, count);
    if (count > bestCount) {
      bestCount = count;
      best = value;
    }
  }
  return best;
}

// The one function every component on the route reads from — the hero's live tally, the
// showcase's default filter, the value section's third pillar, and the closing headline all call
// this with the SAME `likedIds` the deck produced and render whatever it returns. None of them
// re-derive their own copy of "top category" or "average match," which is what keeps the closing
// section's echo from drifting into a hand-typed line that stops matching what was actually swiped.
export function computeTasteProfile(cursor: number, likedIds: string[]): TasteProfile {
  const liked = LISTINGS.filter((l) => likedIds.includes(l.id));
  const passedCount = cursor - liked.length;
  const remaining = LISTINGS.length - cursor;

  if (liked.length === 0) {
    return {
      likedCount: 0,
      passedCount,
      remaining,
      topCategory: null,
      topEra: null,
      topPriceTier: null,
      avgMatchPct: null,
    };
  }

  const avgMatchPct = Math.round(liked.reduce((sum, l) => sum + l.matchPct, 0) / liked.length);

  return {
    likedCount: liked.length,
    passedCount,
    remaining,
    topCategory: modeOf(liked.map((l) => l.category)),
    topEra: modeOf(liked.map((l) => l.era)),
    topPriceTier: modeOf(liked.map((l) => l.priceTier)),
    avgMatchPct,
  };
}

// The one sentence-builder every section quotes verbatim (or a short form of it) instead of
// writing its own phrasing of the same numbers. Matches the brief's own worked example in shape:
// "mostly vintage denim, mid-range price."
export function profileSentence(profile: TasteProfile): string {
  if (profile.likedCount === 0) {
    return "Your taste profile will start the moment you accept your first piece.";
  }
  const era = profile.topEra?.toLowerCase() ?? "";
  const category = profile.topCategory?.toLowerCase() ?? "pieces";
  const tier = profile.topPriceTier ?? "Mid";
  return `Mostly ${era} ${category} \u00b7 ${tier.toLowerCase()}-range price \u00b7 ${profile.avgMatchPct}% avg. match`;
}

// Short form used where space is tight (the closing CTA headline and the showcase's filter
// default) — still a direct read of the same profile object, just a shorter template.
export function profileShortLabel(profile: TasteProfile): string {
  if (profile.likedCount === 0 || !profile.topCategory) return "the whole catalog";
  return profile.topCategory;
}

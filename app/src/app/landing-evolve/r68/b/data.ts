// Fixed, deterministic fixtures for the r68/b candidate ("Two Signatures"). Nothing here reads the
// clock or a random source — every "live" number on the page is a pure function of the one trust
// dial (`weightPct`, 0–100), recomputed from this array on every render. No network call, no
// backend, no schedule.
//
// The core mechanism: each listing carries two independent condition scores — `sellerScore` (what
// the seller wrote) and `verifiedScore` (what repick's own inspection found, or the seller's score
// again if repick hasn't inspected it yet). The dial blends them. Moving it doesn't swap between a
// few canned states — it recomputes a real weighted average for all nine listings at once, which is
// why the ranking, the grade letters and the aggregate counts below all move continuously and stay
// causally consistent with wherever the dial sits.

export type Grade = "A" | "A-" | "B+" | "B" | "C";

export interface Listing {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  retailPrice: number;
  matchPercent: number; // 0-100, fixed AI search-match score — unaffected by the dial
  sellerScore: number; // 0-100, condition as the seller described it
  verifiedScore: number; // 0-100, condition repick's own inspection found (== sellerScore if unverified)
  verified: boolean; // has repick actually run an inspection pass on this one yet?
  sellerClaim: string; // the seller's own words
  verifiedNote: string; // what repick's inspection actually found (or "not yet" if unverified)
  matchReasons: string[];
  image: string;
  imageAlt: string;
}

export const LISTINGS: Listing[] = [
  {
    id: "hm-aeron-b",
    name: "Aeron chair, size B",
    brand: "Herman Miller",
    category: "Office",
    price: 605,
    retailPrice: 1395,
    matchPercent: 94,
    sellerScore: 92,
    verifiedScore: 96,
    verified: true,
    sellerClaim: "Like new.",
    verifiedNote: "PostureFit SL confirmed intact; arms adjust through their full range.",
    matchReasons: ["Size B frame — exact match for your filter", "Arms adjust through full range, confirmed"],
    image: "https://images.unsplash.com/photo-1589884629530-d1b0deb7e26c",
    imageAlt: "Black Herman Miller Aeron office chair",
  },
  {
    id: "cb2-peekaboo",
    name: "Peekaboo coffee table",
    brand: "CB2",
    category: "Living room",
    price: 299,
    retailPrice: 599,
    matchPercent: 81,
    sellerScore: 90,
    verifiedScore: 74,
    verified: true,
    sellerClaim: "Excellent, no flaws.",
    verifiedNote: "A hairline scuff on one acrylic edge, visible under raking light.",
    matchReasons: ["Acrylic base, glass top — matches your material filter"],
    image: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c",
    imageAlt: "Clear acrylic coffee table with a glass top",
  },
  {
    id: "we-console",
    name: "Console table, oak veneer",
    brand: "West Elm",
    category: "Entryway",
    price: 265,
    retailPrice: 620,
    matchPercent: 72,
    sellerScore: 70,
    verifiedScore: 70,
    verified: false,
    sellerClaim: "Minor wear, noted honestly by the seller.",
    verifiedNote: "Not yet inspected — the seller's note is the only record so far.",
    matchReasons: ["Closest width match for your entryway measurement"],
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7",
    imageAlt: "Narrow oak console table against a wall",
  },
  {
    id: "muuto-credenza",
    name: "Credenza, ash",
    brand: "Muuto",
    category: "Storage",
    price: 510,
    retailPrice: 999,
    matchPercent: 88,
    sellerScore: 95,
    verifiedScore: 79,
    verified: true,
    sellerClaim: "Flawless.",
    verifiedNote: "Sliding door sticks slightly; interior shelf has a faint press mark.",
    matchReasons: ["Sliding-door storage filter, matched", "Interior dimensions fit your media unit"],
    image: "https://images.unsplash.com/photo-1519947486511-46149fa0a254",
    imageAlt: "Light ash wood credenza with sliding doors",
  },
  {
    id: "article-sven",
    name: "Sven sofa, 3-seat",
    brand: "Article",
    category: "Living room",
    price: 890,
    retailPrice: 1699,
    matchPercent: 90,
    sellerScore: 81,
    verifiedScore: 91,
    verified: true,
    sellerClaim: "Good condition, one cushion redone.",
    verifiedNote: "Re-stuffed cushion matches the original density; frame is untouched.",
    matchReasons: ["Tan leather, track-arm filter, matched", "Local pickup inside your delivery radius"],
    image: "https://images.unsplash.com/photo-1540574163026-643ea20ade25",
    imageAlt: "Tan leather sofa with tufted seat cushions",
  },
  {
    id: "rb-walnut",
    name: "Dining table, walnut, 84″",
    brand: "Room & Board",
    category: "Dining",
    price: 1540,
    retailPrice: 2800,
    matchPercent: 76,
    sellerScore: 88,
    verifiedScore: 69,
    verified: true,
    sellerClaim: "Resealed, like new.",
    verifiedNote: "Resealing confirmed, but the leaf seam shows separation under load.",
    matchReasons: ["Seats 8 with the included leaf"],
    image: "https://images.unsplash.com/photo-1617104551722-3b2d51366400",
    imageAlt: "Long walnut dining table set for eight",
  },
  {
    id: "dwr-eames",
    name: "Lounge chair & ottoman",
    brand: "Eames (DWR)",
    category: "Living room",
    price: 2250,
    retailPrice: 6895,
    matchPercent: 97,
    sellerScore: 93,
    verifiedScore: 98,
    verified: true,
    sellerClaim: "Authentic, excellent condition.",
    verifiedNote: "Serial number verified; shell has no delamination at any seam.",
    matchReasons: ["Rosewood veneer, black leather — exact filter match", "Authenticity verified by serial number"],
    image: "https://images.unsplash.com/photo-1567016432779-094069958ea5",
    imageAlt: "Mid-century lounge chair and ottoman in black leather and dark wood",
  },
  {
    id: "hm-soft-pad",
    name: "Soft Pad ottoman",
    brand: "Herman Miller",
    category: "Living room",
    price: 455,
    retailPrice: 899,
    matchPercent: 85,
    sellerScore: 85,
    verifiedScore: 85,
    verified: false,
    sellerClaim: "Faint crease at the front edge, noted by the seller.",
    verifiedNote: "Not yet inspected — this one was listed three hours ago.",
    matchReasons: ["Leather upholstery requirement, matched"],
    image: "https://images.unsplash.com/photo-1550254478-ead40cc54513",
    imageAlt: "Black leather ottoman with chrome legs",
  },
  {
    id: "blu-dot-shelf",
    name: "Shelving system, walnut",
    brand: "Blu Dot",
    category: "Storage",
    price: 235,
    retailPrice: 450,
    matchPercent: 79,
    sellerScore: 91,
    verifiedScore: 68,
    verified: true,
    sellerClaim: "Excellent.",
    verifiedNote: "Base shelf shows scuffing consistent with floor contact — understated in the listing.",
    matchReasons: ["Open shelving under 60″ wide"],
    image: "https://images.unsplash.com/photo-1594620302200-9a762244a156",
    imageAlt: "Walnut shelving unit against a white wall",
  },
];

export const LISTING_COUNT = LISTINGS.length;

// --- Trust dial domain ---------------------------------------------------------------------------

export const WEIGHT_MIN = 0;
export const WEIGHT_MAX = 100;
export const WEIGHT_STEP = 1;
// Default sits away from both ends and away from the exact midpoint on purpose: at 70 the blended
// grade already differs from the seller's own grade for six of the nine listings (see below), so the
// very first render proves the mechanism instead of showing two identical numbers at rest.
export const DEFAULT_WEIGHT = 70;

export function formatPrice(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

export function discountPercent(l: Listing): number {
  return Math.round((1 - l.price / l.retailPrice) * 100);
}

/** The one blend function every section shares — a weighted average, not a lookup between states. */
export function blendedScore(l: Listing, weightPct: number): number {
  const w = weightPct / 100;
  return Math.round(l.sellerScore * (1 - w) + l.verifiedScore * w);
}

export function gradeFromScore(score: number): Grade {
  if (score >= 93) return "A";
  if (score >= 85) return "A-";
  if (score >= 75) return "B+";
  if (score >= 65) return "B";
  return "C";
}

export interface EnrichedListing extends Listing {
  blended: number;
  grade: Grade;
  sellerGrade: Grade;
  flipped: boolean;
  direction: "up" | "down" | "none";
}

/** Lifted once at the page level and threaded everywhere else — see page.tsx. */
export function enrichListings(weightPct: number): EnrichedListing[] {
  return LISTINGS.map((l) => {
    const blended = blendedScore(l, weightPct);
    const grade = gradeFromScore(blended);
    const sellerGrade = gradeFromScore(l.sellerScore);
    return {
      ...l,
      blended,
      grade,
      sellerGrade,
      flipped: grade !== sellerGrade,
      direction: blended > l.sellerScore ? "up" : blended < l.sellerScore ? "down" : "none",
    };
  });
}

export function sortByBlended(list: EnrichedListing[]): EnrichedListing[] {
  return [...list].sort((a, b) => b.blended - a.blended || b.matchPercent - a.matchPercent);
}

export interface Rollup {
  avgBlended: number;
  flipCount: number;
  improvedCount: number;
  loweredCount: number;
}

export function rollup(list: EnrichedListing[]): Rollup {
  const avgBlended = Math.round(list.reduce((sum, l) => sum + l.blended, 0) / list.length);
  const flipCount = list.filter((l) => l.flipped).length;
  const improvedCount = list.filter((l) => l.direction === "up").length;
  const loweredCount = list.filter((l) => l.direction === "down").length;
  return { avgBlended, flipCount, improvedCount, loweredCount };
}

/** Beam tilt in degrees, rounded to 2 decimals. 0 = fully trust the seller, 100 = fully trust repick. */
export function tiltDegrees(weightPct: number): number {
  const deg = ((weightPct - 50) / 50) * 12;
  return Math.round(deg * 100) / 100;
}

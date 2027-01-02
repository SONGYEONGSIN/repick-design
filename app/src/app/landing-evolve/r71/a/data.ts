// Deterministic content for the True Frame redo. No Math.random / Date.now anywhere —
// every number on this page is computed from these fixed inputs.

export type Category = "Rangefinders" | "Lenses" | "Medium Format" | "Cases";

export type Item = {
  id: string;
  name: string;
  category: Category;
  /** Seller's self-reported condition score, 0-100 — what the listing claims. */
  sellerScore: number;
  /** repick's own macro-inspection score for the same unit, 0-100. */
  repickScore: number;
  /** The seller's asking price. */
  listingPrice: number;
  /** What repick actually certifies the unit at once the inspection photo is factored in. */
  verifiedPrice: number;
  sellerPhoto: string; // images.unsplash.com/<sellerPhoto>
  matchTags: string[];
  /** AI match confidence against a buyer's stated kit/budget, 0-100. */
  matchPercent: number;
};

export const items: Item[] = [
  {
    id: "meridian-ii",
    name: "Meridian II 35mm Rangefinder",
    category: "Rangefinders",
    sellerScore: 91,
    repickScore: 57,
    listingPrice: 780,
    verifiedPrice: 612,
    sellerPhoto: "photo-1495707902641-75cac588d2e9",
    matchTags: ["Full-frame shooters", "Low shutter count", "Street photography"],
    matchPercent: 96,
  },
  {
    id: "aperture-50",
    name: "Aperture 50mm f/1.4 Prime",
    category: "Lenses",
    sellerScore: 88,
    repickScore: 64,
    listingPrice: 420,
    verifiedPrice: 356,
    sellerPhoto: "photo-1500634245200-e5245c7574ef",
    matchTags: ["Fast glass", "Portrait shooters", "Minimal haze"],
    matchPercent: 89,
  },
  {
    id: "fathom-6x7",
    name: "Fathom 6x7 Medium Format",
    category: "Medium Format",
    sellerScore: 85,
    repickScore: 52,
    listingPrice: 1240,
    verifiedPrice: 948,
    sellerPhoto: "photo-1516035069371-29a1b244cc32",
    matchTags: ["Large negatives", "Studio work", "Light seal replaced"],
    matchPercent: 78,
  },
  {
    id: "transit-case",
    name: "Transit Hard Case",
    category: "Cases",
    sellerScore: 94,
    repickScore: 80,
    listingPrice: 140,
    verifiedPrice: 126,
    sellerPhoto: "photo-1521405924368-64c5b84bea60",
    matchTags: ["Travel-ready", "Foam-lined", "Weather-sealed latch"],
    matchPercent: 83,
  },
  {
    id: "horizon-28",
    name: "Horizon 28mm Wide Prime",
    category: "Lenses",
    sellerScore: 83,
    repickScore: 61,
    listingPrice: 310,
    verifiedPrice: 258,
    sellerPhoto: "photo-1519638399535-1b036603ac77",
    matchTags: ["Wide-angle", "Landscape shooters", "Clean aperture blades"],
    matchPercent: 91,
  },
  {
    id: "quietline-tlr",
    name: "Quietline TLR Twin-Lens",
    category: "Medium Format",
    sellerScore: 89,
    repickScore: 55,
    listingPrice: 960,
    verifiedPrice: 724,
    sellerPhoto: "photo-1511707171634-5f897ff02aa9",
    matchTags: ["Waist-level shooters", "Film collectors", "Fresh light seals"],
    matchPercent: 72,
  },
];

/** Builds a fixed-id Unsplash URL — a real photo host, not a randomized one. */
export function unsplashUrl(photoId: string, width: number): string {
  return `https://images.unsplash.com/${photoId}?w=${width}&q=80&auto=format&fit=crop`;
}

export const featured = items[0];
// The inspection photo is repick's own macro shot of the featured unit — distinct
// from its listing photo above, since the hero wipe is a comparison between the two.
export const featuredInspectionPhoto = "photo-1452780212940-6f5c0d14d848";

export const categories: Category[] = ["Rangefinders", "Lenses", "Medium Format", "Cases"];

/** Condition-grade bands. Shared by the hero's live readout and the grid's static badges. */
export function gradeForScore(score: number): string {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 70) return "A-";
  if (score >= 60) return "B+";
  if (score >= 50) return "B";
  if (score >= 40) return "B-";
  if (score >= 30) return "C+";
  return "C";
}

/** Linear interpolation — the continuous function the hero drag position feeds. */
export function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

/** Percentage saved once the verified price replaces the listing price. */
export function discountPercent(item: Item): number {
  return ((item.listingPrice - item.verifiedPrice) / item.listingPrice) * 100;
}

/**
 * The three stat tiles the Value section's inspection toggle drives. With the
 * toggle off it reports what the seller-only listings claim; flipping it on
 * recomputes all three from repick's inspection data instead — one boolean,
 * three numbers, no step in between.
 */
export function catalogStats(inspectionIncluded: boolean) {
  const avgScore =
    items.reduce((sum, item) => sum + (inspectionIncluded ? item.repickScore : item.sellerScore), 0) /
    items.length;
  const avgDiscount = inspectionIncluded
    ? items.reduce((sum, item) => sum + discountPercent(item), 0) / items.length
    : 0;
  const certifiedCount = inspectionIncluded ? items.length : 0;
  return { avgScore, avgDiscount, certifiedCount };
}

export const testimonials = [
  {
    name: "Priya Narayanan",
    role: "Bought a Meridian II",
    quote:
      "I dragged the handle all the way across before I paid. Seeing the exact dust I was buying into is the only reason I trusted a $600 camera from a stranger's listing.",
    avatar: "photo-1494790108377-be9c29b29330",
  },
  {
    name: "Owen Castellanos",
    role: "Sold a Fathom 6x7",
    quote:
      "repick's inspection shot found haze my own photo didn't show. The lower certified price still sold faster than my original listing did.",
    avatar: "photo-1500648767791-00dcc994a43e",
  },
  {
    name: "Mireille Dubois",
    role: "Bought two Aperture primes",
    quote:
      "Every other resale site shows you the seller's best angle. repick shows you the worst one too, then prices it like it means that.",
    avatar: "photo-1544005313-94ddf0286df2",
  },
];

export const faqs = [
  {
    q: "What does the inspection photo actually show?",
    a: "A macro frame repick's own graders take of the exact unit — the same glass, body, or case you'd receive, not a stock photo of the model.",
  },
  {
    q: "Does the price only ever go down?",
    a: "On this page, yes — every unit shown was photographed at its seller's best angle, so inspection only ever finds more than the listing showed. Across the full catalog it runs both ways; underpriced units get a bump too.",
  },
  {
    q: "Can I see the inspection before I buy?",
    a: "Yes — every listing ships with its own True Frame wipe, not just the ones on this page.",
  },
];

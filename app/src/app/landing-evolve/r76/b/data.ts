// Latchwell — one verified seller, five verified watches, laid out as a trust network.
// Every number below is a hand-typed literal. Node coordinates are a fixed pentagon around the
// seller's center point (50, 50 on a 0–100 SVG viewBox), computed once on paper with
// cx + r·cos(θ), cy + r·sin(θ) at r = 36 and θ stepping 72° apart, then rounded to 2 decimals
// and pasted in as plain numbers — nothing here is re-derived from trigonometry at runtime.

export const MARKETPLACE_NAME = "Latchwell";
export const CATEGORY_LABEL = "Pre-owned watches, checked seller by seller";

export const SELLER = {
  name: "Nova Timepieces",
  memberSince: 2019,
  totalSales: 312,
  disputes: 0,
  rating: 4.9,
};

export type WatchListing = {
  id: string;
  name: string;
  shortCode: string; // two-letter tag shown on the node button itself
  x: number; // fixed, hand-placed SVG coordinate, 0–100
  y: number;
  size: string;
  conditionGrade: string;
  matchPercent: number;
  trustWeight: number; // 0–100, drives edge thickness + opacity, independent of matchPercent
  verificationLabel: string;
  matchTags: string[];
  checklist: string[]; // why this edge carries the trust weight it does, most-verified first
  originalUsd: number;
  priceUsd: number;
};

export const LISTINGS: WatchListing[] = [
  {
    id: "heritage-diver-200",
    name: "Heritage Diver 200",
    shortCode: "HD",
    x: 50.0,
    y: 14.0,
    size: "40mm, steel bracelet",
    conditionGrade: "A",
    matchPercent: 94,
    trustWeight: 96,
    verificationLabel: "Seller-verified",
    matchTags: ["Box & papers included", "Recently serviced"],
    checklist: [
      "Photo matched against manufacturer serial registry",
      "Third-party horologist authentication passed",
      "Seller history: 312 sales, 0 disputes",
    ],
    originalUsd: 2400,
    priceUsd: 1872,
  },
  {
    id: "pilot-gmt-42",
    name: "Pilot GMT 42",
    shortCode: "PG",
    x: 84.24,
    y: 38.88,
    size: "42mm, leather strap",
    conditionGrade: "A-",
    matchPercent: 88,
    trustWeight: 90,
    verificationLabel: "Seller-verified",
    matchTags: ["Same era as your saved search", "Full service record"],
    checklist: [
      "Photo matched against listing archive",
      "Third-party horologist authentication passed",
      "Seller history: 312 sales, 0 disputes",
    ],
    originalUsd: 1800,
    priceUsd: 1476,
  },
  {
    id: "classic-dress-36",
    name: "Classic Dress 36",
    shortCode: "CD",
    x: 71.16,
    y: 79.12,
    size: "36mm, steel case",
    conditionGrade: "B+",
    matchPercent: 81,
    trustWeight: 74,
    verificationLabel: "Photo-verified",
    matchTags: ["Rare dial color", "Original crown"],
    checklist: [
      "Photo matched against listing archive",
      "Seller history: 312 sales, 0 disputes",
    ],
    originalUsd: 1200,
    priceUsd: 1020,
  },
  {
    id: "chrono-field-40",
    name: "Chrono Field 40",
    shortCode: "CF",
    x: 28.84,
    y: 79.12,
    size: "40mm, canvas strap",
    conditionGrade: "B",
    matchPercent: 76,
    trustWeight: 65,
    verificationLabel: "Photo-verified",
    matchTags: ["Lightly worn", "Fast shipping from seller"],
    checklist: [
      "Photo matched against listing archive",
      "Third-party authentication currently in progress",
    ],
    originalUsd: 950,
    priceUsd: 836,
  },
  {
    id: "diver-pro-44",
    name: "Diver Pro 44",
    shortCode: "DP",
    x: 15.76,
    y: 38.88,
    size: "44mm, rubber strap",
    conditionGrade: "B-",
    matchPercent: 69,
    trustWeight: 52,
    verificationLabel: "Unverified photo match",
    matchTags: ["Budget pick", "Newly listed"],
    checklist: ["Photo matched against listing archive"],
    originalUsd: 680,
    priceUsd: 619,
  },
];

export const DEFAULT_LISTING_ID = "heritage-diver-200";

export function getListing(id: string): WatchListing {
  return LISTINGS.find((l) => l.id === id) ?? LISTINGS[0];
}

export function discountPercent(listing: WatchListing): number {
  return Math.round(((listing.originalUsd - listing.priceUsd) / listing.originalUsd) * 100);
}

/** Edge stroke width in SVG units, scaled from trust weight — thicker reads as more checked. */
export function edgeWidth(trustWeight: number): number {
  return Math.round((1 + (trustWeight / 100) * 5) * 100) / 100;
}

/** Edge resting opacity, scaled from trust weight — the data a selection state then overrides. */
export function edgeOpacity(trustWeight: number): number {
  return Math.round((0.32 + (trustWeight / 100) * 0.58) * 100) / 100;
}

/** Three plain, eyeball-able bands — same cutoffs a reader could check against the checklist length. */
export function trustTier(trustWeight: number): "Fully checked" | "Mostly checked" | "Light check" {
  if (trustWeight >= 85) return "Fully checked";
  if (trustWeight >= 60) return "Mostly checked";
  return "Light check";
}

// Derived once from the rows above, not re-typed as a separate round number.
export const AVG_TRUST_WEIGHT =
  Math.round((LISTINGS.reduce((sum, l) => sum + l.trustWeight, 0) / LISTINGS.length) * 10) / 10; // 75.4

export type FieldNote = {
  id: string;
  quote: string;
  name: string;
  listingId: string;
};

export const FIELD_NOTES: FieldNote[] = [
  {
    id: "note-1",
    quote:
      "I almost skipped the Pilot GMT because it had no photos of the movement. Then I saw the edge weight, opened the checklist, and the service record was right there. Bought it the same night.",
    name: "Reiko A.",
    listingId: "pilot-gmt-42",
  },
  {
    id: "note-2",
    quote:
      "The Diver Pro sat at a thin, pale edge for a reason — only a photo match, nothing else yet. I still bought it, but I knew exactly what I was and wasn't getting for the price.",
    name: "Oskar L.",
    listingId: "diver-pro-44",
  },
  {
    id: "note-3",
    quote:
      "Every other site just says 'verified seller' and leaves it there. This one showed me the three checks behind the Heritage Diver's number, so I didn't have to take the badge on faith.",
    name: "Tamsin R.",
    listingId: "heritage-diver-200",
  },
];

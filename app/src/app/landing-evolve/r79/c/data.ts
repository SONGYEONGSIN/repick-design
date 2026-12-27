// Deterministic catalog data + pure comparison logic for the pin-to-compare hero.
// No Math.random / Date.now / new Date anywhere — eviction and tie-breaks use only
// stored array order and the static fields below, so results are identical on
// every render and across server/client (hydration-safe).

export type ConditionGrade = "A" | "B" | "C";

export interface Listing {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  originalPrice: number;
  conditionGrade: ConditionGrade;
  conditionLabel: string;
  verifiedSeller: boolean;
  matchPercent: number;
  estimatedResaleValue: number;
  aiTag: string;
  photoId: string;
  imageAlt: string;
}

export const listings: Listing[] = [
  {
    id: "fleece",
    name: "Patagonia Retro-X Fleece",
    brand: "Patagonia",
    category: "Outerwear",
    price: 128,
    originalPrice: 230,
    conditionGrade: "A",
    conditionLabel: "Excellent",
    verifiedSeller: true,
    matchPercent: 96,
    estimatedResaleValue: 165,
    aiTag: "Rare colorway, minimal pilling",
    photoId: "1591047139829-d91aecb6caea",
    imageAlt: "Folded cream fleece jacket on a flat surface",
  },
  {
    id: "pegasus",
    name: "Nike Air Pegasus '83",
    brand: "Nike",
    category: "Footwear",
    price: 94,
    originalPrice: 150,
    conditionGrade: "B",
    conditionLabel: "Good",
    verifiedSeller: true,
    matchPercent: 91,
    estimatedResaleValue: 120,
    aiTag: "Deadstock sole, light toe crease",
    photoId: "1542291026-7eec264c27ff",
    imageAlt: "White low-top running sneaker against a pink backdrop",
  },
  {
    id: "trucker",
    name: "Levi's Trucker Jacket Type III",
    brand: "Levi's",
    category: "Outerwear",
    price: 68,
    originalPrice: 120,
    conditionGrade: "A",
    conditionLabel: "Excellent",
    verifiedSeller: false,
    matchPercent: 88,
    estimatedResaleValue: 85,
    aiTag: "Vintage stonewash, hardware intact",
    photoId: "1551028719-00167b16eac5",
    imageAlt: "Faded blue denim jacket laid flat",
  },
  {
    id: "rogue",
    name: "Coach Rogue 25 Leather Bag",
    brand: "Coach",
    category: "Bags",
    price: 210,
    originalPrice: 395,
    conditionGrade: "B",
    conditionLabel: "Good",
    verifiedSeller: true,
    matchPercent: 93,
    estimatedResaleValue: 245,
    aiTag: "Hardware authenticated in-house",
    photoId: "1549298916-b41d501d3772",
    imageAlt: "Structured brown leather handbag on a neutral surface",
  },
  {
    id: "betaar",
    name: "Arc'teryx Beta AR Shell",
    brand: "Arc'teryx",
    category: "Outerwear",
    price: 285,
    originalPrice: 480,
    conditionGrade: "A",
    conditionLabel: "Excellent",
    verifiedSeller: true,
    matchPercent: 97,
    estimatedResaleValue: 340,
    aiTag: "Gore-Tex membrane intact, no delamination",
    photoId: "1551489186-cf8726f514f8",
    imageAlt: "Dark green technical hardshell jacket on a hanger",
  },
];

const gradeRank: Record<ConditionGrade, number> = { A: 3, B: 2, C: 1 };

export function discountPercent(listing: Listing): number {
  return Math.round(
    ((listing.originalPrice - listing.price) / listing.originalPrice) * 100
  );
}

export function resaleMargin(listing: Listing): number {
  return listing.estimatedResaleValue - listing.price;
}

export type RowKey = "price" | "condition" | "verified" | "resale";
export type RowResult = "a" | "b" | "tie";

export interface ComparisonRow {
  key: RowKey;
  label: string;
  winner: RowResult;
}

export type ComparisonMode = "default" | "single" | "pair";

export interface Comparison {
  mode: ComparisonMode;
  a: Listing;
  b: Listing | null;
  rows: ComparisonRow[];
  winner: Listing;
  loser: Listing | null;
  winnerRowCount: number;
  /** Winner's resale-margin advantage over the loser (pair mode) or the
   * winner's own resale margin (default / single mode). Always derived,
   * never hardcoded. */
  margin: number;
}

// Deterministic default: highest match% in the fixed array order above.
export const defaultListing: Listing = listings.reduce((best, item) =>
  item.matchPercent > best.matchPercent ? item : best
, listings[0]);

export function compareListings(a: Listing, b: Listing): Comparison {
  const rows: ComparisonRow[] = [
    {
      key: "price",
      label: "Price",
      winner: a.price === b.price ? "tie" : a.price < b.price ? "a" : "b",
    },
    {
      key: "condition",
      label: "Condition grade",
      winner:
        gradeRank[a.conditionGrade] === gradeRank[b.conditionGrade]
          ? "tie"
          : gradeRank[a.conditionGrade] > gradeRank[b.conditionGrade]
            ? "a"
            : "b",
    },
    {
      key: "verified",
      label: "Verified seller",
      winner:
        a.verifiedSeller === b.verifiedSeller
          ? "tie"
          : a.verifiedSeller
            ? "a"
            : "b",
    },
    {
      key: "resale",
      label: "Est. resale value",
      winner:
        a.estimatedResaleValue === b.estimatedResaleValue
          ? "tie"
          : a.estimatedResaleValue > b.estimatedResaleValue
            ? "a"
            : "b",
    },
  ];

  const aWins = rows.filter((r) => r.winner === "a").length;
  const bWins = rows.filter((r) => r.winner === "b").length;

  let winner: Listing;
  if (aWins !== bWins) {
    winner = aWins > bWins ? a : b;
  } else if (a.matchPercent !== b.matchPercent) {
    // Deterministic tie-break #1: higher AI match percent.
    winner = a.matchPercent > b.matchPercent ? a : b;
  } else {
    // Deterministic tie-break #2: fixed catalog order (array index), never random.
    winner = listings.findIndex((l) => l.id === a.id) <=
      listings.findIndex((l) => l.id === b.id)
      ? a
      : b;
  }
  const loser = winner.id === a.id ? b : a;
  const winnerRowCount = Math.max(aWins, bWins);
  const margin = resaleMargin(winner) - resaleMargin(loser);

  return { mode: "pair", a, b, rows, winner, loser, winnerRowCount, margin };
}

export function buildComparison(pinnedIds: string[]): Comparison {
  const pinned = pinnedIds
    .map((id) => listings.find((l) => l.id === id))
    .filter((l): l is Listing => Boolean(l));

  if (pinned.length === 2) {
    return compareListings(pinned[0], pinned[1]);
  }
  if (pinned.length === 1) {
    return {
      mode: "single",
      a: pinned[0],
      b: null,
      rows: [],
      winner: pinned[0],
      loser: null,
      winnerRowCount: 0,
      margin: resaleMargin(pinned[0]),
    };
  }
  return {
    mode: "default",
    a: defaultListing,
    b: null,
    rows: [],
    winner: defaultListing,
    loser: null,
    winnerRowCount: 0,
    margin: resaleMargin(defaultListing),
  };
}

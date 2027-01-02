// Fixed, deterministic deck for the swipe-to-compare stack. No Math.random, no Date.now, no
// `new Date()` anywhere below — every listing is a literal, the ORDER they're declared in is the
// order they're dealt in (no shuffle on load), and every derived number is a pure function of
// those literals, so the same run of decisions always produces the same tray totals.

export type Decision = "kept" | "passed";

export interface Listing {
  id: string;
  name: string;
  category: string;
  conditionGrade: string;
  matchPct: number;
  verification: string;
  price: number;
  retailPrice: number;
  reasoning: string[]; // "why the AI picked this" tags
  image: { id: string; alt: string };
}

// Seven pieces, one pass through the catalog. Deliberately mixed categories (not all furniture)
// since repick resells more than one kind of thing, and a flat price range would make the tray's
// "combined price" feel like a rounding exercise instead of a real running total.
export const LISTINGS: Listing[] = [
  {
    id: "air-max-dawn",
    name: "Air Max Dawn '23",
    category: "Sneakers",
    conditionGrade: "B+",
    matchPct: 92,
    verification: "Verified by repick inspection",
    price: 86,
    retailPrice: 170,
    reasoning: [
      "Matches your saved size, 9.5",
      "Sole wear under 10%, logged with photos",
      "Priced below this week's comparable sales",
    ],
    image: { id: "1549298916-b41d501d3772", alt: "A pair of white and red low-top sneakers against a plain background" },
  },
  {
    id: "retro-x-jacket",
    name: "Patagonia Retro-X Jacket",
    category: "Outerwear",
    conditionGrade: "A-",
    matchPct: 95,
    verification: "Seller verified, 4.9-star rating",
    price: 118,
    retailPrice: 239,
    reasoning: [
      "Matches your saved size, Medium",
      "No pilling on the fleece, zipper tested at intake",
      "Discontinued colorway, holding resale value",
    ],
    image: { id: "1551028719-00167b16eac5", alt: "A cream fleece jacket laid flat against a plain background" },
  },
  {
    id: "bolide-mini",
    name: "Hermes Bolide Mini",
    category: "Bags",
    conditionGrade: "A",
    matchPct: 88,
    verification: "Authenticated by repick specialist",
    price: 3400,
    retailPrice: 7200,
    reasoning: [
      "Full authentication certificate included",
      "Hardware shows no tarnish under inspection",
      "Under the budget ceiling on your saved search",
    ],
    image: { id: "1548036328-c9fa89d128fa", alt: "A structured brown leather handbag against a plain background" },
  },
  {
    id: "datejust-36",
    name: "Rolex Datejust 36mm",
    category: "Watches",
    conditionGrade: "A-",
    matchPct: 90,
    verification: "Movement tested and authenticated",
    price: 6200,
    retailPrice: 8700,
    reasoning: [
      "Service history on file at intake",
      "Bracelet link count matches your wrist size",
      "Priced under last quarter's average resale",
    ],
    image: { id: "1523275335684-37898b6baf30", alt: "A stainless steel wristwatch with a silver dial against a plain background" },
  },
  {
    id: "aeron-remastered",
    name: "Herman Miller Aeron (Remastered)",
    category: "Furniture",
    conditionGrade: "B+",
    matchPct: 97,
    verification: "Seller verified, local pickup available",
    price: 480,
    retailPrice: 1395,
    reasoning: [
      "Size B, matches the spec on your saved search",
      "Mesh shows no tears or sun fade",
      "Pneumatic lift tested at intake",
    ],
    image: { id: "1505843513577-22bb7d21e455", alt: "A black ergonomic mesh office chair against a plain background" },
  },
  {
    id: "canon-ae1",
    name: "Canon AE-1 Program",
    category: "Cameras",
    conditionGrade: "B",
    matchPct: 84,
    verification: "Shutter and meter tested at intake",
    price: 140,
    retailPrice: 280,
    reasoning: [
      "Light seals replaced recently, logged at intake",
      "Meter reads accurate across test rolls",
      "Steady resale demand for this body",
    ],
    image: { id: "1502920917128-1aa500764cbd", alt: "A black 35mm film camera body against a plain background" },
  },
  {
    id: "everyday-backpack",
    name: "Peak Design Everyday Backpack 20L",
    category: "Bags",
    conditionGrade: "A",
    matchPct: 93,
    verification: "Seller verified, smoke-free home",
    price: 95,
    retailPrice: 190,
    reasoning: [
      "Zippers and straps show no fraying",
      "Matches the capacity range on your saved search",
      "Original dividers included, not aftermarket",
    ],
    image: { id: "1553062407-98eeb64c6a62", alt: "A grey camera backpack against a plain background" },
  },
];

// GPA-style scale for averaging letter grades — the only way to add "B+" and "A-" together into
// one number. Declared once here so the hero tray and anywhere else that reads it can't drift
// into two different scales.
const GRADE_SCORE: Record<string, number> = {
  "A+": 4.3,
  A: 4.0,
  "A-": 3.7,
  "B+": 3.3,
  B: 3.0,
  "B-": 2.7,
  "C+": 2.3,
  C: 2.0,
};

// Walks the same scale backward: given an average score, finds the single label whose score sits
// closest to it. Ties resolve to whichever label comes first in GRADE_SCORE, which is deterministic
// since object key order is insertion order in this scale — never a coin flip.
function nearestGradeLabel(score: number): string {
  let best = "A";
  let bestDiff = Infinity;
  for (const [label, value] of Object.entries(GRADE_SCORE)) {
    const diff = Math.abs(value - score);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = label;
    }
  }
  return best;
}

export function retailDiscountPct(listing: Listing): number {
  return Math.round((1 - listing.price / listing.retailPrice) * 100);
}

export function formatUsd(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

export interface TrayTotals {
  keptCount: number;
  combinedPrice: number;
  totalSavings: number;
  avgGradeLabel: string | null; // null when nothing has been kept yet
  avgGradeScore: number | null;
}

// The one function both the hero's tray AND the closing section read. Neither place re-derives
// its own numbers from the decisions list — they call this and render what it returns, so the
// closing section can never show a total that didn't actually come from what got swiped.
export function computeTrayTotals(keptIds: string[]): TrayTotals {
  const kept = LISTINGS.filter((l) => keptIds.includes(l.id));
  if (kept.length === 0) {
    return { keptCount: 0, combinedPrice: 0, totalSavings: 0, avgGradeLabel: null, avgGradeScore: null };
  }
  const combinedPrice = kept.reduce((sum, l) => sum + l.price, 0);
  const totalSavings = kept.reduce((sum, l) => sum + (l.retailPrice - l.price), 0);
  const avgGradeScore = kept.reduce((sum, l) => sum + (GRADE_SCORE[l.conditionGrade] ?? 0), 0) / kept.length;
  return {
    keptCount: kept.length,
    combinedPrice,
    totalSavings,
    avgGradeLabel: nearestGradeLabel(avgGradeScore),
    avgGradeScore,
  };
}

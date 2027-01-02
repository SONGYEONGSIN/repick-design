// Fixed data pool for the r73/c candidate — every number here is typed in by hand, not
// generated at runtime from a random seed or a clock read. Plain hydration safety depends on
// that, and a comparison table that reshuffles on every reload would undercut the one thing this
// device is supposed to prove (that the ranking is honest).

export type Grade = "Excellent (A)" | "Very Good (B+)" | "Good (B)" | "Fair (C+)";

export interface Listing {
  id: string;
  title: string;
  price: number;
  retail: number;
  grade: Grade;
  matchPct: number;
  verified: boolean;
  rangeMi: number;
  motorW: number;
  batteryWh: number;
  matchTags: string[];
}

// Grade letters convert to a 0-100 scale so the value score can blend them with the percentage
// fields below. Numbers are an editorial judgment call (how much a grade step should cost a
// listing), not a store policy — recorded in candidates/c.md rather than left to look inevitable.
export const GRADE_SCORE: Record<Grade, number> = {
  "Excellent (A)": 100,
  "Very Good (B+)": 85,
  "Good (B)": 70,
  "Fair (C+)": 55,
};

export const LISTINGS: Listing[] = [
  {
    id: "aventon",
    title: "Aventon Level.2",
    price: 1050,
    retail: 1799,
    grade: "Excellent (A)",
    matchPct: 95,
    verified: true,
    rangeMi: 60,
    motorW: 750,
    batteryWh: 720,
    matchTags: [
      "Battery holds 94% of its rated capacity on bench test",
      "Commuter mileage only — no trail or towpath wear",
    ],
  },
  {
    id: "radpower",
    title: "Rad Power RadRover 6+",
    price: 980,
    retail: 1999,
    grade: "Very Good (B+)",
    matchPct: 89,
    verified: true,
    rangeMi: 45,
    motorW: 750,
    batteryWh: 614,
    matchTags: [
      "Fat tires show light wear only, tread intact",
      "Original charger and rear rack included",
    ],
  },
  {
    id: "specialized",
    title: "Specialized Turbo Vado 4.0",
    price: 2150,
    retail: 3500,
    grade: "Excellent (A)",
    matchPct: 92,
    verified: true,
    rangeMi: 80,
    motorW: 666,
    batteryWh: 710,
    matchTags: [
      "Mid-drive motor serviced and re-greased at intake",
      "Belt drive inspected — zero rust, zero stretch",
    ],
  },
  {
    id: "lectric",
    title: "Lectric XP 3.0",
    price: 650,
    retail: 999,
    grade: "Good (B)",
    matchPct: 81,
    verified: true,
    rangeMi: 35,
    motorW: 500,
    batteryWh: 468,
    matchTags: [
      "Folding hinge cycle-tested 50 times, no play",
      "Minor paint chips on the frame only, no structural wear",
    ],
  },
  {
    id: "juiced",
    title: "Juiced RipCurrent S",
    price: 1400,
    retail: 2399,
    grade: "Very Good (B+)",
    matchPct: 86,
    verified: false,
    rangeMi: 55,
    motorW: 750,
    batteryWh: 650,
    matchTags: [
      "Seller verification still in progress — check pending",
      "Moped-style frame, low odometer mileage",
    ],
  },
];

export const MAX_COMPARE = 4;
export const MIN_COMPARE = 1;

// The two listings the hero shows above the fold. Picked for contrast (highest value score vs.
// highest match score) rather than by position in the array, so the hero isn't just "the first two
// rows" — see candidates/c.md for why these two specifically.
export const HERO_IDS = ["aventon", "specialized"] as const;

// What the comparison table starts with, before anyone touches a checkbox. Three columns, two
// close scores and one clear leader, so the "Best value" tag has something to prove on first paint.
export const DEFAULT_CHECKED = ["aventon", "radpower", "specialized"];

export function getListing(id: string): Listing {
  const found = LISTINGS.find((l) => l.id === id);
  if (!found) {
    throw new Error(`Unknown listing id: ${id}`);
  }
  return found;
}

export function discountPct(listing: Listing): number {
  return Math.round((1 - listing.price / listing.retail) * 100);
}

// Composite "value score": 35% how well it matches the shopper's stated needs, 35% how deep the
// discount runs, 20% the condition grade, 10% whether the seller is verified yet. Weights sum to
// 1.0 by construction. This is the one number the checkbox toggles are actually driving — every
// other cell in the table is a fixed spec, but this row recomputes with the checked set.
export function valueScore(listing: Listing): number {
  const raw =
    0.35 * listing.matchPct +
    0.35 * discountPct(listing) +
    0.2 * GRADE_SCORE[listing.grade] +
    0.1 * (listing.verified ? 100 : 40);
  return Math.round(raw);
}

export interface BestValue {
  listing: Listing;
  score: number;
}

// Picks the highest value score among whatever is currently checked. Ties fall back to the order
// listings appear in LISTINGS, so the result is always deterministic for a given checked set.
export function bestValueAmong(checkedIds: string[]): BestValue {
  const checked = LISTINGS.filter((l) => checkedIds.includes(l.id));
  let best = checked[0] ?? LISTINGS[0];
  for (const listing of checked) {
    if (valueScore(listing) > valueScore(best)) {
      best = listing;
    }
  }
  return { listing: best, score: valueScore(best) };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export interface SpecRow {
  key: string;
  label: string;
  render: (listing: Listing) => string;
}

export const SPEC_ROWS: SpecRow[] = [
  { key: "price", label: "Price now", render: (l) => formatCurrency(l.price) },
  { key: "retail", label: "Retail price", render: (l) => formatCurrency(l.retail) },
  { key: "discount", label: "Discount vs. retail", render: (l) => `${discountPct(l)}%` },
  { key: "range", label: "Range per charge", render: (l) => `${l.rangeMi} mi` },
  { key: "battery", label: "Battery capacity", render: (l) => `${l.batteryWh} Wh` },
  { key: "motor", label: "Motor power", render: (l) => `${l.motorW} W` },
  { key: "grade", label: "Condition grade", render: (l) => l.grade },
  { key: "verified", label: "Seller verification", render: (l) => (l.verified ? "Verified" : "Pending") },
  { key: "match", label: "AI match score", render: (l) => `${l.matchPct}%` },
];

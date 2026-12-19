// Fixed, deterministic listing pool for repick's camera-gear vertical. No Math.random /
// Date.now / new Date anywhere in this module or anything that reads it -- every number below is
// a hand-authored literal, and every "live" figure the page shows (match count, average discount,
// top match) is pure arithmetic recomputed over whichever subset of this same array currently
// satisfies the visitor's answers. Photo ids are real, fixed Unsplash photos already used for this
// exact camera-gear vertical in prior rounds of this catalog (r65/a, r49/c, r49/b, (marketing)/v21,
// (marketing)/v23) -- reused here rather than guessed, so they're known-good subjects, not a
// randomised image service.

export type UseCase = "travel" | "portrait" | "street" | "video";

export type BudgetTier = "under800" | "mid" | "high" | "open";

export type ConditionTier = "mint" | "light" | "any";

export type AvailabilityTier = "today" | "weeks" | "norush";

export type Grade = "Mint" | "Excellent" | "Good";

export const GRADE_RANK: Record<Grade, number> = { Mint: 3, Excellent: 2, Good: 1 };

export interface Listing {
  id: string;
  name: string;
  category: string;
  useCases: UseCase[];
  price: number;
  retailPrice: number;
  grade: Grade;
  verified: boolean;
  leadDays: number; // 0 = ships today
  matchScore: number; // 0-100, repick's static confidence in the grading + seller history
  sellerLine: string;
  tags: string[]; // AI-match-reasoning tags, 3 per listing
  photoId: string; // images.unsplash.com/photo-<id>
  alt: string;
}

export const LISTINGS: Listing[] = [
  {
    id: "leica-q2",
    name: "Leica Q2",
    category: "Full-frame compact",
    useCases: ["travel", "street"],
    price: 3850,
    retailPrice: 5295,
    grade: "Excellent",
    verified: true,
    leadDays: 0,
    matchScore: 96,
    sellerLine: "Verified seller · 11 trades, zero grading disputes",
    tags: [
      "Fixed 28mm lens in a body small enough for a coat pocket",
      "Shutter count verified under 4,000 actuations",
      "One owner, always kept in its leather half-case",
    ],
    photoId: "1502920917128-1aa500764cbd",
    alt: "Black Leica Q2 full-frame compact camera resting on a wooden table",
  },
  {
    id: "fuji-x100v",
    name: "Fujifilm X100V",
    category: "APS-C compact",
    useCases: ["travel", "street"],
    price: 1150,
    retailPrice: 1599,
    grade: "Mint",
    verified: true,
    leadDays: 3,
    matchScore: 91,
    sellerLine: "Verified seller · 3 years on repick",
    tags: [
      "Hybrid optical/electronic viewfinder, both tested",
      "Firmware current, no dead pixels on sensor check",
      "Small brassing on the baseplate only",
    ],
    photoId: "1495707902641-75cac588d2e9",
    alt: "Silver Fujifilm X100V compact camera on a plain surface",
  },
  {
    id: "sony-a7iii",
    name: "Sony A7 III",
    category: "Full-frame mirrorless",
    useCases: ["portrait", "video"],
    price: 1480,
    retailPrice: 1998,
    grade: "Excellent",
    verified: true,
    leadDays: 0,
    matchScore: 88,
    sellerLine: "Verified seller · 142 trades",
    tags: [
      "In-body stabilization confirmed working on all five axes",
      "Dual card slots, body only",
      "Light wear on the right grip, sensor clean on inspection",
    ],
    photoId: "1516035069371-29a1b244cc32",
    alt: "Sony A7 III mirrorless camera body with lens attached",
  },
  {
    id: "canon-r6",
    name: "Canon EOS R6",
    category: "Full-frame mirrorless",
    useCases: ["portrait", "video"],
    price: 1690,
    retailPrice: 2499,
    grade: "Good",
    verified: false,
    leadDays: 18,
    matchScore: 74,
    sellerLine: "New seller · first listing on repick",
    tags: [
      "Includes battery grip and second battery",
      "Burst rate well above repick's entry-model floor",
      "Condition confirmed by repick inspection, not the seller",
    ],
    photoId: "1550439062-609e1531270e",
    alt: "Canon EOS R6 mirrorless camera on a neutral background",
  },
  {
    id: "fuji-xt4",
    name: "Fujifilm X-T4",
    category: "APS-C mirrorless",
    useCases: ["video", "travel"],
    price: 980,
    retailPrice: 1399,
    grade: "Mint",
    verified: true,
    leadDays: 0,
    matchScore: 93,
    sellerLine: "Verified seller · 3 years on repick",
    tags: [
      "In-body stabilization, two batteries included",
      "Sensor and viewfinder inspected clean",
      "Grip shows light use only",
    ],
    photoId: "1452780212940-6f5c0d14d848",
    alt: "Fujifilm X-T4 mirrorless camera with vintage-styled dials",
  },
  {
    id: "sony-a6400",
    name: "Sony A6400",
    category: "APS-C mirrorless",
    useCases: ["travel", "street"],
    price: 620,
    retailPrice: 900,
    grade: "Good",
    verified: true,
    leadDays: 9,
    matchScore: 79,
    sellerLine: "Verified seller · closest match under a tight budget",
    tags: [
      "Kit lens included in the sale",
      "Visible brassing on corners, glass stays clean",
      "Battery health checked above 85%",
    ],
    photoId: "1525609004556-c46c7d6cf023",
    alt: "Sony A6400 APS-C mirrorless camera with kit lens",
  },
  {
    id: "leica-m6",
    name: "Leica M6",
    category: "Rangefinder, film",
    useCases: ["street", "portrait"],
    price: 2450,
    retailPrice: 3200,
    grade: "Excellent",
    verified: true,
    leadDays: 21,
    matchScore: 85,
    sellerLine: "Verified seller · 6 years on repick",
    tags: [
      "Fully mechanical, no battery dependency for the shutter",
      "Rangefinder patch bright and correctly aligned",
      "Light meter confirmed accurate against a reference",
    ],
    photoId: "1495121605193-b116b5b09a56",
    alt: "Leica M6 rangefinder film camera with 35mm lens, resting on a wood surface",
  },
  {
    id: "canon-ae1",
    name: "Canon AE-1",
    category: "SLR, film",
    useCases: ["travel", "street"],
    price: 310,
    retailPrice: 480,
    grade: "Good",
    verified: true,
    leadDays: 5,
    matchScore: 82,
    sellerLine: "Verified seller · 9 years on repick",
    tags: [
      "Light meter confirmed accurate on test roll",
      "Classic manual-everything body, no electronics to fail",
      "Light paint wear at the corners, glass is clean",
    ],
    photoId: "1526170375885-4d8ecf77b99f",
    alt: "Black vintage 35mm film camera with a silver lens ring",
  },
];

export const TOTAL_LISTINGS = LISTINGS.length;

export interface Answers {
  useCase?: UseCase;
  budget?: BudgetTier;
  condition?: ConditionTier;
  availability?: AvailabilityTier;
}

const BUDGET_BANDS: Record<Exclude<BudgetTier, "open">, { min: number; max: number }> = {
  under800: { min: 0, max: 800 },
  mid: { min: 800, max: 1600 },
  high: { min: 1600, max: 3000 },
};

export function listingMatches(listing: Listing, answers: Answers): boolean {
  if (answers.useCase && !listing.useCases.includes(answers.useCase)) return false;

  if (answers.budget && answers.budget !== "open") {
    const band = BUDGET_BANDS[answers.budget];
    if (listing.price < band.min || listing.price > band.max) return false;
  }

  if (answers.condition && answers.condition !== "any") {
    const floor = answers.condition === "mint" ? GRADE_RANK.Mint : GRADE_RANK.Excellent;
    if (GRADE_RANK[listing.grade] < floor) return false;
  }

  if (answers.availability && answers.availability !== "norush") {
    const maxLead = answers.availability === "today" ? 0 : 14;
    if (listing.leadDays > maxLead) return false;
  }

  return true;
}

export function discountPercent(listing: Listing): number {
  return Math.round((1 - listing.price / listing.retailPrice) * 100);
}

export interface MatchSummary {
  matches: Listing[];
  count: number;
  topMatch: Listing | null;
  avgDiscount: number | null;
}

export function summarize(answers: Answers): MatchSummary {
  const matches = LISTINGS.filter((l) => listingMatches(l, answers));
  const topMatch =
    matches.length === 0
      ? null
      : matches.reduce((best, l) => (l.matchScore > best.matchScore ? l : best), matches[0]);
  const avgDiscount =
    matches.length === 0
      ? null
      : Math.round(matches.reduce((sum, l) => sum + discountPercent(l), 0) / matches.length);

  return { matches, count: matches.length, topMatch, avgDiscount };
}

export const ANSWERED_STEP_COUNT = (answers: Answers): number =>
  [answers.useCase, answers.budget, answers.condition, answers.availability].filter(Boolean).length;

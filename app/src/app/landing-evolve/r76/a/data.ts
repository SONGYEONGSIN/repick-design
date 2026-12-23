// Six fixed fund listings and the bucket math for the Triage device. Nothing here is random —
// every number below is a literal, and every aggregate (discount %, average grade, bucket stats)
// is a pure function of those literals plus whatever bucket the viewer currently has a card in.

import { Armchair, Bike, Coffee, Keyboard, Lamp, Music2, type LucideIcon } from "lucide-react";

export type Bucket = "pass" | "consider" | "buy";

export const BUCKETS: Bucket[] = ["pass", "consider", "buy"];

export const BUCKET_COPY: Record<Bucket, { label: string; blurb: string }> = {
  pass: { label: "Pass", blurb: "Leave it for someone else." },
  consider: { label: "Consider", blurb: "Still deciding." },
  buy: { label: "Buy", blurb: "Going in the cart." },
};

export interface Listing {
  id: string;
  name: string;
  category: string;
  icon: LucideIcon;
  matchPct: number;
  grade: string;
  gradeScore: number;
  verified: boolean;
  basePrice: number;
  salePrice: number;
  note: string;
  startBucket: Bucket;
}

// Letter grade to a numeric score so a bucket's mixed grades can be averaged, then mapped back
// to the nearest letter for display. Ordered highest to lowest.
const GRADE_SCALE: { grade: string; score: number }[] = [
  { grade: "S", score: 4.3 },
  { grade: "A", score: 4.0 },
  { grade: "A-", score: 3.7 },
  { grade: "B+", score: 3.3 },
  { grade: "B", score: 3.0 },
  { grade: "B-", score: 2.7 },
  { grade: "C+", score: 2.3 },
];

export const LISTINGS: Listing[] = [
  {
    id: "frame",
    name: "Steel single-speed frame",
    category: "Cycling",
    icon: Bike,
    matchPct: 97,
    grade: "S",
    gradeScore: 4.3,
    verified: true,
    basePrice: 980,
    salePrice: 578,
    note: "Repainted once, true dropouts, no rust in the bottom bracket shell.",
    startBucket: "buy",
  },
  {
    id: "chair",
    name: "Mid-century armchair",
    category: "Furniture",
    icon: Armchair,
    matchPct: 94,
    grade: "A-",
    gradeScore: 3.7,
    verified: true,
    basePrice: 640,
    salePrice: 435,
    note: "Original upholstery, one arm re-glued, frame is sound.",
    startBucket: "buy",
  },
  {
    id: "keyboard",
    name: "Hot-swap mechanical keyboard",
    category: "Electronics",
    icon: Keyboard,
    matchPct: 88,
    grade: "B+",
    gradeScore: 3.3,
    verified: true,
    basePrice: 220,
    salePrice: 167,
    note: "Switches tested in bulk, two keycaps are a near-match replacement.",
    startBucket: "consider",
  },
  {
    id: "ukulele",
    name: "Tenor ukulele, solid spruce",
    category: "Music",
    icon: Music2,
    matchPct: 72,
    grade: "B-",
    gradeScore: 2.7,
    verified: true,
    basePrice: 210,
    salePrice: 179,
    note: "Holds tuning, light finish checking on the lower bout.",
    startBucket: "consider",
  },
  {
    id: "kettle",
    name: "Stovetop espresso kettle",
    category: "Kitchen",
    icon: Coffee,
    matchPct: 61,
    grade: "B",
    gradeScore: 3.0,
    verified: false,
    basePrice: 86,
    salePrice: 71,
    note: "Gasket is original and untested past the first owner's receipt.",
    startBucket: "pass",
  },
  {
    id: "lamp",
    name: "Brass articulating lamp",
    category: "Lighting",
    icon: Lamp,
    matchPct: 54,
    grade: "C+",
    gradeScore: 2.3,
    verified: false,
    basePrice: 140,
    salePrice: 127,
    note: "Rewired by the seller, not by a shop we've checked ourselves.",
    startBucket: "pass",
  },
];

export function discountPct(item: Listing): number {
  return Math.round(((item.basePrice - item.salePrice) / item.basePrice) * 100);
}

export function initialAssignment(): Record<string, Bucket> {
  const map: Record<string, Bucket> = {};
  for (const item of LISTINGS) map[item.id] = item.startBucket;
  return map;
}

export interface BucketStats {
  count: number;
  avgMatch: number;
  avgDiscount: number;
  avgGrade: string;
}

function nearestGrade(score: number): string {
  let best = GRADE_SCALE[0];
  let bestDiff = Math.abs(GRADE_SCALE[0].score - score);
  for (const entry of GRADE_SCALE) {
    const diff = Math.abs(entry.score - score);
    if (diff < bestDiff) {
      best = entry;
      bestDiff = diff;
    }
  }
  return best.grade;
}

/** Recomputes one bucket's footer from whichever listings currently sit in it. Every branch
 * below is written to survive a count of zero without dividing by it. */
export function bucketStats(items: Listing[]): BucketStats {
  const count = items.length;
  if (count === 0) {
    return { count: 0, avgMatch: 0, avgDiscount: 0, avgGrade: "—" };
  }
  const matchSum = items.reduce((sum, item) => sum + item.matchPct, 0);
  const discountSum = items.reduce((sum, item) => sum + discountPct(item), 0);
  const scoreSum = items.reduce((sum, item) => sum + item.gradeScore, 0);
  return {
    count,
    avgMatch: Math.round(matchSum / count),
    avgDiscount: Math.round(discountSum / count),
    avgGrade: nearestGrade(scoreSum / count),
  };
}

export function itemsInBucket(assignment: Record<string, Bucket>, bucket: Bucket): Listing[] {
  return LISTINGS.filter((item) => assignment[item.id] === bucket);
}

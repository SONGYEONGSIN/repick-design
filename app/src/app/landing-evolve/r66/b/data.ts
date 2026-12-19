// Fixed, deterministic fixtures. No Math.random / Date.now / new Date anywhere in this module or
// anything that consumes it. The "live" device is pure recomputation over this array, driven
// only by which verification checks the visitor currently requires.

export type Grade = "A" | "A-" | "B+" | "B";

export type CheckId = "photo" | "grading" | "authenticity" | "history" | "returns";

export interface CheckItem {
  id: CheckId;
  label: string;
  weight: number;
}

// Weights sum to exactly 100 — the receipt's "required bar" is always out of 100.
export const CHECKS: CheckItem[] = [
  { id: "photo", label: "Photo match", weight: 15 },
  { id: "grading", label: "Grading review", weight: 25 },
  { id: "authenticity", label: "Authenticity scan", weight: 30 },
  { id: "history", label: "Seller history", weight: 20 },
  { id: "returns", label: "Return window", weight: 10 },
];

export const CHECK_MAP: Record<CheckId, CheckItem> = Object.fromEntries(
  CHECKS.map((c) => [c.id, c]),
) as Record<CheckId, CheckItem>;

export interface Jacket {
  id: string;
  name: string;
  category: string;
  price: number;
  retailPrice: number;
  grade: Grade;
  verified: boolean;
  completed: CheckId[]; // which checks THIS listing's seller actually completed — fixed per item
  blurb: string;
  image: string;
  imageAlt: string;
}

// Five real-feeling listings from repick's outerwear-resale vertical. `completed` is each
// seller's actual, fixed verification record — it never changes; only which of those records
// the VISITOR currently requires (the receipt below) changes.
export const JACKETS: Jacket[] = [
  {
    id: "trench",
    name: "Classic Trench Coat",
    category: "Full-length, belted",
    price: 210,
    retailPrice: 340,
    grade: "A",
    verified: true,
    completed: ["photo", "grading", "authenticity", "history", "returns"],
    blurb: "Full verification record on file. Lining and buttons both original.",
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d",
    imageAlt: "Fashion shot of a person wearing a beige-toned oversized trench coat",
  },
  {
    id: "fleece",
    name: "Heavyweight Fleece Jacket",
    category: "Zip-front, mid-layer",
    price: 58,
    retailPrice: 95,
    grade: "A-",
    verified: true,
    completed: ["photo", "grading", "history", "returns"],
    blurb: "Authenticity scan not on file for this one — everything else checks out.",
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5",
    imageAlt: "Fleece jacket folded flat on a light surface",
  },
  {
    id: "trucker",
    name: "Denim Trucker Jacket",
    category: "Button-front, cotton",
    price: 72,
    retailPrice: 120,
    grade: "B+",
    verified: true,
    completed: ["photo", "grading", "authenticity", "returns"],
    blurb: "Seller history isn't published yet — this is their first graded listing.",
    image: "https://images.unsplash.com/photo-1516826957135-700dedea698c",
    imageAlt: "Denim trucker jacket laid flat against a plain backdrop",
  },
  {
    id: "parka",
    name: "Technical Shell Parka",
    category: "Hooded, waterproof",
    price: 165,
    retailPrice: 260,
    grade: "B+",
    verified: false,
    completed: ["photo", "authenticity", "history"],
    blurb: "New seller, first listing. No grading review or return window on file yet.",
    image: "https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504",
    imageAlt: "A black technical shell parka with a drawstring hood on a plain background",
  },
  {
    id: "waxed",
    name: "Waxed-Canvas Field Jacket",
    category: "Four-pocket, cotton",
    price: 95,
    retailPrice: 180,
    grade: "B",
    verified: true,
    completed: ["photo", "grading"],
    blurb: "Minimum verification only — authenticity, history and returns aren't on file.",
    image: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256",
    imageAlt: "A tan waxed-canvas field jacket hanging against a plain wall",
  },
];

export function discountPercent(j: Jacket): number {
  return Math.round((1 - j.price / j.retailPrice) * 100);
}

export const DEFAULT_REQUIRED: CheckId[] = CHECKS.map((c) => c.id);

export function requiredTotal(requiredIds: CheckId[]): number {
  return requiredIds.reduce((sum, id) => sum + CHECK_MAP[id].weight, 0);
}

/**
 * Coverage: of the checks the visitor currently requires, how many weight-points does this
 * listing's own completed set satisfy. Always <= requiredTotal(requiredIds) by construction, so
 * coveragePercent reaching 100 means "meets every check you're asking for right now".
 */
export function coverageWeight(j: Jacket, requiredIds: CheckId[]): number {
  return requiredIds.reduce(
    (sum, id) => sum + (j.completed.includes(id) ? CHECK_MAP[id].weight : 0),
    0,
  );
}

export function coveragePercent(j: Jacket, requiredIds: CheckId[]): number {
  const total = requiredTotal(requiredIds);
  if (total <= 0) return 100;
  return Math.round((coverageWeight(j, requiredIds) / total) * 100);
}

export function meetsBar(j: Jacket, requiredIds: CheckId[]): boolean {
  return coveragePercent(j, requiredIds) >= 100;
}

export interface Receipt {
  jacket: Jacket;
  coverage: number;
  passes: boolean;
}

export function receiptFor(requiredIds: CheckId[]): Receipt[] {
  return JACKETS.map((jacket) => ({
    jacket,
    coverage: coveragePercent(jacket, requiredIds),
    passes: meetsBar(jacket, requiredIds),
  }));
}

export function passCount(requiredIds: CheckId[]): number {
  return receiptFor(requiredIds).filter((r) => r.passes).length;
}

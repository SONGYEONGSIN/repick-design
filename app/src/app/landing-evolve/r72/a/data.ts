// Fixed data pool + pure derivation functions for the r72/a candidate.
// Everything here is deterministic: no Math.random, no Date.now, no new Date().

export type CategoryId = "bodies" | "lenses" | "accessories";

export interface Listing {
  id: string;
  category: CategoryId;
  title: string;
  price: number;
  retail: number;
  grade: string;
  matchPct: number;
  verified: boolean;
  image: string;
  matchTags: string[];
}

export interface CategoryInfo {
  id: CategoryId;
  label: string;
  shortLabel: string;
}

export const TOTAL_BUDGET = 2000;
export const MIN_SEGMENT = 100;
export const STEP = 20;

export const CATEGORIES: CategoryInfo[] = [
  { id: "bodies", label: "Camera Bodies", shortLabel: "Bodies" },
  { id: "lenses", label: "Lenses", shortLabel: "Lenses" },
  { id: "accessories", label: "Field Accessories", shortLabel: "Accessories" },
];

// Default boundary positions in dollars: [end of Bodies, end of Lenses].
// Bodies = 1200, Lenses = 600, Accessories = 200 (sums to TOTAL_BUDGET).
export const DEFAULT_BOUNDARIES: [number, number] = [1200, 1800];

const BODIES_IMAGE =
  "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80";
const LENSES_IMAGE =
  "https://images.unsplash.com/photo-1495707902641-75cac588d2e9?auto=format&fit=crop&w=1200&q=80";
const ACCESSORIES_IMAGE =
  "https://images.unsplash.com/photo-1519638399535-1b036603ac77?auto=format&fit=crop&w=1200&q=80";
export const HERO_IMAGE =
  "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=1400&q=80";

export const LISTINGS: Listing[] = [
  {
    id: "bodies-xt4",
    category: "bodies",
    title: "Fujifilm X-T4 Body",
    price: 999,
    retail: 1699,
    grade: "Excellent (A)",
    matchPct: 96,
    verified: true,
    image: BODIES_IMAGE,
    matchTags: ["Shutter count under 8,000 actuations", "Same mount as your last body"],
  },
  {
    id: "bodies-a7iii",
    category: "bodies",
    title: "Sony Alpha 7 III",
    price: 1150,
    retail: 1999,
    grade: "Very Good (B+)",
    matchPct: 91,
    verified: true,
    image: BODIES_IMAGE,
    matchTags: ["Weather-sealed body, tested", "Firmware already current"],
  },
  {
    id: "bodies-r6",
    category: "bodies",
    title: "Canon EOS R6",
    price: 1450,
    retail: 2499,
    grade: "Excellent (A)",
    matchPct: 88,
    verified: true,
    image: BODIES_IMAGE,
    matchTags: ["Low actuation count", "Second battery included"],
  },
  {
    id: "bodies-z6ii",
    category: "bodies",
    title: "Nikon Z 6II",
    price: 760,
    retail: 1999,
    grade: "Good (B)",
    matchPct: 83,
    verified: true,
    image: BODIES_IMAGE,
    matchTags: ["Light handling marks only", "Sensor cleaned before listing"],
  },
  {
    id: "lenses-2470gm",
    category: "lenses",
    title: "Sony FE 24-70mm f/2.8 GM",
    price: 1180,
    retail: 2198,
    grade: "Excellent (A)",
    matchPct: 94,
    verified: true,
    image: LENSES_IMAGE,
    matchTags: ["No fungus or haze under light test", "Matches your Sony mount"],
  },
  {
    id: "lenses-rf50",
    category: "lenses",
    title: "Canon RF 50mm f/1.2L",
    price: 1650,
    retail: 2299,
    grade: "Very Good (B+)",
    matchPct: 85,
    verified: true,
    image: LENSES_IMAGE,
    matchTags: ["Smooth, undamaged focus ring", "Original hood included"],
  },
  {
    id: "lenses-xf1655",
    category: "lenses",
    title: "Fujifilm XF 16-55mm f/2.8",
    price: 540,
    retail: 1199,
    grade: "Excellent (A)",
    matchPct: 97,
    verified: true,
    image: LENSES_IMAGE,
    matchTags: ["Zero visible dust specks", "Pairs with the X-T4 above"],
  },
  {
    id: "lenses-sigma35",
    category: "lenses",
    title: "Sigma 35mm f/1.4 Art",
    price: 420,
    retail: 899,
    grade: "Good (B)",
    matchPct: 80,
    verified: true,
    image: LENSES_IMAGE,
    matchTags: ["Light barrel wear, glass clean", "Autofocus checked on 50 shots"],
  },
  {
    id: "acc-backpack",
    category: "accessories",
    title: "Peak Design Everyday Backpack 30L",
    price: 120,
    retail: 280,
    grade: "Excellent (A)",
    matchPct: 90,
    verified: true,
    image: ACCESSORIES_IMAGE,
    matchTags: ["No strap fraying", "Every zip tested by hand"],
  },
  {
    id: "acc-profoto",
    category: "accessories",
    title: "Profoto B10 Plus Flash",
    price: 890,
    retail: 1655,
    grade: "Very Good (B+)",
    matchPct: 86,
    verified: true,
    image: ACCESSORIES_IMAGE,
    matchTags: ["Battery holds 70% of rated capacity", "Dome diffuser included"],
  },
  {
    id: "acc-dji-rs3",
    category: "accessories",
    title: "DJI RS 3 Mini Gimbal",
    price: 230,
    retail: 429,
    grade: "Excellent (A)",
    matchPct: 92,
    verified: true,
    image: ACCESSORIES_IMAGE,
    matchTags: ["Motors recalibrated at intake", "Hard case included"],
  },
  {
    id: "acc-smallrig",
    category: "accessories",
    title: "SmallRig Cage + Monitor Kit",
    price: 85,
    retail: 189,
    grade: "Good (B)",
    matchPct: 79,
    verified: true,
    image: ACCESSORIES_IMAGE,
    matchTags: ["Monitor hinge re-tightened", "Cage fits the R6 above"],
  },
];

export const HERO_PICK = LISTINGS[0];

export type Budgets = Record<CategoryId, number>;
export type FitByCategory = Record<CategoryId, Listing[]>;

export interface AllocationStats {
  totalFit: number;
  avgDiscountPct: number;
  totalSavings: number;
}

export function discountPct(listing: Listing): number {
  return Math.round((1 - listing.price / listing.retail) * 100);
}

export function boundariesToBudgets(boundaries: [number, number]): Budgets {
  const [b1, b2] = boundaries;
  return {
    bodies: b1,
    lenses: b2 - b1,
    accessories: TOTAL_BUDGET - b2,
  };
}

export function computeFitByCategory(budgets: Budgets): FitByCategory {
  const result: FitByCategory = { bodies: [], lenses: [], accessories: [] };
  for (const listing of LISTINGS) {
    if (listing.price <= budgets[listing.category]) {
      result[listing.category].push(listing);
    }
  }
  for (const cat of Object.keys(result) as CategoryId[]) {
    result[cat].sort((a, b) => b.matchPct - a.matchPct || a.id.localeCompare(b.id));
  }
  return result;
}

export function computeStats(fitByCategory: FitByCategory): AllocationStats {
  const all = [...fitByCategory.bodies, ...fitByCategory.lenses, ...fitByCategory.accessories];
  const totalFit = all.length;
  if (totalFit === 0) {
    return { totalFit: 0, avgDiscountPct: 0, totalSavings: 0 };
  }
  const discountSum = all.reduce((sum, l) => sum + discountPct(l), 0);
  const totalSavings = all.reduce((sum, l) => sum + (l.retail - l.price), 0);
  return {
    totalFit,
    avgDiscountPct: Math.round(discountSum / totalFit),
    totalSavings,
  };
}

export function clampBoundaries(
  next: [number, number],
  which: 0 | 1,
): [number, number] {
  const [b1, b2] = next;
  if (which === 0) {
    const lo = MIN_SEGMENT;
    const hi = b2 - MIN_SEGMENT;
    return [Math.min(Math.max(b1, lo), hi), b2];
  }
  const lo = b1 + MIN_SEGMENT;
  const hi = TOTAL_BUDGET - MIN_SEGMENT;
  return [b1, Math.min(Math.max(b2, lo), hi)];
}

export function roundToStep(value: number): number {
  return Math.round(value / STEP) * STEP;
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export type SortMode = "match" | "discount";

export function sortListings(items: Listing[], mode: SortMode): Listing[] {
  const copy = [...items];
  copy.sort((a, b) => {
    const diff = mode === "match" ? b.matchPct - a.matchPct : discountPct(b) - discountPct(a);
    return diff !== 0 ? diff : a.id.localeCompare(b.id);
  });
  return copy;
}

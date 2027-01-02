// Switchback — resale marketplace for technical outdoor gear.
// Pure data + derived math. No randomness, no Date.now(): every number here is fixed at build
// time so the only thing that changes at runtime is *which* category's numbers are on screen.

export type CategoryKey = "packs" | "insulation" | "shells" | "sleep";
export type Silhouette = "pack" | "jacket" | "shell" | "sleep";

export interface Product {
  id: string;
  brand: string;
  model: string;
  silhouette: Silhouette;
  priceOriginal: number;
  priceResale: number;
  matchPct: number;
  conditionScore: number; // 0-10, one decimal
  conditionLabel: string;
  verification: string;
  tags: [string, string, string];
}

export interface Category {
  key: CategoryKey;
  label: string;
  blurb: string;
  verifiedListings: number;
  products: [Product, Product, Product];
}

export const CATEGORIES: Category[] = [
  {
    key: "packs",
    label: "Packs",
    blurb: "Frame stress and load-bearing seams are where a used pack actually fails — or doesn't.",
    verifiedListings: 52,
    products: [
      {
        id: "osprey-exos-pro-55",
        brand: "Osprey",
        model: "Exos Pro 55",
        silhouette: "pack",
        priceOriginal: 380,
        priceResale: 228,
        matchPct: 94,
        conditionScore: 9.1,
        conditionLabel: "Like New",
        verification: "Frame and zippers field-tested by crew",
        tags: ["Torso 18–21in frame", "Load tested to 35lb", "Side-access hydration sleeve"],
      },
      {
        id: "gregory-baltoro-75",
        brand: "Gregory",
        model: "Baltoro 75",
        silhouette: "pack",
        priceOriginal: 450,
        priceResale: 279,
        matchPct: 88,
        conditionScore: 8.4,
        conditionLabel: "Excellent",
        verification: "Hip-belt stitching re-checked under load",
        tags: ["Torso 20–23in frame", "Response A3 suspension intact", "Rain cover included"],
      },
      {
        id: "hmg-southwest-40",
        brand: "Hyperlite Mountain Gear",
        model: "Southwest 40",
        silhouette: "pack",
        priceOriginal: 329,
        priceResale: 221,
        matchPct: 81,
        conditionScore: 8.9,
        conditionLabel: "Excellent",
        verification: "Dyneema seams pressure-tested",
        tags: ["Base weight 2lb 1oz", "Roll-top fully waterproof", "Fits 40–50L loadout"],
      },
    ],
  },
  {
    key: "insulation",
    label: "Insulation",
    blurb: "Loft doesn't vanish on day one — it fades on a curve, and the curve is measurable.",
    verifiedListings: 64,
    products: [
      {
        id: "patagonia-nano-puff-hoody",
        brand: "Patagonia",
        model: "Nano Puff Hoody",
        silhouette: "jacket",
        priceOriginal: 239,
        priceResale: 131,
        matchPct: 96,
        conditionScore: 9.4,
        conditionLabel: "Like New",
        verification: "Baffle loft measured, zero cold spots",
        tags: ["Packs to a 4in stuff sack", "Rated to 20°F / −6°C", "Shoulder seams re-taped"],
      },
      {
        id: "arcteryx-atom-lt-hoody",
        brand: "Arc'teryx",
        model: "Atom LT Hoody",
        silhouette: "jacket",
        priceOriginal: 260,
        priceResale: 169,
        matchPct: 85,
        conditionScore: 8.7,
        conditionLabel: "Excellent",
        verification: "DWR refresh confirmed at the cuffs",
        tags: ["Side-panel fleece breathes", "Rated to 25°F / −4°C", "Zipper pulls intact"],
      },
      {
        id: "feathered-friends-eos",
        brand: "Feathered Friends",
        model: "Eos Down Jacket",
        silhouette: "jacket",
        priceOriginal: 459,
        priceResale: 298,
        matchPct: 79,
        conditionScore: 8.2,
        conditionLabel: "Excellent",
        verification: "Down fill-power re-tested at 850",
        tags: ["Rated to −10°F / −23°C", "Pertex Quantum shell", "Hood ruff fully intact"],
      },
    ],
  },
  {
    key: "shells",
    label: "Shells",
    blurb: "A membrane either still blocks weather at pressure or it doesn't — there's no in-between.",
    verifiedListings: 37,
    products: [
      {
        id: "arcteryx-beta-ar",
        brand: "Arc'teryx",
        model: "Beta AR",
        silhouette: "shell",
        priceOriginal: 650,
        priceResale: 403,
        matchPct: 92,
        conditionScore: 9.0,
        conditionLabel: "Excellent",
        verification: "Gore-Tex membrane pressure-checked",
        tags: ["3-layer, 28K waterproof rating", "Pit zips glide-tested", "Seam tape 98% intact"],
      },
      {
        id: "patagonia-triolet",
        brand: "Patagonia",
        model: "Triolet Jacket",
        silhouette: "shell",
        priceOriginal: 500,
        priceResale: 305,
        matchPct: 83,
        conditionScore: 8.3,
        conditionLabel: "Excellent",
        verification: "Taped seams inspected under light",
        tags: ["Helmet-compatible hood", "Pack-away hood confirmed", "Storm flap unworn"],
      },
      {
        id: "outdoor-research-foray",
        brand: "Outdoor Research",
        model: "Foray 3L",
        silhouette: "shell",
        priceOriginal: 279,
        priceResale: 167,
        matchPct: 76,
        conditionScore: 7.9,
        conditionLabel: "Good",
        verification: "Zipper pulls and storm flap tested",
        tags: ["3-layer, 20K waterproof rating", "Pit zips functional", "Light cuff wear noted"],
      },
    ],
  },
  {
    key: "sleep",
    label: "Sleep Systems",
    blurb: "Warmth is a measurement, not a memory — loft and R-value get re-checked, not re-told.",
    verifiedListings: 29,
    products: [
      {
        id: "western-mountaineering-ultralite",
        brand: "Western Mountaineering",
        model: "UltraLite",
        silhouette: "sleep",
        priceOriginal: 535,
        priceResale: 342,
        matchPct: 95,
        conditionScore: 9.3,
        conditionLabel: "Like New",
        verification: "Fill re-lofted, baffles intact",
        tags: ["Rated to 20°F / −6°C", "Fits up to 6ft", "850+ fill power confirmed"],
      },
      {
        id: "thermarest-neoair-xlite",
        brand: "Therm-a-Rest",
        model: "NeoAir XLite",
        silhouette: "sleep",
        priceOriginal: 200,
        priceResale: 109,
        matchPct: 90,
        conditionScore: 8.8,
        conditionLabel: "Excellent",
        verification: "48-hour inflated leak test passed",
        tags: ["R-value re-measured at 4.2", "Packed size verified", "Valve seal unworn"],
      },
      {
        id: "enlightened-equipment-revelation",
        brand: "Enlightened Equipment",
        model: "Revelation Quilt",
        silhouette: "sleep",
        priceOriginal: 325,
        priceResale: 211,
        matchPct: 82,
        conditionScore: 8.5,
        conditionLabel: "Excellent",
        verification: "Draft collar and snaps checked",
        tags: ["Rated to 20°F / −6°C", "850 fill, re-weighed", "Wide footbox unworn"],
      },
    ],
  },
];

export function discountPct(p: Product): number {
  return Math.round((1 - p.priceResale / p.priceOriginal) * 100);
}

export interface CategorySummary {
  avgMatch: number;
  avgDiscount: number;
  avgCondition: number;
  totalSavings: number;
  verifiedListings: number;
}

/** The one place category aggregates get computed — threaded down as props so the hero trio,
 *  the value split, and the closing summary never risk drifting from each other. */
export function computeCategorySummary(category: Category): CategorySummary {
  const { products } = category;
  const n = products.length;
  const avgMatch = Math.round(products.reduce((s, p) => s + p.matchPct, 0) / n);
  const avgDiscount = Math.round(products.reduce((s, p) => s + discountPct(p), 0) / n);
  const avgCondition = Math.round((products.reduce((s, p) => s + p.conditionScore, 0) / n) * 10) / 10;
  const totalSavings = products.reduce((s, p) => s + (p.priceOriginal - p.priceResale), 0);
  return { avgMatch, avgDiscount, avgCondition, totalSavings, verifiedListings: category.verifiedListings };
}

export function sortProducts(products: Product[], mode: "match" | "price"): Product[] {
  const copy = [...products];
  if (mode === "match") copy.sort((a, b) => b.matchPct - a.matchPct);
  else copy.sort((a, b) => a.priceResale - b.priceResale);
  return copy;
}

export const FIELD_LOG = [
  {
    quote:
      "The Beta AR had exactly the wear they said it would have — nothing they didn't mention.",
    name: "Priya N.",
    location: "Bozeman, MT",
    bought: "Shells",
  },
  {
    quote:
      "Grading knocked two points off for a sticky hip-belt buckle. They were right — fixed it in five minutes.",
    name: "Dae-ho L.",
    location: "Squamish, BC",
    bought: "Packs",
  },
  {
    quote: "I've slept colder in new bags than I did in this UltraLite.",
    name: "Marguerite S.",
    location: "Chamonix, FR",
    bought: "Sleep Systems",
  },
  {
    quote:
      "Fill power actually checked out at 850. First resale jacket I didn't have to re-verify myself.",
    name: "Owen T.",
    location: "Leavenworth, WA",
    bought: "Insulation",
  },
] as const;

// Fixed, deterministic fixtures. No Math.random / Date.now / new Date anywhere in this module or
// anything that consumes it — the drill-down panel below is a pure lookup over this array,
// driven only by which risk category the visitor currently has selected.

export type Grade = "A" | "A-" | "B+" | "B";

export type RiskCategory = "authenticity" | "hardware" | "lining" | "odor";

export interface RiskCategoryMeta {
  id: RiskCategory;
  label: string;
  description: string;
}

export const RISK_CATEGORIES: RiskCategoryMeta[] = [
  { id: "authenticity", label: "Authenticity", description: "Serial, stitching and hardware stamp cross-check" },
  { id: "hardware", label: "Hardware wear", description: "Zippers, clasps and feet condition" },
  { id: "lining", label: "Lining", description: "Interior seams and fabric condition" },
  { id: "odor", label: "Odor exposure", description: "Smoke, mildew or storage odor" },
];

export interface Flag {
  category: RiskCategory;
  note: string;
}

export interface Bag {
  id: string;
  name: string;
  category: string;
  price: number;
  retailPrice: number;
  grade: Grade;
  verified: boolean;
  flags: Flag[]; // fixed, per-listing inspection findings — never changes with the UI
  blurb: string;
  image: string;
  imageAlt: string;
}

// Five real-feeling listings from repick's bag-resale vertical. `flags` is each listing's fixed
// inspection record; which category the visitor is drilling into (state, in page.tsx) decides
// what the hero's panel and card highlights show — the records themselves never move.
export const BAGS: Bag[] = [
  {
    id: "mini-shoulder",
    name: "Leather Mini Shoulder Bag",
    category: "Shoulder, compact",
    price: 145,
    retailPrice: 220,
    grade: "A",
    verified: true,
    flags: [],
    blurb: "Clear on every category inspected. Original dust bag included.",
    image: "https://images.unsplash.com/photo-1509631179647-0177331693ae",
    imageAlt: "Close-up photo of a leather mini shoulder bag",
  },
  {
    id: "crossbody",
    name: "Leather Crossbody Bag",
    category: "Crossbody, adjustable",
    price: 98,
    retailPrice: 160,
    grade: "A-",
    verified: true,
    flags: [{ category: "hardware", note: "Clasp shows surface tarnish — still closes securely." }],
    blurb: "One hardware note on file, otherwise a clean inspection.",
    image: "https://images.unsplash.com/photo-1560243563-062bfc001d68",
    imageAlt: "A leather crossbody bag and accessories laid out on the floor",
  },
  {
    id: "commuter-backpack",
    name: "Canvas Commuter Backpack",
    category: "Backpack, two-strap",
    price: 62,
    retailPrice: 110,
    grade: "B+",
    verified: true,
    flags: [{ category: "odor", note: "Faint storage odor noted at intake — aired out before listing." }],
    blurb: "One odor note from intake, resolved before photography.",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62",
    imageAlt: "Dark navy canvas commuter backpack standing on the floor",
  },
  {
    id: "rolled-handle",
    name: "Structured Handbag, Rolled Handles",
    category: "Top-handle, structured",
    price: 210,
    retailPrice: 410,
    grade: "B+",
    verified: false,
    flags: [{ category: "authenticity", note: "Serial stamp pattern doesn't match this production year — held for manual review." }],
    blurb: "New seller's listing. Authenticity review is still open.",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa",
    imageAlt: "A structured brown leather handbag with rolled top handles",
  },
  {
    id: "tote",
    name: "Structured Leather Tote",
    category: "Tote, open-top",
    price: 128,
    retailPrice: 240,
    grade: "B",
    verified: true,
    flags: [
      { category: "lining", note: "2cm seam separation at one interior corner." },
      { category: "hardware", note: "One zipper pull is a non-original replacement." },
    ],
    blurb: "Two findings on file — lining and one hardware part.",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3",
    imageAlt: "A structured brown leather tote bag standing upright against a plain background",
  },
];

export function discountPercent(b: Bag): number {
  return Math.round((1 - b.price / b.retailPrice) * 100);
}

export const DEFAULT_CATEGORY: RiskCategory = "authenticity";

export function flagFor(bag: Bag, category: RiskCategory): Flag | null {
  return bag.flags.find((f) => f.category === category) ?? null;
}

export function isClear(bag: Bag, category: RiskCategory): boolean {
  return flagFor(bag, category) === null;
}

export interface CategoryReport {
  bag: Bag;
  clear: boolean;
  flag: Flag | null;
}

export function reportFor(category: RiskCategory): CategoryReport[] {
  return BAGS.map((bag) => ({
    bag,
    clear: isClear(bag, category),
    flag: flagFor(bag, category),
  }));
}

export function clearCount(category: RiskCategory): number {
  return reportFor(category).filter((r) => r.clear).length;
}

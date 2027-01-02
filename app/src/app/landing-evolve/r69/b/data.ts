// Fixed, deterministic demo data — no Math.random / Date.now / new Date() anywhere. Three real,
// named outdoor-gear products anchor the "buy new vs. buy it here" comparison. CO2 figures are
// labelled as estimates (typical avoided production footprint for buying the same item secondhand
// instead of new) — illustrative, not a cited LCA study, consistent with the rest of this demo
// catalog's invented-but-labelled match/condition figures.

export type ProductId = "shell-jacket" | "pack" | "trail-shoe";

export interface Product {
  id: ProductId;
  brand: string;
  name: string;
  category: string;
  newPrice: number;
  resalePrice: number;
  grade: string;
  co2AvoidedKg: number;
  salesCount: number;
  photoId: string;
  alt: string;
}

export const PRODUCTS: Product[] = [
  {
    id: "shell-jacket",
    brand: "Arc'teryx",
    name: "Beta AR Jacket",
    category: "Hardshell",
    newPrice: 750,
    resalePrice: 415,
    grade: "9.4/10",
    co2AvoidedKg: 32,
    salesCount: 58,
    photoId: "1551028719-00167b16eac5",
    alt: "A technical shell jacket laid flat against a plain background",
  },
  {
    id: "pack",
    brand: "Osprey",
    name: "Atmos AG 65",
    category: "Backpack",
    newPrice: 340,
    resalePrice: 189,
    grade: "9.1/10",
    co2AvoidedKg: 18,
    salesCount: 41,
    photoId: "1553062407-98eeb64c6a62",
    alt: "A backpack with padded straps standing upright against a plain background",
  },
  {
    id: "trail-shoe",
    brand: "Salomon",
    name: "Speedcross 6",
    category: "Trail shoe",
    newPrice: 150,
    resalePrice: 79,
    grade: "8.9/10",
    co2AvoidedKg: 14,
    salesCount: 73,
    photoId: "1549298916-b41d501d3772",
    alt: "A pair of low-top athletic shoes photographed against a plain background",
  },
];

export const MAX_NEW_PRICE = Math.max(...PRODUCTS.map((p) => p.newPrice));

export interface DerivedTotals {
  totalNew: number;
  totalResale: number;
  totalNow: number;
  totalSaved: number;
  co2Avoided: number;
}

// The single source of truth for every derived number on the page. Called once per toggle flip in
// the shared client wrapper (landing-client.tsx) and threaded down as props — never recomputed
// independently inside ValueSplit or ClosingCTA.
export function computeTotals(isResale: boolean): DerivedTotals {
  const totalNew = PRODUCTS.reduce((sum, p) => sum + p.newPrice, 0);
  const totalResale = PRODUCTS.reduce((sum, p) => sum + p.resalePrice, 0);
  const totalCo2 = PRODUCTS.reduce((sum, p) => sum + p.co2AvoidedKg, 0);
  return {
    totalNew,
    totalResale,
    totalNow: isResale ? totalResale : totalNew,
    totalSaved: isResale ? totalNew - totalResale : 0,
    co2Avoided: isResale ? totalCo2 : 0,
  };
}

export interface VerificationEntry {
  item: string;
  grade: string;
  location: string;
  note: string;
}

export const VERIFICATIONS: VerificationEntry[] = [
  {
    item: "Arc'teryx Beta AR",
    grade: "9.6/10",
    location: "Portland, OR",
    note: "Seam-sealed membrane tested, zero delamination.",
  },
  {
    item: "Osprey Atmos AG 65",
    grade: "9.0/10",
    location: "Boulder, CO",
    note: "Frame and hip-belt stitching inspected under load.",
  },
  {
    item: "Salomon Speedcross 6",
    grade: "8.8/10",
    location: "Bend, OR",
    note: "Lug depth measured against a new-pair baseline.",
  },
  {
    item: "Arc'teryx Beta AR",
    grade: "9.2/10",
    location: "Seattle, WA",
    note: "DWR coating re-tested after a wash cycle.",
  },
];

import {
  PackageCheck,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

// ---------------------------------------------------------------------------
// The three inspection criteria. Each is an independent toggle — "required"
// (on) or "not required" (off) — never a weight or a slider. Order here is
// the order they render in.
// ---------------------------------------------------------------------------
export const TOGGLE_IDS = ["verified", "packaging", "wear"] as const;
export type ToggleId = (typeof TOGGLE_IDS)[number];
export type ToggleState = Record<ToggleId, boolean>;

export const TOGGLES: Record<ToggleId, { label: string; caption: string; icon: LucideIcon }> = {
  verified: {
    label: "Verified seller only",
    caption: "Seller identity and sale history were checked by repick.",
    icon: ShieldCheck,
  },
  packaging: {
    label: "Original packaging only",
    caption: "Listing includes the original box and accessories.",
    icon: PackageCheck,
  },
  wear: {
    label: "No visible wear",
    caption: "AI photo inspection found no visible scuffs or marks.",
    icon: Sparkles,
  },
};

// A buyer who hasn't touched a switch yet still sees a non-trivial, mixed
// result rather than an all-pass or all-fail board: verified + no-wear are
// required by default, packaging is not.
export const DEFAULT_TOGGLES: ToggleState = { verified: true, packaging: false, wear: true };

// ---------------------------------------------------------------------------
// Fixed 30-day price/condition record for ONE listing (a 128GB iPhone 13 Pro,
// graphite). Every value below is a hand-set literal — no Math.random, no
// Date — so the dataset is identical on every render and every viewer.
//
// `verified`, `packaging` and `wearFree` are derived from the day number by a
// documented, deterministic rule rather than typed out as 90 separate
// booleans (same determinism, less room for a typo to sneak in):
//   verified  = day is NOT a multiple of 3        (~2/3 of days)
//   wearFree  = day is NOT a multiple of 5 or 7    (~2/3 of days)
//   packaging = day IS even                        (~1/2 of days)
// The price sequence is a hand-written gentle decline with small day-to-day
// noise, which is what an actual 30-day resale price trend looks like.
// ---------------------------------------------------------------------------
const PRICE_SEQUENCE: number[] = [
  518, 512, 509, 515, 503, 498, 505, 497, 489, 493, 486, 480, 484, 476, 470, 473, 468, 462, 466,
  459, 453, 457, 450, 445, 448, 441, 436, 439, 433, 428,
];

export type DayRecord = {
  day: number;
  price: number;
  verified: boolean;
  packaging: boolean;
  wearFree: boolean;
};

function buildDayRecords(): DayRecord[] {
  return PRICE_SEQUENCE.map((price, i) => {
    const day = i + 1;
    return {
      day,
      price,
      verified: day % 3 !== 0,
      packaging: day % 2 === 0,
      wearFree: day % 5 !== 0 && day % 7 !== 0,
    };
  });
}

export const DAY_RECORDS: DayRecord[] = buildDayRecords();
export const TRACKED_DAYS = DAY_RECORDS.length; // 30

export type DerivedDay = DayRecord & { pass: boolean; metCount: number; activeCount: number };

export type DerivedHeatmap = {
  toggles: ToggleState;
  activeIds: ToggleId[];
  days: DerivedDay[];
  passCount: number;
  passRate: number; // 0-100, rounded
  lowestPassingPrice: number | null;
};

/**
 * THE single source of truth for the heatmap. Every live number on the route — the hero's
 * pass-rate stat, every cell's colour and icon, the day-detail readout, and the closing CTA's
 * figures — is read off the object this function returns for the CURRENT `toggles`. A day
 * "passes" when it satisfies every criterion the viewer currently has switched ON; a criterion
 * that's switched off is not checked at all (so an all-off board always reads 100%, by design —
 * no requirement means nothing to fail).
 */
export function deriveHeatmap(toggles: ToggleState): DerivedHeatmap {
  const activeIds = TOGGLE_IDS.filter((id) => toggles[id]);
  const days: DerivedDay[] = DAY_RECORDS.map((record) => {
    const values: Record<ToggleId, boolean> = {
      verified: record.verified,
      packaging: record.packaging,
      wear: record.wearFree,
    };
    const metCount = activeIds.filter((id) => values[id]).length;
    const pass = metCount === activeIds.length;
    return { ...record, pass, metCount, activeCount: activeIds.length };
  });
  const passCount = days.filter((d) => d.pass).length;
  const passRate = Math.round((passCount / TRACKED_DAYS) * 100);
  const passingPrices = days.filter((d) => d.pass).map((d) => d.price);
  const lowestPassingPrice = passingPrices.length ? Math.min(...passingPrices) : null;
  return { toggles, activeIds, days, passCount, passRate, lowestPassingPrice };
}

export function formatUSD(n: number): string {
  return `$${n.toLocaleString("en-US")}`;
}

export function discountPct(before: number, after: number): number {
  return Math.round((1 - after / before) * 100);
}

// ---------------------------------------------------------------------------
// Product-preview catalog: 3 FIXED listings, independent of the hero's toggle
// state, each with all four required proof elements. Images are fixed,
// specific Unsplash photo IDs (never a random-seed host).
// ---------------------------------------------------------------------------
export type CatalogListing = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  grade: string;
  verifiedLabel: string;
  reasoning: string;
  priceBefore: number;
  priceAfter: number;
};

export const CATALOG_LISTINGS: CatalogListing[] = [
  {
    id: "iphone-13-pro",
    title: "iPhone 13 Pro",
    subtitle: "128GB · Graphite",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=480&h=480&fit=crop&q=80",
    imageAlt: "Refurbished smartphone photographed against a neutral studio background",
    grade: "Grade A-",
    verifiedLabel: "Verified seller",
    reasoning: "Matched on verified history and no visible wear",
    priceBefore: 702,
    priceAfter: 482,
  },
  {
    id: "macbook-air-m1",
    title: "MacBook Air M1",
    subtitle: "256GB · Space Gray",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=480&h=480&fit=crop&q=80",
    imageAlt: "Refurbished laptop, closed, photographed against a neutral studio background",
    grade: "Grade A",
    verifiedLabel: "Verified seller",
    reasoning: "Matched on original packaging and fast dispatch",
    priceBefore: 989,
    priceAfter: 671,
  },
  {
    id: "sony-wh1000xm4",
    title: "Sony WH-1000XM4",
    subtitle: "Over-ear · Black",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=480&h=480&fit=crop&q=80",
    imageAlt: "Refurbished over-ear headphones photographed against a neutral studio background",
    grade: "Grade B+",
    verifiedLabel: "New seller, ID checked",
    reasoning: "Matched on no visible wear; packaging not included",
    priceBefore: 278,
    priceAfter: 182,
  },
];

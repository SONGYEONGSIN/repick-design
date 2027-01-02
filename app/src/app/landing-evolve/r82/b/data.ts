// data.ts — fixed, deterministic listing pool for "Triple Check". No Math.random, no Date.now, no
// new Date anywhere: every field is a literal, so the page renders identically on server and
// client and on every reload. Only the visitor's own toggle clicks change what gets computed.

import { FILTER_KEYS, type FilterKey, matchesActive, regionCodeOfListing } from "./venn-geometry";

export type Category = "bags" | "watches" | "outerwear" | "accessories" | "tech" | "footwear";

export type Listing = {
  id: string;
  name: string;
  category: Category;
  photoId: string;
  imageAlt: string;
  grade: "A" | "B+" | "B" | "C";
  matchPct: number;
  priceOriginal: number;
  priceNow: number;
  aiReason: string;
  verified: boolean;
  fairPrice: boolean;
  ships48h: boolean;
};

export const LISTINGS: Listing[] = [
  {
    id: "duffel",
    name: "Canvas Weekend Duffel",
    category: "bags",
    photoId: "1548036328-c9fa89d128fa",
    imageAlt: "Canvas weekend duffel bag with leather straps on a wooden bench",
    grade: "A",
    matchPct: 95,
    priceOriginal: 260,
    priceNow: 168,
    aiReason: "Matches your search for structured weekend bags under $200",
    verified: true,
    fairPrice: true,
    ships48h: true,
  },
  {
    id: "watch",
    name: "Analog Chronograph Watch",
    category: "watches",
    photoId: "1523275335684-37898b6baf30",
    imageAlt: "Analog wristwatch with a round steel case and leather band",
    grade: "A",
    matchPct: 93,
    priceOriginal: 540,
    priceNow: 352,
    aiReason: "Matches your saved search for steel-case chronograph watches",
    verified: true,
    fairPrice: true,
    ships48h: true,
  },
  {
    id: "parka",
    name: "Shell Field Parka",
    category: "outerwear",
    photoId: "1591047139829-d91aecb6caea",
    imageAlt: "Olive field parka with a drawstring hood laid flat",
    grade: "B+",
    matchPct: 87,
    priceOriginal: 310,
    priceNow: 201,
    aiReason: "Matches your filters for insulated field jackets",
    verified: true,
    fairPrice: true,
    ships48h: false,
  },
  {
    id: "rucksack",
    name: "Canvas Rucksack",
    category: "bags",
    photoId: "1542291026-7eec264c27ff",
    imageAlt: "Canvas rucksack with leather trim standing upright",
    grade: "B+",
    matchPct: 85,
    priceOriginal: 160,
    priceNow: 101,
    aiReason: "Matches your search for canvas daypacks with leather trim",
    verified: true,
    fairPrice: true,
    ships48h: false,
  },
  {
    id: "mirrorless",
    name: "Mirrorless Camera + Kit Lens",
    category: "tech",
    photoId: "1516035069371-29a1b244cc32",
    imageAlt: "Mirrorless camera body with a zoom lens resting on a wooden table",
    grade: "A",
    matchPct: 90,
    priceOriginal: 2100,
    priceNow: 1540,
    aiReason: "Matches your search for full-frame mirrorless bodies",
    verified: true,
    fairPrice: false,
    ships48h: true,
  },
  {
    id: "headphones",
    name: "Over-Ear Noise-Cancelling Headphones",
    category: "tech",
    photoId: "1505740420928-5e560c06d30e",
    imageAlt: "Over-ear headphones resting on a neutral surface",
    grade: "B+",
    matchPct: 84,
    priceOriginal: 399,
    priceNow: 299,
    aiReason: "Matches your filters for active noise-cancelling headphones",
    verified: true,
    fairPrice: false,
    ships48h: true,
  },
  {
    id: "sunglasses",
    name: "Round Acetate Sunglasses",
    category: "accessories",
    photoId: "1523381210434-271e8be1f52b",
    imageAlt: "Round acetate sunglasses resting in an open case",
    grade: "B",
    matchPct: 78,
    priceOriginal: 175,
    priceNow: 96,
    aiReason: "Matches your search for round acetate frames",
    verified: false,
    fairPrice: true,
    ships48h: true,
  },
  {
    id: "woolcoat",
    name: "Wool Field Coat",
    category: "outerwear",
    photoId: "1524805444758-089113d48a6d",
    imageAlt: "Wool field coat hanging against a plain backdrop",
    grade: "B",
    matchPct: 80,
    priceOriginal: 365,
    priceNow: 233,
    aiReason: "Matches your filters for mid-length wool coats",
    verified: false,
    fairPrice: true,
    ships48h: true,
  },
  {
    id: "rangefinder",
    name: "Rangefinder Camera Body",
    category: "tech",
    photoId: "1543076447-215ad9ba6923",
    imageAlt: "Rangefinder camera body with a small viewfinder window",
    grade: "A",
    matchPct: 82,
    priceOriginal: 820,
    priceNow: 612,
    aiReason: "Matches your search for manual-focus rangefinder cameras",
    verified: true,
    fairPrice: false,
    ships48h: false,
  },
  {
    id: "lens50",
    name: "Prime Lens, 50mm f/1.8",
    category: "tech",
    photoId: "1502920917128-1aa500764cbd",
    imageAlt: "Camera lens in close-up resting on a dark surface",
    grade: "A",
    matchPct: 79,
    priceOriginal: 220,
    priceNow: 179,
    aiReason: "Matches your filters for fast 50mm prime lenses",
    verified: true,
    fairPrice: false,
    ships48h: false,
  },
  {
    id: "trailshoes",
    name: "Trail Running Shoes",
    category: "footwear",
    photoId: "1495121605193-b116b5b09a56",
    imageAlt: "Trail running shoe photographed at an angle on a light surface",
    grade: "B",
    matchPct: 74,
    priceOriginal: 165,
    priceNow: 92,
    aiReason: "Matches your search for trail running shoes under $100",
    verified: false,
    fairPrice: true,
    ships48h: false,
  },
  {
    id: "cylspeaker",
    name: "Cylinder Smart Speaker",
    category: "tech",
    photoId: "1545454675-3531b543be5d",
    imageAlt: "Cylindrical speaker standing on a wooden shelf",
    grade: "B",
    matchPct: 71,
    priceOriginal: 549,
    priceNow: 340,
    aiReason: "Matches your filters for cylindrical smart speakers",
    verified: false,
    fairPrice: true,
    ships48h: false,
  },
  {
    id: "courtsneakers",
    name: "Low-Top Court Sneakers",
    category: "footwear",
    photoId: "1551028719-00167b16eac5",
    imageAlt: "Low-top court sneaker shown from the side",
    grade: "C",
    matchPct: 66,
    priceOriginal: 140,
    priceNow: 86,
    aiReason: "Matches your search for low-top court sneakers",
    verified: false,
    fairPrice: false,
    ships48h: true,
  },
  {
    id: "btspeaker",
    name: "Compact Bluetooth Speaker",
    category: "tech",
    photoId: "1552664730-d307ca884978",
    imageAlt: "Compact bluetooth speaker standing on a flat surface",
    grade: "C",
    matchPct: 63,
    priceOriginal: 180,
    priceNow: 121,
    aiReason: "Matches your filters for compact portable speakers",
    verified: false,
    fairPrice: false,
    ships48h: true,
  },
  {
    id: "turntable",
    name: "Direct-Drive Turntable",
    category: "tech",
    photoId: "1461784180009-21121b2f204c",
    imageAlt: "Vinyl turntable with the tonearm raised",
    grade: "C",
    matchPct: 56,
    priceOriginal: 299,
    priceNow: 150,
    aiReason: "Matches your search for belt- and direct-drive turntables",
    verified: false,
    fairPrice: false,
    ships48h: false,
  },
  {
    id: "lens35",
    name: "Manual 35mm Camera Lens",
    category: "tech",
    photoId: "1500051638674-ff071783fb02",
    imageAlt: "Camera lens resting on a flat surface, top view",
    grade: "C",
    matchPct: 52,
    priceOriginal: 180,
    priceNow: 139,
    aiReason: "Matches your filters for manual 35mm lenses",
    verified: false,
    fairPrice: false,
    ships48h: false,
  },
];

export const FILTER_META: Record<FilterKey, { label: string; description: string }> = {
  verified: {
    label: "Condition verified",
    description: "Photographed and checked against repick's written condition rubric before it can list.",
  },
  fairPrice: {
    label: "Fair price",
    description: "Priced within 10% of recent comparable sales for the same item and condition grade.",
  },
  ships48h: {
    label: "Ships in 48h",
    description: "Seller has committed to hand the item to a carrier within 48 hours of an order.",
  },
};

export const REGION_LABELS: Record<string, string> = {
  "111": "Clears all three checks",
  "110": "Verified & fair price, slower shipping",
  "101": "Verified & fast shipping, priced above comps",
  "011": "Fair price & fast shipping, condition unverified",
  "100": "Condition verified only",
  "010": "Fair price only",
  "001": "Fast shipping only",
  "000": "Clears none of the three checks",
};

export function unsplash(photoId: string, width: number): string {
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=${width}&q=80`;
}

export function formatUSD(value: number): string {
  return `$${Math.round(value).toLocaleString("en-US")}`;
}

export function discountPct(listing: Listing): number {
  return Math.round((1 - listing.priceNow / listing.priceOriginal) * 100);
}

export function countForActive(active: Record<FilterKey, boolean>): number {
  return LISTINGS.filter((l) => matchesActive(l, active)).length;
}

/** How many listings satisfy this one check on its own, independent of the other two. */
export function soloCount(key: FilterKey): number {
  return LISTINGS.filter((l) => l[key]).length;
}

export function spotlightListing(active: Record<FilterKey, boolean>): Listing {
  const matches = LISTINGS.filter((l) => matchesActive(l, active)).sort(
    (a, b) => b.matchPct - a.matchPct
  );
  return matches[0] ?? [...LISTINGS].sort((a, b) => b.matchPct - a.matchPct)[0];
}

export type RegionCount = { code: string; label: string; count: number };

export function regionCounts(): RegionCount[] {
  return Object.keys(REGION_LABELS).map((code) => ({
    code,
    label: REGION_LABELS[code],
    count: LISTINGS.filter((l) => regionCodeOfListing(l) === code).length,
  }));
}

/** For each currently-active filter, how many more listings would qualify if that one filter
 * were switched off — the live "flip this off to see N more" suggestion. Only ever returns
 * entries with a positive gain (a filter already off has nothing to suggest). */
export function dropGains(active: Record<FilterKey, boolean>): { key: FilterKey; gain: number }[] {
  const current = countForActive(active);
  return FILTER_KEYS.filter((k) => active[k])
    .map((key) => {
      const without = { ...active, [key]: false };
      return { key, gain: countForActive(without) - current };
    })
    .filter((row) => row.gain > 0)
    .sort((a, b) => b.gain - a.gain);
}

function byMatch(list: Listing[]): Listing[] {
  return [...list].sort((a, b) => b.matchPct - a.matchPct);
}

export function topMatches(count: number): Listing[] {
  return byMatch(LISTINGS).slice(0, count);
}

export function budgetFinds(count: number): Listing[] {
  return byMatch(LISTINGS.filter((l) => l.priceNow < 150)).slice(0, count);
}

export function verifiedOnlyTop(excludeIds: string[], count: number): Listing[] {
  return byMatch(LISTINGS.filter((l) => l.verified && !excludeIds.includes(l.id))).slice(0, count);
}

export const STATS: { value: string; label: string }[] = [
  { value: "16", label: "fixed real listings behind every circle on this page" },
  { value: "3", label: "independent quality checks, any combination on or off" },
  { value: "48h", label: "seller commitment behind every ships-fast listing" },
];

export const TESTIMONIALS: { name: string; role: string; quote: string }[] = [
  {
    name: "Jae-won Lim",
    role: "Bought the duffel bag",
    quote:
      "I turned off the shipping check to see what else cleared verification and fair pricing, and the duffel stayed in the circle the whole time. That was the one I bought.",
  },
  {
    name: "Priya Anand",
    role: "Sold a chronograph watch",
    quote:
      "Seeing exactly which of the three checks my own listing cleared, drawn as actual overlapping circles, made the fair-price flag impossible to argue with.",
  },
  {
    name: "Marcus Ubene",
    role: "Bought the field parka",
    quote:
      "Most sites just say 'verified.' This one showed me the parka sat in the verified-and-fair circle but not the fast-shipping one, which was the honest tradeoff I needed to see.",
  },
];

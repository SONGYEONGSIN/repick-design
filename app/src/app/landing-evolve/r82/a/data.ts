// Raw inputs only. Every number a visitor sees that is NOT listed here (fair estimate, band
// width, confidence tier, verdict, discount math beyond the two literals below) is derived at
// render time by the pure functions in `model.ts` from these arrays — there is exactly one
// source of truth for "what did this item cost, and how many comparable sales back that up" per
// month, and nothing downstream hardcodes a number that could drift from it.

/** 13 fixed calendar months, oldest first. Static copy — never `Date.now()`/`new Date()`. */
export const MONTHS: { date: string; short: string }[] = [
  { date: "December 2025", short: "Dec \u201925" },
  { date: "January 2026", short: "Jan \u201926" },
  { date: "February 2026", short: "Feb \u201926" },
  { date: "March 2026", short: "Mar \u201926" },
  { date: "April 2026", short: "Apr \u201926" },
  { date: "May 2026", short: "May \u201926" },
  { date: "June 2026", short: "Jun \u201926" },
  { date: "July 2026", short: "Jul \u201926" },
  { date: "August 2026", short: "Aug \u201926" },
  { date: "September 2026", short: "Sep \u201926" },
  { date: "October 2026", short: "Oct \u201926" },
  { date: "November 2026", short: "Nov \u201926" },
  { date: "December 2026", short: "Dec \u201926" },
];

export const NOW_INDEX = MONTHS.length - 1;

/**
 * How many comparable sales repick had on record as of each month — the same curve is reused
 * across all three time-series below (a popular resale category accumulates comps at a similar
 * rate regardless of item), which keeps the "more data, tighter band" story honest: the curve
 * isn't hand-tuned per item to force a conclusion.
 */
export const COMP_GROWTH: number[] = [5, 9, 14, 20, 27, 35, 44, 55, 67, 80, 95, 112, 132];

export type TimeSeries = {
  id: string;
  name: string;
  category: string;
  retail: number;
  /** Resale asking price recorded at each month in MONTHS, same length/order. */
  priceHistory: number[];
  /** Comparable sales on record as of each month, same length/order. */
  compCountHistory: number[];
};

/** The Hero's anchor item — the one whose full history renders inside the scrubber itself. */
export const HERO_SERIES: TimeSeries = {
  id: "tudor-bb58",
  name: "Tudor Black Bay 58, 39mm Steel",
  category: "Watch",
  retail: 3900,
  priceHistory: [3350, 3280, 3190, 3120, 3060, 3000, 2950, 2900, 2860, 2820, 2780, 2740, 2700],
  compCountHistory: COMP_GROWTH,
};

/** Two more categories for the Value section's tabs — same derivation, different outcome. */
export const VALUE_SERIES: TimeSeries[] = [
  HERO_SERIES,
  {
    id: "jordan1-retro",
    name: "Air Jordan 1 Retro High",
    category: "Sneakers",
    retail: 170,
    priceHistory: [185, 182, 179, 177, 175, 173, 171, 170, 169, 168, 168, 167, 166],
    compCountHistory: COMP_GROWTH,
  },
  {
    id: "patagonia-retro-x",
    name: "Patagonia Retro-X Fleece Jacket",
    category: "Outerwear",
    retail: 200,
    priceHistory: [110, 112, 108, 111, 109, 113, 110, 115, 112, 118, 122, 135, 150],
    compCountHistory: COMP_GROWTH,
  },
];

/** The condition tiers every listing's `grade` is drawn from. */
export const GRADES = ["Like New", "Excellent", "Very Good", "Good"] as const;
export type Grade = (typeof GRADES)[number];

export type Listing = {
  id: string;
  name: string;
  category: string;
  photoId: string;
  alt: string;
  grade: Grade;
  verified: boolean;
  verificationNote: string;
  matchPct: number;
  matchReason: string;
  retail: number;
  priceNow: number;
};

/** Standalone, non-time-scrubbed listings for the Product preview grid. */
export const LISTINGS: Listing[] = [
  {
    id: "tudor-bb58",
    name: "Tudor Black Bay 58, 39mm Steel",
    category: "Watch",
    photoId: "1524805444758-089113d48a6d",
    alt: "Stainless steel dive watch with a black dial and steel bracelet on a neutral background",
    grade: "Excellent",
    verified: true,
    verificationNote: "Verified by repick \u2014 serial matched, 6 photos cross-checked",
    matchPct: 96,
    matchReason: "Matches your saved search for Swiss dive watches under $3,000",
    retail: 3900,
    priceNow: 2700,
  },
  {
    id: "leica-m6",
    name: "Leica M6 Rangefinder",
    category: "Camera",
    photoId: "1543076447-215ad9ba6923",
    alt: "Vintage rangefinder camera body on a neutral background",
    grade: "Like New",
    verified: true,
    verificationNote: "Verified by repick \u2014 shutter tested, light seals inspected",
    matchPct: 91,
    matchReason: "Matches your filter for manual-focus 35mm rangefinders",
    retail: 4750,
    priceNow: 3550,
  },
  {
    id: "leather-tote",
    name: "Full-Grain Leather Tote",
    category: "Bag",
    photoId: "1590874103328-eac38a683ce7",
    alt: "Leather tote bag on a neutral background",
    grade: "Very Good",
    verified: true,
    verificationNote: "Verified by repick \u2014 hardware and stitching checked",
    matchPct: 88,
    matchReason: "Matches your saved search for full-grain leather totes",
    retail: 420,
    priceNow: 255,
  },
  {
    id: "jordan1-retro",
    name: "Air Jordan 1 Retro High",
    category: "Sneakers",
    photoId: "1542291026-7eec264c27ff",
    alt: "High-top basketball sneaker on a neutral background",
    grade: "Good",
    verified: false,
    verificationNote: "Seller-submitted photos \u2014 inspection pending",
    matchPct: 82,
    matchReason: "Matches your size and colorway filters for this release",
    retail: 170,
    priceNow: 112,
  },
];

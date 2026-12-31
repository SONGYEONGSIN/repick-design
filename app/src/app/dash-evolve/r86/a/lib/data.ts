// Compline — repick's internal pricing & comps desk.
// Pricing analysts benchmark live resale-listing "comps" for a category against
// repick's own condition-grading scale to set a defensible floor price before a
// lot goes up for resale. Everything below is literal / hand-authored so it stays
// deterministic across server and client renders — no Math.random, no Date.now,
// no bare `new Date()` anywhere in this file.

export type ConditionGrade = "A" | "B" | "C" | "D";
export type Channel = "StockX" | "GOAT" | "Grailed" | "Poshmark" | "eBay" | "The RealReal";
export type Period = "30" | "90" | "all";

export interface Comp {
  id: string;
  sku: string;
  title: string;
  grade: ConditionGrade;
  price: number;
  daysOnMarket: number;
  channel: Channel;
  sellerRatingPct: number;
  listingNote?: string;
  excluded: boolean;
}

export const GRADE_ORDER: ConditionGrade[] = ["A", "B", "C", "D"];

export const GRADE_META: Record<
  ConditionGrade,
  { label: string; description: string; swatchBg: string; swatchText: string; swatchBorder: string }
> = {
  A: {
    label: "Grade A",
    description: "Like-new. No visible wear, tags or original packaging intact.",
    swatchBg: "bg-indigo-600",
    swatchText: "text-white",
    swatchBorder: "border-indigo-600",
  },
  B: {
    label: "Grade B",
    description: "Gently used. Light pilling or minor surface wear, no damage.",
    swatchBg: "bg-indigo-100",
    swatchText: "text-indigo-700",
    swatchBorder: "border-indigo-200",
  },
  C: {
    label: "Grade C",
    description: "Visible wear. Moderate pilling, small marks, fully functional.",
    swatchBg: "bg-zinc-100",
    swatchText: "text-zinc-700",
    swatchBorder: "border-zinc-200",
  },
  D: {
    label: "Grade D",
    description: "Heavy wear. Noticeable fading, repairs, or structural wear.",
    swatchBg: "bg-zinc-50",
    swatchText: "text-zinc-600",
    swatchBorder: "border-zinc-200",
  },
};

export const CHANNELS: Channel[] = ["StockX", "GOAT", "Grailed", "Poshmark", "eBay", "The RealReal"];

export const WORKSPACES = [
  "Outerwear — Technical Fleece & Shells",
  "Footwear — Performance Sneakers",
  "Leather Goods — Bags & Small Leather",
];

export const AGENT = {
  name: "Priyanka Deshmukh",
  title: "Senior Pricing Analyst",
  initials: "PD",
  email: "priyanka.deshmukh@repick.app",
};

export interface DeskNotification {
  id: string;
  title: string;
  detail: string;
  timeLabel: string;
  read: boolean;
}

export const INITIAL_NOTIFICATIONS: DeskNotification[] = [
  {
    id: "n1",
    title: "Price floor updated for Grade B",
    detail: "Floor recalculated after 11 new comps were ingested overnight.",
    timeLabel: "18m ago",
    read: false,
  },
  {
    id: "n2",
    title: "Comp refresh completed",
    detail: "31 live listings re-scraped across 6 resale channels.",
    timeLabel: "1h ago",
    read: false,
  },
  {
    id: "n3",
    title: "Weekly pricing review ready",
    detail: "Category floor held within 4% of realized sale prices last week.",
    timeLabel: "Yesterday",
    read: true,
  },
];

/** 8-week trailing average sale price for this category — context for the inspector's
 * sparkline. Literal, hand-authored series (no computed/random generation). */
export const CATEGORY_TREND: number[] = [142, 139, 135, 132, 129, 126, 124, 121];

/** The comp set: live external resale listings comparable to repick's own graded
 * inventory in this category, used to benchmark a defensible floor price per grade
 * tier. Hand-authored, deterministic, realistic price/day/grade distribution. */
export const INITIAL_COMPS: Comp[] = [
  { id: "cp-01", sku: "RP-2041", title: "Patagonia Retro-X Fleece Jacket — Men's L", grade: "A", price: 205, daysOnMarket: 6, channel: "StockX", sellerRatingPct: 97, excluded: false, listingNote: "Seller included original hang tags and a care-label photo; listing has been live under a week." },
  { id: "cp-02", sku: "RP-2042", title: "Arc'teryx Atom LT Hoody — Men's M", grade: "A", price: 198, daysOnMarket: 9, channel: "GOAT", sellerRatingPct: 95, excluded: false },
  { id: "cp-03", sku: "RP-2043", title: "The North Face Denali 2 Jacket — Men's XL", grade: "A", price: 188, daysOnMarket: 14, channel: "Grailed", sellerRatingPct: 93, excluded: false },
  { id: "cp-04", sku: "RP-2044", title: "The North Face Thermoball Jacket — Men's M", grade: "A", price: 176, daysOnMarket: 11, channel: "StockX", sellerRatingPct: 96, excluded: false },
  { id: "cp-05", sku: "RP-2045", title: "Mountain Hardwear Polartec Jacket — Men's XL", grade: "A", price: 164, daysOnMarket: 21, channel: "Poshmark", sellerRatingPct: 90, excluded: false },
  { id: "cp-06", sku: "RP-2046", title: "Patagonia Retro-X Fleece Jacket — Men's L", grade: "A", price: 158, daysOnMarket: 28, channel: "eBay", sellerRatingPct: 88, excluded: false },
  { id: "cp-07", sku: "RP-2047", title: "Arc'teryx Atom LT Hoody — Men's M", grade: "A", price: 151, daysOnMarket: 33, channel: "The RealReal", sellerRatingPct: 91, excluded: false },
  {
    id: "cp-08",
    sku: "RP-2048",
    title: "The North Face Denali 2 Jacket — Men's XL",
    grade: "A",
    price: 148,
    daysOnMarket: 118,
    channel: "GOAT",
    sellerRatingPct: 92,
    excluded: false,
    listingNote:
      "Condition photos still show factory creasing, but this unit has been relisted three times at the same price without a sale — a sign the ask may be above what grade-A buyers will pay right now.",
  },
  { id: "cp-09", sku: "RP-2049", title: "Patagonia Better Sweater Quarter-Zip — Women's M", grade: "B", price: 149, daysOnMarket: 7, channel: "Grailed", sellerRatingPct: 89, excluded: false },
  { id: "cp-10", sku: "RP-2050", title: "Patagonia Nano Puff Vest — Women's S", grade: "B", price: 142, daysOnMarket: 12, channel: "StockX", sellerRatingPct: 87, excluded: false },
  { id: "cp-11", sku: "RP-2051", title: "Columbia Steens Mountain Fleece — Men's L", grade: "B", price: 138, daysOnMarket: 18, channel: "Poshmark", sellerRatingPct: 85, excluded: false },
  { id: "cp-12", sku: "RP-2052", title: "Arc'teryx Covert Cardigan — Women's M", grade: "B", price: 133, daysOnMarket: 22, channel: "eBay", sellerRatingPct: 90, excluded: false },
  { id: "cp-13", sku: "RP-2053", title: "Patagonia Micro D Fleece Pullover — Women's L", grade: "B", price: 128, daysOnMarket: 26, channel: "The RealReal", sellerRatingPct: 86, excluded: false },
  { id: "cp-14", sku: "RP-2054", title: "Patagonia Better Sweater Quarter-Zip — Women's M", grade: "B", price: 122, daysOnMarket: 31, channel: "GOAT", sellerRatingPct: 84, excluded: false },
  { id: "cp-15", sku: "RP-2055", title: "Patagonia Nano Puff Vest — Women's S", grade: "B", price: 117, daysOnMarket: 36, channel: "Grailed", sellerRatingPct: 88, excluded: false },
  { id: "cp-16", sku: "RP-2056", title: "Columbia Steens Mountain Fleece — Men's L", grade: "B", price: 112, daysOnMarket: 42, channel: "StockX", sellerRatingPct: 91, excluded: false },
  { id: "cp-17", sku: "RP-2057", title: "Arc'teryx Covert Cardigan — Women's M", grade: "B", price: 108, daysOnMarket: 49, channel: "Poshmark", sellerRatingPct: 85, excluded: false },
  { id: "cp-18", sku: "RP-2058", title: "Patagonia Micro D Fleece Pullover — Women's L", grade: "B", price: 103, daysOnMarket: 57, channel: "eBay", sellerRatingPct: 83, excluded: false },
  {
    id: "cp-19",
    sku: "RP-2059",
    title: "Patagonia Better Sweater Quarter-Zip — Women's M",
    grade: "B",
    price: 97,
    daysOnMarket: 68,
    channel: "The RealReal",
    sellerRatingPct: 86,
    excluded: false,
    listingNote: "Longest-lived grade-B comp still active — price has not moved despite two months unsold.",
  },
  { id: "cp-20", sku: "RP-2060", title: "Patagonia Retro-X Fleece Jacket — Men's L", grade: "C", price: 102, daysOnMarket: 15, channel: "GOAT", sellerRatingPct: 84, excluded: false },
  { id: "cp-21", sku: "RP-2061", title: "The North Face Denali 2 Jacket — Men's XL", grade: "C", price: 95, daysOnMarket: 24, channel: "Grailed", sellerRatingPct: 82, excluded: false },
  { id: "cp-22", sku: "RP-2062", title: "Columbia Steens Mountain Fleece — Men's L", grade: "C", price: 89, daysOnMarket: 33, channel: "StockX", sellerRatingPct: 85, excluded: false },
  { id: "cp-23", sku: "RP-2063", title: "The North Face Thermoball Jacket — Men's M", grade: "C", price: 83, daysOnMarket: 41, channel: "Poshmark", sellerRatingPct: 81, excluded: false },
  { id: "cp-24", sku: "RP-2064", title: "Mountain Hardwear Polartec Jacket — Men's XL", grade: "C", price: 77, daysOnMarket: 52, channel: "eBay", sellerRatingPct: 83, excluded: false },
  { id: "cp-25", sku: "RP-2065", title: "Arc'teryx Atom LT Hoody — Men's M", grade: "C", price: 71, daysOnMarket: 63, channel: "The RealReal", sellerRatingPct: 80, excluded: false },
  { id: "cp-26", sku: "RP-2066", title: "Patagonia Nano Puff Vest — Women's S", grade: "C", price: 66, daysOnMarket: 77, channel: "GOAT", sellerRatingPct: 79, excluded: false },
  { id: "cp-27", sku: "RP-2067", title: "Arc'teryx Covert Cardigan — Women's M", grade: "C", price: 61, daysOnMarket: 90, channel: "Grailed", sellerRatingPct: 78, excluded: false },
  { id: "cp-28", sku: "RP-2068", title: "Patagonia Micro D Fleece Pullover — Women's L", grade: "D", price: 58, daysOnMarket: 19, channel: "Poshmark", sellerRatingPct: 77, excluded: false },
  { id: "cp-29", sku: "RP-2069", title: "Patagonia Better Sweater Quarter-Zip — Women's M", grade: "D", price: 48, daysOnMarket: 55, channel: "eBay", sellerRatingPct: 75, excluded: false },
  {
    id: "cp-30",
    sku: "RP-2070",
    title: "Columbia Steens Mountain Fleece — Men's L",
    grade: "D",
    price: 82,
    daysOnMarket: 4,
    channel: "The RealReal",
    sellerRatingPct: 82,
    excluded: false,
    listingNote:
      "Sold within four days despite visible wear in the liner — likely underpriced for its grade, or buyers on this channel are reading condition loosely.",
  },
  { id: "cp-31", sku: "RP-2071", title: "The North Face Thermoball Jacket — Men's M", grade: "D", price: 39, daysOnMarket: 108, channel: "StockX", sellerRatingPct: 73, excluded: false },
];

export function formatUSD(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

export function formatDays(value: number): string {
  return `${new Intl.NumberFormat("en-US").format(value)}d`;
}

function withinPeriod(comp: Comp, period: Period): boolean {
  if (period === "all") return true;
  const limit = period === "30" ? 30 : 90;
  return comp.daysOnMarket <= limit;
}

/** Comps eligible for the floor calculation: not excluded, within the active period.
 * Grade-tier legend visibility never affects this — hiding a tier from view is a
 * display preference, not a change to the underlying pricing policy. */
export function eligibleForFloor(comps: Comp[], period: Period): Comp[] {
  return comps.filter((c) => !c.excluded && withinPeriod(c, period) && (c.grade === "A" || c.grade === "B"));
}

/** Non-excluded comps within the active period, across every grade — the base set
 * the chart draws its points from before the grade-tier legend filter is applied. */
export function activeWithinPeriod(comps: Comp[], period: Period): Comp[] {
  return comps.filter((c) => !c.excluded && withinPeriod(c, period));
}

/** Floor price: the 12th-percentile price among eligible grade A/B comps. A low
 * percentile (rather than a minimum or median) absorbs one or two unusually cheap
 * listings without letting them set the whole floor. Pure arithmetic on the comp
 * array — no randomness, recomputes deterministically whenever its inputs change. */
export function computeFloorPrice(comps: Comp[], period: Period): number {
  const prices = eligibleForFloor(comps, period)
    .map((c) => c.price)
    .sort((a, b) => a - b);
  if (prices.length === 0) return 0;
  const idx = Math.min(prices.length - 1, Math.floor(prices.length * 0.12));
  return prices[idx];
}

export interface ChartOutliers {
  stale: Comp | null;
  fast: Comp | null;
}

/** Picks the two most pricing-relevant outliers from the currently *visible* chart
 * points (already period- and tier-filtered), so the callouts always describe
 * something the analyst can actually see on the chart. */
export function pickOutliers(visible: Comp[]): ChartOutliers {
  if (visible.length === 0) return { stale: null, fast: null };
  const premium = visible.filter((c) => c.grade === "A" || c.grade === "B");
  const pool = premium.length > 0 ? premium : visible;
  const stale = pool.reduce((a, b) => (b.daysOnMarket > a.daysOnMarket ? b : a));
  const byFastThenPrice = [...visible].sort((a, b) => a.daysOnMarket - b.daysOnMarket || b.price - a.price);
  let fast: Comp | null = byFastThenPrice[0] ?? null;
  if (fast && fast.id === stale.id) {
    fast = byFastThenPrice.find((c) => c.id !== stale.id) ?? null;
  }
  return { stale, fast };
}

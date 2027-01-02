// Regional — resale pricing by service region. Every figure below is typed by hand; the totals
// and labels further down are computed from these rows at module load, not re-typed separately.

export const MARKETPLACE_NAME = "Regional";
export const CATEGORY_LABEL = "Running shoes, mid-tier resale";

/** One flat-top hexagon's local clip-path, reused by every region button in the map. */
export const HEX_CLIP = "polygon(100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%, 50% 0%)";

export type Region = {
  id: string;
  name: string;
  /** Position of this region's bounding box as a percentage of the map container. */
  left: number;
  top: number;
  width: number;
  height: number;
  avgPriceUsd: number;
  daysToSell: number;
  demandScore: number;
  /** Items of the representative category resold in this region over the last 30 days. */
  itemsSold30d: number;
};

export const REGIONS: Region[] = [
  { id: "center-exchange", name: "Center Exchange", left: 35.32, top: 31.54, width: 29.36, height: 36.92, avgPriceUsd: 142, daysToSell: 4, demandScore: 92, itemsSold30d: 312 },
  { id: "harborline", name: "Harborline", left: 65.9, top: 31.54, width: 29.36, height: 36.92, avgPriceUsd: 118, daysToSell: 7, demandScore: 68, itemsSold30d: 194 },
  { id: "northgate", name: "Northgate", left: 50.61, top: 2.69, width: 29.36, height: 36.92, avgPriceUsd: 136, daysToSell: 5, demandScore: 81, itemsSold30d: 268 },
  { id: "summit-terrace", name: "Summit Terrace", left: 20.03, top: 2.69, width: 29.36, height: 36.92, avgPriceUsd: 97, daysToSell: 11, demandScore: 42, itemsSold30d: 101 },
  { id: "westfield-commons", name: "Westfield Commons", left: 4.74, top: 31.54, width: 29.36, height: 36.92, avgPriceUsd: 109, daysToSell: 8, demandScore: 59, itemsSold30d: 177 },
  { id: "riverside-flats", name: "Riverside Flats", left: 20.03, top: 60.38, width: 29.36, height: 36.92, avgPriceUsd: 88, daysToSell: 13, demandScore: 35, itemsSold30d: 89 },
  { id: "old-mill-row", name: "Old Mill Row", left: 50.61, top: 60.38, width: 29.36, height: 36.92, avgPriceUsd: 124, daysToSell: 6, demandScore: 74, itemsSold30d: 236 },
];

export const DEFAULT_REGION_ID = "center-exchange";

export function getRegion(id: string): Region {
  return REGIONS.find((r) => r.id === id) ?? REGIONS[0];
}

/** Three plain bands — no magic single cutoff, the same bands a reader could eyeball off the table. */
export function demandLabel(score: number): "High" | "Medium" | "Low" {
  if (score >= 80) return "High";
  if (score >= 55) return "Medium";
  return "Low";
}

// Derived once from the rows above, not re-typed as a separate round number.
export const TOTAL_ITEMS_SOLD_30D = REGIONS.reduce((sum, r) => sum + r.itemsSold30d, 0); // 1,377
export const AVG_DAYS_TO_SELL =
  Math.round((REGIONS.reduce((sum, r) => sum + r.daysToSell, 0) / REGIONS.length) * 10) / 10; // 7.7
export const MIN_PRICE = Math.min(...REGIONS.map((r) => r.avgPriceUsd)); // 88
export const MAX_PRICE = Math.max(...REGIONS.map((r) => r.avgPriceUsd)); // 142

export type Listing = {
  id: string;
  name: string;
  size: string;
  regionId: string;
  grade: string;
  originalUsd: number;
  priceUsd: number;
  matchTags: string[];
  imageSrc: string;
  imageAlt: string;
  verificationNote: string;
};

export const LISTINGS: Listing[] = [
  {
    id: "trail-runner",
    name: "Horizon Trail 3",
    size: "US M10",
    regionId: "northgate",
    grade: "A-",
    originalUsd: 180,
    priceUsd: 136,
    matchTags: ["Low mileage", "Original box"],
    imageSrc:
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Grey and white Horizon Trail 3 running shoe on a plain background",
    verificationNote:
      "Inspected in person at our Northgate drop point: outsole tread intact, no odor, laces original.",
  },
  {
    id: "road-racer",
    name: "Sprintline Racer",
    size: "US M9.5",
    regionId: "center-exchange",
    grade: "B+",
    originalUsd: 150,
    priceUsd: 112,
    matchTags: ["Verified seller", "Same size match"],
    imageSrc:
      "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Red and white Sprintline Racer running shoe photographed from the side",
    verificationNote:
      "Seller completed ID verification; inspector flagged light crease across the toe box only.",
  },
  {
    id: "cushion-daily",
    name: "Cloudpace Daily",
    size: "US M11",
    regionId: "old-mill-row",
    grade: "A",
    originalUsd: 160,
    priceUsd: 124,
    matchTags: ["Worn under 20 miles", "Verified seller"],
    imageSrc:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "White running shoe with orange midsole on a light background",
    verificationNote:
      "Midsole shows no compression lines; tread depth measured at 90% of a new pair's.",
  },
];

export type FieldNote = {
  id: string;
  quote: string;
  name: string;
  regionId: string;
};

export const FIELD_NOTES: FieldNote[] = [
  {
    id: "note-1",
    quote:
      "I listed the same pair I almost sold for $70 on a general marketplace. The regional number said $124 here, and that's what it sold for in six days.",
    name: "Priya N.",
    regionId: "old-mill-row",
  },
  {
    id: "note-2",
    quote:
      "Demand in Riverside Flats runs slower than I expected — the map told me that before I posted, so I priced to move instead of waiting two weeks.",
    name: "Marcus D.",
    regionId: "riverside-flats",
  },
  {
    id: "note-3",
    quote:
      "Center Exchange sells in four days flat. I checked the map, matched my price to it, and didn't touch the listing again after that.",
    name: "Elena V.",
    regionId: "center-exchange",
  },
];

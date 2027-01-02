// native/src/evolve/r68/c/data.ts — auto-native-r68 candidate c.
//
// Deterministic dummy data for the Archived Listing Performance Digest
// screen: a seller's read-only, post-mortem report for ONE already-ended
// listing (sold or expired), not an aggregate dashboard across listings.
// Every figure below is a fixed literal; the one derived figure (how far the
// final sale price landed outside repick's estimated fair-price range) is
// computed from those literals by a pure function at module load. No
// Math.random, no Date.now(), no bare `new Date()` anywhere in this file.

import type { PricePoint } from "../../../charts/LineChart";
import type { BarDatum } from "../../../charts/BarBreakdown";

export type ListingOutcome = "sold" | "expired";
export type EstimateDirection = "above" | "within" | "below";

export interface ArchivedListingDigest {
  listingTitle: string;
  category: string;
  outcome: ListingOutcome;
  outcomeLabel: string;
  listedDateLabel: string;
  endedDateLabel: string;
  daysLiveLabel: string;

  totalViews: number;
  totalViewsLabel: string;
  totalSaves: number;
  totalOffers: number;

  finalSalePrice: number;
  finalSalePriceLabel: string;

  fairRangeLow: number;
  fairRangeHigh: number;
  fairRangeLabel: string;

  estimateDirection: EstimateDirection;
  estimatePct: number; // computed below from finalSalePrice vs. fairRangeHigh
  estimateNote: string; // composed below, references estimatePct

  // Cumulative view count at 8 fixed checkpoints across the listing's 21-day
  // life. Shape matches LineChart's PricePoint exactly so it can be passed
  // straight through — "price" here holds a view count, not a price.
  viewsOverTime: PricePoint[];

  // 7 fixed weekly-ish buckets of new saves/watchlist-adds, sums to totalSaves.
  savesTrend: number[];

  // Offer count per final-offer-amount band, sums to totalOffers.
  offerPriceBands: BarDatum[];

  // Fixed bounds of the fair-range comparison track below (wide enough to
  // hold fairRangeLow, fairRangeHigh and finalSalePrice with margin).
  rangeTrackMin: number;
  rangeTrackMax: number;
}

// Pure, deterministic: how far `value` sits past `bound`, as a percentage
// rounded to one decimal place.
function percentBeyond(value: number, bound: number): number {
  return Math.round(((value - bound) / bound) * 1000) / 10;
}

const FAIR_RANGE_LOW = 180;
const FAIR_RANGE_HIGH = 230;
const FINAL_SALE_PRICE = 248;

const estimatePct = percentBeyond(FINAL_SALE_PRICE, FAIR_RANGE_HIGH);

export const archivedListingDigest: ArchivedListingDigest = {
  listingTitle: "Patagonia Better Sweater Fleece, Men's M, Moss Green",
  category: "Men's Fleece Jackets",
  outcome: "sold",
  outcomeLabel: "Sold",
  listedDateLabel: "Oct 2, 2026",
  endedDateLabel: "Oct 23, 2026",
  daysLiveLabel: "21 days live",

  totalViews: 1842,
  totalViewsLabel: "1,842",
  totalSaves: 96,
  totalOffers: 14,

  finalSalePrice: FINAL_SALE_PRICE,
  finalSalePriceLabel: "$248.00",

  fairRangeLow: FAIR_RANGE_LOW,
  fairRangeHigh: FAIR_RANGE_HIGH,
  fairRangeLabel: "$180–$230",

  estimateDirection: "above",
  estimatePct,
  estimateNote: `Sold ${estimatePct}% above repick's estimated fair range for this category.`,

  viewsOverTime: [
    { day: "D1", price: 120 },
    { day: "D4", price: 340 },
    { day: "D7", price: 610 },
    { day: "D10", price: 890 },
    { day: "D13", price: 1140 },
    { day: "D16", price: 1390 },
    { day: "D19", price: 1680 },
    { day: "D21", price: 1842 },
  ],

  // 10+16+12+18+14+13+13 = 96 = totalSaves.
  savesTrend: [10, 16, 12, 18, 14, 13, 13],

  // 2+5+4+3 = 14 = totalOffers.
  offerPriceBands: [
    { label: "<$200", value: 2 },
    { label: "$200–230", value: 5 },
    { label: "$230–260", value: 4 },
    { label: ">$260", value: 3 },
  ],

  rangeTrackMin: 150,
  rangeTrackMax: 280,
};

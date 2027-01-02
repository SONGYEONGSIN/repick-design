// The one shared, pure derivation every live number on this route reads from. Every place a
// brush-dependent number appears — the hero's match-count caption, the histogram bars, the 2-card
// preview strip, the "explore" section's larger result grid, and the closing CTA — calls
// `deriveMatchState(priceRange, batteryRange)` (or a helper exported alongside it) and nothing
// else. No component holds a second, independently-typed literal that merely looks plausible.

import { BIN_COUNT, BIN_WIDTH, LISTINGS, PRICE_MAX, type Listing } from "./listings";

export type RangeTuple = readonly [number, number];

export function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function matchesFilters(listing: Listing, priceRange: RangeTuple, batteryRange: RangeTuple): boolean {
  return (
    listing.price >= priceRange[0] &&
    listing.price <= priceRange[1] &&
    listing.batteryHealth >= batteryRange[0] &&
    listing.batteryHealth <= batteryRange[1]
  );
}

export function filterListings(priceRange: RangeTuple, batteryRange: RangeTuple): Listing[] {
  return LISTINGS.filter((l) => matchesFilters(l, priceRange, batteryRange));
}

function binIndexForPrice(price: number): number {
  return clamp(Math.floor(price / BIN_WIDTH), 0, BIN_COUNT - 1);
}

// The fixed-pool count per bin, computed once from the catalog itself (never duplicated as a
// second literal array) — this is the denominator the histogram's "full pool" ghost bar and the
// shared scale (`FULL_MAX_BIN`) both read, so it can never drift out of sync with `LISTINGS`.
const FULL_BIN_COUNTS: readonly number[] = (() => {
  const bins = new Array(BIN_COUNT).fill(0) as number[];
  for (const l of LISTINGS) bins[binIndexForPrice(l.price)] += 1;
  return bins;
})();

export const FULL_MAX_BIN = Math.max(...FULL_BIN_COUNTS);

export interface HistogramBin {
  index: number;
  lo: number;
  hi: number;
  filteredCount: number;
  fullCount: number;
}

export function buildHistogram(priceRange: RangeTuple, batteryRange: RangeTuple): HistogramBin[] {
  const filteredBins = new Array(BIN_COUNT).fill(0) as number[];
  for (const l of LISTINGS) {
    if (matchesFilters(l, priceRange, batteryRange)) {
      filteredBins[binIndexForPrice(l.price)] += 1;
    }
  }
  return filteredBins.map((count, i) => ({
    index: i,
    lo: i * BIN_WIDTH,
    hi: Math.min((i + 1) * BIN_WIDTH, PRICE_MAX),
    filteredCount: count,
    fullCount: FULL_BIN_COUNTS[i],
  }));
}

// Deterministic tie-break for the 2-card preview strip: highest match percent first; ties broken
// by lowest price; any remaining tie broken by the listing's own fixed id (string compare), which
// is unique per item, so the ordering is always fully determined and never depends on array
// iteration order.
function compareListings(a: Listing, b: Listing): number {
  if (b.matchPercent !== a.matchPercent) return b.matchPercent - a.matchPercent;
  if (a.price !== b.price) return a.price - b.price;
  return a.id.localeCompare(b.id);
}

export function topMatches(filtered: readonly Listing[], count = 2): Listing[] {
  return [...filtered].sort(compareListings).slice(0, count);
}

export function matchCountLabel(count: number): string {
  return `${count} listing${count === 1 ? "" : "s"} match`;
}

export interface MatchState {
  filtered: Listing[];
  bins: HistogramBin[];
  top: Listing[];
  count: number;
  countLabel: string;
}

export function deriveMatchState(priceRange: RangeTuple, batteryRange: RangeTuple): MatchState {
  const filtered = filterListings(priceRange, batteryRange);
  return {
    filtered,
    bins: buildHistogram(priceRange, batteryRange),
    top: topMatches(filtered, 2),
    count: filtered.length,
    countLabel: matchCountLabel(filtered.length),
  };
}

export function discountPercent(listing: Listing): number {
  return Math.round(((listing.listPrice - listing.price) / listing.listPrice) * 100);
}

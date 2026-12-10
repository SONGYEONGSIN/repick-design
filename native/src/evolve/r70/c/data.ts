// native/src/evolve/r70/c/data.ts
//
// Deterministic dummy data for the Listing Bundle Offer screen — a seller's
// own active listings, plus the fixed tiered-discount schedule used to price
// a combined bundle. No Math.random / Date.now / bare new Date anywhere;
// every number here is a literal, and every derived number is plain
// arithmetic over those literals.

export type OwnListing = {
  id: string;
  name: string;
  categoryLabel: string;
  conditionLabel: string;
  priceWon: number;
  swatchIndex: 1 | 2 | 3;
  tag: string;
};

// A seller's closet: six of their own currently-active listings.
export const OWN_ACTIVE_LISTINGS: readonly OwnListing[] = [
  {
    id: "ol-01",
    name: "Oversized Wool Coat",
    categoryLabel: "Outerwear",
    conditionLabel: "Like new",
    priceWon: 89000,
    swatchIndex: 1,
    tag: "WC",
  },
  {
    id: "ol-02",
    name: "Slim Fit Chinos",
    categoryLabel: "Bottoms",
    conditionLabel: "Good",
    priceWon: 32000,
    swatchIndex: 2,
    tag: "CH",
  },
  {
    id: "ol-03",
    name: "Canvas Tote Bag",
    categoryLabel: "Bags",
    conditionLabel: "Like new",
    priceWon: 18000,
    swatchIndex: 3,
    tag: "TB",
  },
  {
    id: "ol-04",
    name: "Leather Ankle Boots",
    categoryLabel: "Shoes",
    conditionLabel: "Good",
    priceWon: 64000,
    swatchIndex: 1,
    tag: "AB",
  },
  {
    id: "ol-05",
    name: "Striped Cotton Shirt",
    categoryLabel: "Tops",
    conditionLabel: "Like new",
    priceWon: 24000,
    swatchIndex: 2,
    tag: "CS",
  },
  {
    id: "ol-06",
    name: "Denim Trucker Jacket",
    categoryLabel: "Outerwear",
    conditionLabel: "Fair",
    priceWon: 41000,
    swatchIndex: 3,
    tag: "DJ",
  },
];

export const MIN_ITEMS_FOR_BUNDLE = 2;

// Tiered discount schedule, keyed by how many of the seller's own listings
// are folded into the bundle. Fixed percentages, no formula that could drift
// per render — the same count always yields the same tier.
type BundleTier = { minCount: number; percentOff: number; label: string };

const BUNDLE_TIERS: readonly BundleTier[] = [
  { minCount: 4, percentOff: 20, label: "4+ item bundle" },
  { minCount: 3, percentOff: 15, label: "3-item bundle" },
  { minCount: 2, percentOff: 10, label: "2-item bundle" },
];

export function tierForSelectionCount(count: number): BundleTier | null {
  for (const tier of BUNDLE_TIERS) {
    if (count >= tier.minCount) return tier;
  }
  return null;
}

export type BundleOfferQuote = {
  tier: BundleTier | null;
  combinedPriceWon: number;
  bundlePriceWon: number;
  savingsWon: number;
};

// Rounds down to the nearest 100 won — a fixed, repeatable rounding rule,
// not a display-time approximation.
function roundDownToHundred(n: number): number {
  return Math.floor(n / 100) * 100;
}

export function quoteBundle(selected: readonly OwnListing[]): BundleOfferQuote {
  const combinedPriceWon = selected.reduce((sum, item) => sum + item.priceWon, 0);
  const tier = tierForSelectionCount(selected.length);
  if (!tier) {
    return { tier: null, combinedPriceWon, bundlePriceWon: combinedPriceWon, savingsWon: 0 };
  }
  const bundlePriceWon = roundDownToHundred(combinedPriceWon * (1 - tier.percentOff / 100));
  return { tier, combinedPriceWon, bundlePriceWon, savingsWon: combinedPriceWon - bundlePriceWon };
}

// "KRW" prefix with a thin gap before the digits keeps the ₩ glyph question
// moot entirely for this screen (native/GENERATION.md §1) while staying
// unambiguous for a Korean-market seller tool.
export function wonLabel(n: number): string {
  return `KRW ${n.toLocaleString("en-US")}`;
}

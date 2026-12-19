// native/src/evolve/r65/c/data.ts
//
// Deterministic dummy content for the sustainability-impact record screen.
// Nothing here is measured per-item in real life — these are modeled
// estimates built from category-average factors, which is why every
// derived figure below is computed in code (never hand-typed twice) and
// rounded to a sensible step rather than shown with false precision.

export interface CategoryTally {
  category: string;
  itemsResold: number;
}

// A seller's lifetime resale activity, broken down by listing category.
// The screen's "total items resold" figure is derived from this array by
// summing it, so the breakdown and the headline total can never drift apart.
export const CATEGORY_TALLIES: readonly CategoryTally[] = [
  { category: "Clothing", itemsResold: 42 },
  { category: "Footwear", itemsResold: 18 },
  { category: "Accessories", itemsResold: 11 },
  { category: "Home Goods", itemsResold: 9 },
  { category: "Electronics", itemsResold: 6 },
  { category: "Books & Media", itemsResold: 4 },
];

function roundToStep(value: number, step: number): number {
  return Math.round(value / step) * step;
}

// Of items resold through repick, this share is modeled as having been
// diverted from landfill specifically because of the resale (the rest are
// modeled as items a buyer would likely have rehomed through some other
// channel anyway) — a conservative estimate, not a tracked outcome.
const LANDFILL_DIVERSION_SHARE = 0.92;

// Rough category-blended averages used to turn an item count into an
// environmental estimate. These stand in for published secondhand-apparel
// lifecycle-assessment figures and are intentionally coarse.
const AVG_LITERS_OF_WATER_SAVED_PER_ITEM = 640;
const AVG_KG_CO2E_SAVED_PER_ITEM = 4.6;

export const totalItemsResold: number = CATEGORY_TALLIES.reduce(
  (runningTotal, tally) => runningTotal + tally.itemsResold,
  0,
);

export const estimatedLandfillDiversionCount: number = Math.round(
  totalItemsResold * LANDFILL_DIVERSION_SHARE,
);

export const estimatedWaterSavedLiters: number = roundToStep(
  totalItemsResold * AVG_LITERS_OF_WATER_SAVED_PER_ITEM,
  1000,
);

export const estimatedCo2SavedKg: number = roundToStep(
  totalItemsResold * AVG_KG_CO2E_SAVED_PER_ITEM,
  10,
);

export const METHODOLOGY_DISCLAIMER =
  "These figures are modeled estimates from category-average resale impact factors, not direct measurements of your specific items.";

export function buildShareSummaryText(): string {
  return (
    `I've resold ${totalItemsResold} items on repick, keeping an estimated ` +
    `${estimatedLandfillDiversionCount} of them out of landfill — roughly ` +
    `${estimatedWaterSavedLiters.toLocaleString("en-US")} liters of water and ` +
    `${estimatedCo2SavedKg} kg of CO2 saved versus buying new (estimates).`
  );
}

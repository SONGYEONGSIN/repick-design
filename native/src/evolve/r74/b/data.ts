// native/src/evolve/r74/b/data.ts
//
// Deterministic dummy content for the carbon-offset impact record screen.
// Every derived figure (the cumulative total, the per-category totals, and
// the "miles not driven" equivalence) is computed in code from the fixed
// trade list below — never hand-typed twice — so the per-trade rows, the
// category totals and the headline figure can never drift apart from each
// other. No Math.random, no Date.now(), no argument-less new Date().

export interface CompletedTrade {
  id: string;
  itemName: string;
  category: string;
  co2AvoidedKg: number;
}

// A seller's completed trades on repick, each with a modeled estimate of
// the CO2 that was avoided by that item being resold instead of a new one
// being manufactured and bought. Fixed, hand-authored figures — not a live
// measurement of the actual item.
export const COMPLETED_TRADES: readonly CompletedTrade[] = [
  { id: "t1", itemName: "4-Slice Toaster", category: "Electronics", co2AvoidedKg: 9 },
  { id: "t2", itemName: "Oak Bookshelf", category: "Furniture", co2AvoidedKg: 38 },
  { id: "t3", itemName: "Wool Overcoat", category: "Clothing", co2AvoidedKg: 14 },
  { id: "t4", itemName: "Mechanical Keyboard", category: "Electronics", co2AvoidedKg: 11 },
  { id: "t5", itemName: "Dining Chair Set of 2", category: "Furniture", co2AvoidedKg: 27 },
  { id: "t6", itemName: "Running Shoes", category: "Clothing", co2AvoidedKg: 8 },
  { id: "t7", itemName: "Hardcover Novel Bundle", category: "Books & Media", co2AvoidedKg: 3 },
  { id: "t8", itemName: "Road Bike", category: "Sporting Goods", co2AvoidedKg: 42 },
];

// EPA-style average tailpipe emissions factor for a passenger vehicle, in
// kg of CO2 per mile driven. Used only to turn the cumulative CO2-avoided
// figure into a single relatable comparison unit ("miles not driven").
export const KG_CO2_PER_AVG_VEHICLE_MILE = 0.404;

export const totalCo2AvoidedKg: number = COMPLETED_TRADES.reduce(
  (runningTotal, trade) => runningTotal + trade.co2AvoidedKg,
  0,
);

export const milesNotDrivenEquivalent: number = Math.round(
  totalCo2AvoidedKg / KG_CO2_PER_AVG_VEHICLE_MILE,
);

export interface CategoryTotal {
  category: string;
  co2AvoidedKg: number;
  tradeCount: number;
}

// Per-category totals, built by folding over COMPLETED_TRADES once and
// keeping categories in their first-appearance order — this is the single
// source of truth for both the category-totals summary and the filter
// chip list below, so neither can list a category the trade data doesn't.
export const CATEGORY_TOTALS: readonly CategoryTotal[] = (() => {
  const order: string[] = [];
  const byCategory = new Map<string, CategoryTotal>();
  for (const trade of COMPLETED_TRADES) {
    const existing = byCategory.get(trade.category);
    if (existing) {
      existing.co2AvoidedKg += trade.co2AvoidedKg;
      existing.tradeCount += 1;
    } else {
      order.push(trade.category);
      byCategory.set(trade.category, {
        category: trade.category,
        co2AvoidedKg: trade.co2AvoidedKg,
        tradeCount: 1,
      });
    }
  }
  return order.map((category) => byCategory.get(category)!);
})();

export const ALL_TRADES_FILTER_LABEL = "All";

export const CATEGORY_FILTER_OPTIONS: readonly string[] = [
  ALL_TRADES_FILTER_LABEL,
  ...CATEGORY_TOTALS.map((total) => total.category),
];

export const METHODOLOGY_NOTE =
  "Figures are modeled estimates from category-average resale impact factors, not direct measurements of your specific items.";

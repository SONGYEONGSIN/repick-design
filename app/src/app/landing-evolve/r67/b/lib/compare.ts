import type { Product } from "../data";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function formatUSD(n: number): string {
  return currency.format(n);
}

/** Percentage off the comparable retail price, rounded to the nearest whole point. */
export function discountPercent(p: Product): number {
  return Math.round((1 - p.price / p.retailPrice) * 100);
}

export interface ValueScore {
  product: Product;
  score: number;
}

/**
 * A single deterministic "which one is the better pick" score, blended from how closely an
 * item matches and how deep its price drop is. Weighted toward match (0.55) over discount
 * (0.45) because a steep discount on an irrelevant item is not actually the better pick —
 * ties broken by seller rating, then by the lower price.
 */
export function valueScore(p: Product): number {
  return p.matchPercent * 0.55 + discountPercent(p) * 0.45;
}

/** Ranks the currently-selected products and returns the best pick, or null when none are selected. */
export function bestValuePick(selected: Product[]): Product | null {
  if (selected.length === 0) return null;
  const ranked = [...selected].sort((a, b) => {
    const diff = valueScore(b) - valueScore(a);
    if (Math.abs(diff) > 0.01) return diff;
    const ratingDiff = b.sellerRating - a.sellerRating;
    if (ratingDiff !== 0) return ratingDiff;
    return a.price - b.price;
  });
  return ranked[0] ?? null;
}

export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

import {
  CURRENT_MONTH_INDEX,
  LISTINGS,
  MONTH_LISTINGS,
  PRICE_HISTORY,
  type Listing,
} from "../data";

export type MatchedListing = Listing & {
  /** Resale price for this specific month, derived from the category average */
  price: number;
  /** Discount vs. this listing's original retail price, as a positive percent */
  discountPct: number;
};

export type MonthDerived = {
  index: number;
  label: string;
  short: string;
  price: number;
  /**
   * Signed percent difference vs. today's (most recent month) average.
   * Negative means this month was cheaper than today.
   */
  vsCurrentPct: number;
  isCurrent: boolean;
  matches: MatchedListing[];
};

/**
 * Single source of truth for everything the scrubber drives: the chart
 * marker, the stat readout, and the matched-listing cards. Called once per
 * scrub position and threaded down as props, so no two sections can disagree
 * about what a given month means.
 */
export function getMonthDerived(index: number): MonthDerived {
  const clamped = Math.min(Math.max(index, 0), PRICE_HISTORY.length - 1);
  const point = PRICE_HISTORY[clamped];
  const current = PRICE_HISTORY[CURRENT_MONTH_INDEX];

  const vsCurrentPct = Math.round(
    ((point.price - current.price) / current.price) * 100
  );

  const matches: MatchedListing[] = MONTH_LISTINGS[clamped].map((listingIdx) => {
    const listing = LISTINGS[listingIdx];
    const price = Math.round(point.price * (1 + listing.deltaPct));
    const discountPct = Math.round(
      ((listing.retailPrice - price) / listing.retailPrice) * 100
    );
    return { ...listing, price, discountPct };
  });

  return {
    index: clamped,
    label: point.label,
    short: point.short,
    price: point.price,
    vsCurrentPct,
    isCurrent: clamped === CURRENT_MONTH_INDEX,
    matches,
  };
}

export function formatUsd(value: number): string {
  return `$${value.toLocaleString("en-US")}`;
}

/**
 * One sentence summarizing a scrub position relative to today, used by both
 * the hero stat readout and (in shortened form) the closing CTA — computed
 * from the same MonthDerived value so the two never disagree.
 */
export function describeDelta(derived: MonthDerived): string {
  if (derived.isCurrent) {
    return "This is the current average.";
  }
  const magnitude = Math.abs(derived.vsCurrentPct);
  const direction = derived.vsCurrentPct < 0 ? "below" : "above";
  return `${magnitude}% ${direction} today's average`;
}

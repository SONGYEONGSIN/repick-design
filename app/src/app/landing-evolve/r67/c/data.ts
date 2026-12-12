/**
 * Fixed, literal twelve-month dataset for the "steel automatic, 36-40mm" resale
 * category. Nothing here is fetched, randomized, or time-derived at runtime —
 * every number a visitor sees (chart, stat readout, matched listings) traces
 * back to these two literal arrays plus the deterministic math in
 * `lib/priceHistory.ts`. This is historical/illustrative category data used to
 * demonstrate the scrubber, not a live market feed.
 */

export type MonthPoint = {
  /** Full label used in prose, e.g. "May 2026" */
  label: string;
  /** Three-letter label used on the chart axis, e.g. "May" */
  short: string;
  /** Category average resale price (USD) for that month */
  price: number;
};

export const PRICE_HISTORY: readonly MonthPoint[] = [
  { label: "Dec 2025", short: "Dec", price: 1420 },
  { label: "Jan 2026", short: "Jan", price: 1375 },
  { label: "Feb 2026", short: "Feb", price: 1310 },
  { label: "Mar 2026", short: "Mar", price: 1260 },
  { label: "Apr 2026", short: "Apr", price: 1195 },
  { label: "May 2026", short: "May", price: 1140 },
  { label: "Jun 2026", short: "Jun", price: 1105 },
  { label: "Jul 2026", short: "Jul", price: 1120 },
  { label: "Aug 2026", short: "Aug", price: 1175 },
  { label: "Sep 2026", short: "Sep", price: 1255 },
  { label: "Oct 2026", short: "Oct", price: 1330 },
  { label: "Nov 2026", short: "Nov", price: 1390 },
] as const;

/** Index of "today" — the most recent month in the fixed window. */
export const CURRENT_MONTH_INDEX = PRICE_HISTORY.length - 1;

/**
 * Default scrub position on first paint. Chosen deliberately (not 0, not
 * "today") so the hero renders a complete, non-zero story — chart marker,
 * stat readout and matched cards — before anyone touches the handle.
 */
export const DEFAULT_MONTH_INDEX = 5;

export type Listing = {
  id: string;
  title: string;
  /** Unsplash photo id (no query string) */
  photoId: string;
  alt: string;
  /** Original retail price (USD) when new */
  retailPrice: number;
  /**
   * Fixed percentage offset from that month's category average, e.g. -0.08
   * means this specific listing tends to sell 8% under the monthly average.
   * Combined with PRICE_HISTORY this deterministically produces a plausible,
   * slightly-varying resale price per month without ever drawing a random
   * number.
   */
  deltaPct: number;
  conditionScore: string;
  conditionLabel: string;
  sellerTier: string;
  matchReason: string;
};

export const LISTINGS: readonly Listing[] = [
  {
    id: "meridian-diver-39",
    title: "Meridian Diver 39",
    photoId: "1495474472287-4d71bcdd2085",
    alt: "Silver-toned automatic dive watch on a dark surface",
    retailPrice: 2100,
    deltaPct: -0.08,
    conditionScore: "9.1 / 10",
    conditionLabel: "Excellent",
    sellerTier: "Verified seller",
    matchReason: "Same 39mm case you've viewed before",
  },
  {
    id: "north-fork-field-36",
    title: "North Fork Field 36",
    photoId: "1524805444758-089113d48a6d",
    alt: "Black and silver chronograph-style field watch",
    retailPrice: 1450,
    deltaPct: 0.04,
    conditionScore: "8.4 / 10",
    conditionLabel: "Very good",
    sellerTier: "Verified seller",
    matchReason: "Steel case, under 40mm",
  },
  {
    id: "solstice-chrono-40",
    title: "Solstice Chrono 40",
    photoId: "1434056886845-dac89ffe9b56",
    alt: "Close-up macro shot of a gold-toned watch face",
    retailPrice: 2600,
    deltaPct: -0.14,
    conditionScore: "7.9 / 10",
    conditionLabel: "Good",
    sellerTier: "Top-rated seller",
    matchReason: "Closest listing to this month's average",
  },
  {
    id: "ashworth-gmt-40",
    title: "Ashworth GMT 40",
    photoId: "1523170335258-f5ed11844a49",
    alt: "Watch with a brown leather strap resting on wood",
    retailPrice: 2950,
    deltaPct: -0.05,
    conditionScore: "9.4 / 10",
    conditionLabel: "Excellent",
    sellerTier: "Verified seller",
    matchReason: "Under category average this month",
  },
  {
    id: "caldera-field-37",
    title: "Caldera Field 37",
    photoId: "1548169874-53e85f753f1e",
    alt: "Watch worn on a wrist, close crop",
    retailPrice: 1180,
    deltaPct: 0.07,
    conditionScore: "8.8 / 10",
    conditionLabel: "Very good",
    sellerTier: "Verified seller",
    matchReason: "Automatic movement, steel case",
  },
  {
    id: "faro-automatic-38",
    title: "Faro Automatic 38",
    photoId: "1533139502658-0198f920d8e8",
    alt: "Watch laid flat beside its box, overhead shot",
    retailPrice: 1890,
    deltaPct: -0.02,
    conditionScore: "9.6 / 10",
    conditionLabel: "Excellent",
    sellerTier: "Top-rated seller",
    matchReason: "Within 3% of this month's price",
  },
] as const;

/**
 * Which three listings surface for each month index. Fixed literal mapping —
 * not computed by any nearest-neighbor search — so the "matched" set is
 * exactly reproducible for a given scrub position.
 */
export const MONTH_LISTINGS: readonly number[][] = [
  [0, 1, 2],
  [1, 2, 3],
  [2, 3, 4],
  [0, 3, 4],
  [3, 4, 5],
  [0, 4, 5],
  [1, 4, 5],
  [0, 1, 5],
  [0, 2, 5],
  [1, 2, 3],
  [0, 2, 4],
  [1, 3, 5],
] as const;

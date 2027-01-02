// Single source of truth for everything the time scrubber drives. Every function here takes a
// `TimeSeries` and a month index and returns a plain derived value — the scrubber, the verdict
// card, the Value section's tabs, and the Closing CTA's live echo all call these same functions
// on the same lifted index, so no two parts of the page can ever disagree about what a given
// scrub position means. Nothing here reads the clock: every input is the fixed `MONTHS`/
// `TimeSeries` data, so the page renders identically on the server, on the client, and a year
// from now.
import { MONTHS, type TimeSeries } from "./data";

export function clampIndex(index: number): number {
  return Math.min(MONTHS.length - 1, Math.max(0, Math.round(index)));
}

export function priceAt(series: TimeSeries, index: number): number {
  return series.priceHistory[clampIndex(index)];
}

export function compCountAt(series: TimeSeries, index: number): number {
  return series.compCountHistory[clampIndex(index)];
}

/**
 * The "fair estimate" center line: a trailing 3-month average of this item's own resale prices.
 * A genuine average sale price lags a steadily-declining asking price, which is what lets the
 * verdict below eventually separate "priced where the market already is" from "priced below
 * where the trailing data says it should be" — it is not a second, independently-invented number.
 */
export function fairEstimateAt(series: TimeSeries, index: number): number {
  const i = clampIndex(index);
  const start = Math.max(0, i - 2);
  const slice = series.priceHistory.slice(start, i + 1);
  const sum = slice.reduce((total, price) => total + price, 0);
  return sum / slice.length;
}

/**
 * Confidence-interval half-width, as a percent of the fair estimate: it shrinks with the square
 * root of how many comparable sales exist as of that month (the standard shape of sampling
 * uncertainty — more comps, narrower band, never the reverse). `basePct` is the one tuning knob;
 * every other number below is arithmetic on top of it and the real `compCountHistory` data.
 */
export function bandPctAt(series: TimeSeries, index: number, basePct = 16): number {
  const n = compCountAt(series, index);
  return basePct / Math.sqrt(n);
}

export function bandDollarAt(series: TimeSeries, index: number): number {
  return (fairEstimateAt(series, index) * bandPctAt(series, index)) / 100;
}

export type Confidence = "low" | "medium" | "high";

export function confidenceAt(series: TimeSeries, index: number): Confidence {
  const pct = bandPctAt(series, index);
  if (pct >= 5) return "low";
  if (pct >= 2.5) return "medium";
  return "high";
}

export type Verdict = "thin" | "fair" | "below" | "above";

/**
 * The headline call: too little data to trust yet, squarely inside the band, or outside it in
 * either direction. `diffPct` is signed so "below" means the asking price sits under the fair
 * estimate by more than the band allows (a buyer's good find), and "above" is the mirror case.
 */
export function verdictAt(series: TimeSeries, index: number): Verdict {
  const bandPct = bandPctAt(series, index);
  if (bandPct >= 5) return "thin";
  const fair = fairEstimateAt(series, index);
  const price = priceAt(series, index);
  const diffPct = ((fair - price) / fair) * 100;
  if (diffPct > bandPct) return "below";
  if (diffPct < -bandPct) return "above";
  return "fair";
}

export function discountPct(retail: number, priceNow: number): number {
  return Math.round(((retail - priceNow) / retail) * 100);
}

export function formatUsd(value: number): string {
  return `$${Math.round(value).toLocaleString("en-US")}`;
}

export const VERDICT_COPY: Record<Verdict, { label: string; detail: (series: TimeSeries, index: number) => string }> = {
  thin: {
    label: "Not enough sales data yet",
    detail: (series, index) =>
      `Only ${compCountAt(series, index)} comparable sales on record this early \u2014 the range below is wide on purpose.`,
  },
  fair: {
    label: "Fair price",
    detail: (series, index) =>
      `Within the range of ${compCountAt(series, index)} comparable sales as of ${MONTHS[clampIndex(index)].date}.`,
  },
  below: {
    label: "Priced below fair market",
    detail: (series, index) =>
      `${compCountAt(series, index)} comparable sales now back a tighter range \u2014 this asking price sits under it.`,
  },
  above: {
    label: "Priced above fair market",
    detail: (series, index) =>
      `${compCountAt(series, index)} comparable sales now back a tighter range \u2014 this asking price sits over it.`,
  },
};

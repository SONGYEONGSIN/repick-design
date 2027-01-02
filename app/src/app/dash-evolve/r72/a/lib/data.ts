// Pathlight — product-led-growth conversion funnel console.
//
// This file is the single source of truth: every total, drop-off and percentage the page renders
// (hero metrics, the funnel's stage counts, the channel breakdown panel, the cohort table) is
// derived at render time from `WEEK_COHORTS` below — never a second, separately authored number —
// so the funnel's own numbers and its drill-down table can never disagree.
//
// Hard-rule note: no `Math.random`, `Date.now`, or `new Date()` appears anywhere in this file.
// `formatWeekRange` below computes a week's end date with plain calendar arithmetic against a
// fixed, hand-written month-length table for 2026 (not a leap year), instead of constructing a
// `Date` object — every cohort week in this dataset falls within Sep–Nov 2026, so no year-wrap
// case is needed.

export type StageKey = "signedUp" | "verified" | "onboarded" | "activated" | "paid";

export const STAGE_ORDER: StageKey[] = ["signedUp", "verified", "onboarded", "activated", "paid"];

export const STAGE_LABEL: Record<StageKey, string> = {
  signedUp: "Signed up",
  verified: "Verified email",
  onboarded: "Completed onboarding",
  activated: "Activated",
  paid: "Upgraded to paid",
};

export const STAGE_SHORT_LABEL: Record<StageKey, string> = {
  signedUp: "Signups",
  verified: "Verified",
  onboarded: "Onboarded",
  activated: "Activated",
  paid: "Paid",
};

export interface WeekCohort {
  /** ISO date (Monday) marking the start of the signup week. */
  weekStart: string;
  signedUp: number;
  verified: number;
  onboarded: number;
  activated: number;
  paid: number;
  /** Mean days from signup to upgrading, for members of this cohort who upgraded. A separate,
   *  time-based measurement hand-estimated per week — not derived from the counts above. */
  avgDaysToPaid: number;
}

// 12 consecutive Monday-start weeks, oldest first, all fully elapsed. Every row is non-increasing
// left to right (signedUp >= verified >= onboarded >= activated >= paid).
export const WEEK_COHORTS: WeekCohort[] = [
  { weekStart: "2026-09-07", signedUp: 1120, verified: 968, onboarded: 806, activated: 467, paid: 94, avgDaysToPaid: 13.1 },
  { weekStart: "2026-09-14", signedUp: 1150, verified: 996, onboarded: 829, activated: 480, paid: 97, avgDaysToPaid: 12.8 },
  { weekStart: "2026-09-21", signedUp: 1185, verified: 1026, onboarded: 853, activated: 494, paid: 101, avgDaysToPaid: 12.4 },
  { weekStart: "2026-09-28", signedUp: 1095, verified: 946, onboarded: 787, activated: 453, paid: 85, avgDaysToPaid: 13.6 },
  { weekStart: "2026-10-05", signedUp: 1230, verified: 1067, onboarded: 888, activated: 517, paid: 109, avgDaysToPaid: 11.9 },
  { weekStart: "2026-10-12", signedUp: 1275, verified: 1108, onboarded: 922, activated: 538, paid: 116, avgDaysToPaid: 11.3 },
  { weekStart: "2026-10-19", signedUp: 1320, verified: 1148, onboarded: 957, activated: 560, paid: 124, avgDaysToPaid: 10.7 },
  { weekStart: "2026-10-26", signedUp: 1210, verified: 1049, onboarded: 872, activated: 505, paid: 103, avgDaysToPaid: 12.1 },
  { weekStart: "2026-11-02", signedUp: 1065, verified: 919, onboarded: 762, activated: 437, paid: 80, avgDaysToPaid: 14.0 },
  { weekStart: "2026-11-09", signedUp: 1295, verified: 1126, onboarded: 939, activated: 548, paid: 120, avgDaysToPaid: 10.5 },
  { weekStart: "2026-11-16", signedUp: 1340, verified: 1166, onboarded: 974, activated: 572, paid: 128, avgDaysToPaid: 9.9 },
  { weekStart: "2026-11-23", signedUp: 1385, verified: 1207, onboarded: 1010, activated: 598, paid: 137, avgDaysToPaid: 9.3 },
];

/** Signup→paid conversion rate below which a cohort week is flagged across the page (the table's
 *  filter and the topbar's alert count both read this same constant and the same predicate, so
 *  the two can never disagree on which weeks qualify). */
export const TARGET_CONVERSION_PCT = 8.0;

export function cohortConversionPct(w: WeekCohort): number {
  return w.signedUp === 0 ? 0 : (w.paid / w.signedUp) * 100;
}

export function isBelowTarget(w: WeekCohort): boolean {
  return cohortConversionPct(w) < TARGET_CONVERSION_PCT;
}

export const PERIOD_OPTIONS = [4, 8, 12] as const;
export type PeriodWeeks = (typeof PERIOD_OPTIONS)[number];

export function getWindow(weeks: PeriodWeeks): WeekCohort[] {
  return WEEK_COHORTS.slice(-weeks);
}

export type StageTotals = Record<StageKey, number>;

export function aggregate(cohorts: WeekCohort[]): StageTotals {
  return cohorts.reduce<StageTotals>(
    (acc, w) => ({
      signedUp: acc.signedUp + w.signedUp,
      verified: acc.verified + w.verified,
      onboarded: acc.onboarded + w.onboarded,
      activated: acc.activated + w.activated,
      paid: acc.paid + w.paid,
    }),
    { signedUp: 0, verified: 0, onboarded: 0, activated: 0, paid: 0 },
  );
}

export function stageTotalsArray(totals: StageTotals): number[] {
  return STAGE_ORDER.map((k) => totals[k]);
}

/** Weighted mean days-to-paid across a window, weighted by each week's paid count — the only way
 *  to roll several weeks' averages into one number without a second, separately-authored total. */
export function weightedAvgDaysToPaid(cohorts: WeekCohort[]): number {
  const totalPaid = cohorts.reduce((s, w) => s + w.paid, 0);
  if (totalPaid === 0) return 0;
  const weighted = cohorts.reduce((s, w) => s + w.avgDaysToPaid * w.paid, 0);
  return weighted / totalPaid;
}

/** First half vs second half of the window, compared on signup→paid conversion rate. Used only
 *  for the hero's trend badge; both halves come from the same literal cohort rows. */
export function conversionTrendPts(cohorts: WeekCohort[]): number {
  const mid = Math.floor(cohorts.length / 2);
  const first = aggregate(cohorts.slice(0, mid));
  const second = aggregate(cohorts.slice(mid));
  const firstRate = first.signedUp === 0 ? 0 : (first.paid / first.signedUp) * 100;
  const secondRate = second.signedUp === 0 ? 0 : (second.paid / second.signedUp) * 100;
  return secondRate - firstRate;
}

// --- Acquisition channels ---------------------------------------------------------------------
// Fixed mix used to split any stage's total into channels. Weights sum to exactly 100, and the
// largest-remainder apportionment below always returns integers that sum to exactly the total
// handed in — so the breakdown panel's rows always foot to the funnel's own stage count.

export type Channel = "organic" | "referral" | "paidAds" | "content" | "partner";

export const CHANNEL_ORDER: Channel[] = ["organic", "referral", "paidAds", "content", "partner"];

export const CHANNEL_LABEL: Record<Channel, string> = {
  organic: "Organic search",
  referral: "Product referrals",
  paidAds: "Paid acquisition",
  content: "Content & SEO",
  partner: "Partner integrations",
};

export const CHANNEL_WEIGHT: Record<Channel, number> = {
  organic: 34,
  referral: 24,
  paidAds: 19,
  content: 15,
  partner: 8,
};

export function apportion(total: number, weights: Record<Channel, number>): Record<Channel, number> {
  const order = CHANNEL_ORDER;
  const weightSum = order.reduce((s, c) => s + weights[c], 0);
  const raw = order.map((c) => (weights[c] / weightSum) * total);
  const floors = raw.map(Math.floor);
  const allocated = floors.reduce((a, b) => a + b, 0);
  const remainder = total - allocated;
  const fractions = order.map((_, i) => ({ i, frac: raw[i] - floors[i] }));
  fractions.sort((a, b) => b.frac - a.frac || a.i - b.i);
  const result = [...floors];
  for (let k = 0; k < remainder; k++) {
    result[fractions[k].i] += 1;
  }
  const out: Record<Channel, number> = { organic: 0, referral: 0, paidAds: 0, content: 0, partner: 0 };
  order.forEach((c, i) => {
    out[c] = result[i];
  });
  return out;
}

// --- Formatters ----------------------------------------------------------------------------

export const numberFormatter = new Intl.NumberFormat("en-US");

export function formatCount(n: number): string {
  return numberFormatter.format(n);
}

export function formatPct(n: number, digits = 1): string {
  return `${n.toFixed(digits)}%`;
}

export function formatSignedPts(n: number, digits = 1): string {
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(digits)}pts`;
}

// Plain calendar arithmetic, no `Date` object: 2026 is not a leap year (2026 / 4 is not an
// integer), so February is fixed at 28 days for every date this dataset uses.
const MONTH_LEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const MONTH_ABBR = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parseIsoDate(iso: string): { month: number; day: number } {
  const month = Number(iso.slice(5, 7)) - 1;
  const day = Number(iso.slice(8, 10));
  return { month, day };
}

function addDays(month: number, day: number, delta: number): { month: number; day: number } {
  let m = month;
  let d = day + delta;
  while (d > MONTH_LEN[m]) {
    d -= MONTH_LEN[m];
    m += 1;
  }
  return { month: m, day: d };
}

export function formatWeekRange(weekStart: string): string {
  const start = parseIsoDate(weekStart);
  const end = addDays(start.month, start.day, 6);
  if (start.month === end.month) {
    return `${MONTH_ABBR[start.month]} ${start.day}–${end.day}`;
  }
  return `${MONTH_ABBR[start.month]} ${start.day}–${MONTH_ABBR[end.month]} ${end.day}`;
}

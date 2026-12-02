// Pathlight — product-led-growth funnel analytics.
// This file is the single source of truth. Every total, drop-off and percentage the page renders
// (hero metrics, the funnel's stage counts, the channel breakdown panel, the cohort table) is
// derived at render time from `WEEK_COHORTS` below — never a second, separately authored number —
// so the funnel's own numbers and its drill-down table can never disagree.

export type StageKey = "signedUp" | "verified" | "onboarded" | "activated" | "paid";

export const STAGE_ORDER: StageKey[] = ["signedUp", "verified", "onboarded", "activated", "paid"];

export const STAGE_LABEL: Record<StageKey, string> = {
  signedUp: "Signed up",
  verified: "Verified email",
  onboarded: "Completed onboarding",
  activated: "Activated",
  paid: "Upgraded to paid",
};

export interface WeekCohort {
  /** ISO date (Monday, UTC) marking the start of the signup week. */
  weekStart: string;
  signedUp: number;
  verified: number;
  onboarded: number;
  activated: number;
  paid: number;
  /** Mean days from signup to upgrading, for members of this cohort who upgraded. Hand-estimated
   *  per week (a separate, time-based measurement — not derived from the counts above). */
  avgDaysToPaid: number;
  /** Index into OWNERS — the growth teammate accountable for watching this cohort's funnel. */
  ownerIndex: number;
}

export interface Owner {
  name: string;
  /** Seed for a stable, deterministic picsum.photos avatar — no two owners share a seed. */
  avatarSeed: string;
}

export const OWNERS: Owner[] = [
  { name: "Jordan Pierce", avatarSeed: "pathlight-jordan" },
  { name: "Maya Lindqvist", avatarSeed: "pathlight-maya" },
  { name: "Theo Bannister", avatarSeed: "pathlight-theo" },
];

// 12 consecutive Monday-start weeks, oldest first, all fully elapsed before today (2026-12-02).
// Every row is non-increasing left to right (signedUp >= verified >= onboarded >= activated >= paid).
export const WEEK_COHORTS: WeekCohort[] = [
  { weekStart: "2026-09-07", signedUp: 1180, verified: 1010, onboarded: 724, activated: 419, paid: 92, avgDaysToPaid: 12.4, ownerIndex: 0 },
  { weekStart: "2026-09-14", signedUp: 1205, verified: 1033, onboarded: 738, activated: 430, paid: 95, avgDaysToPaid: 12.1, ownerIndex: 1 },
  { weekStart: "2026-09-21", signedUp: 1240, verified: 1065, onboarded: 760, activated: 448, paid: 101, avgDaysToPaid: 11.8, ownerIndex: 2 },
  { weekStart: "2026-09-28", signedUp: 1215, verified: 1041, onboarded: 742, activated: 432, paid: 97, avgDaysToPaid: 12.6, ownerIndex: 0 },
  { weekStart: "2026-10-05", signedUp: 1260, verified: 1088, onboarded: 779, activated: 463, paid: 106, avgDaysToPaid: 11.3, ownerIndex: 1 },
  { weekStart: "2026-10-12", signedUp: 1300, verified: 1126, onboarded: 812, activated: 487, paid: 113, avgDaysToPaid: 10.9, ownerIndex: 2 },
  { weekStart: "2026-10-19", signedUp: 1340, verified: 1163, onboarded: 842, activated: 509, paid: 119, avgDaysToPaid: 10.5, ownerIndex: 0 },
  { weekStart: "2026-10-26", signedUp: 1290, verified: 1112, onboarded: 797, activated: 472, paid: 108, avgDaysToPaid: 11.7, ownerIndex: 1 },
  { weekStart: "2026-11-02", signedUp: 1150, verified: 980, onboarded: 695, activated: 401, paid: 88, avgDaysToPaid: 13.2, ownerIndex: 2 },
  { weekStart: "2026-11-09", signedUp: 1330, verified: 1152, onboarded: 831, activated: 499, paid: 116, avgDaysToPaid: 10.8, ownerIndex: 0 },
  { weekStart: "2026-11-16", signedUp: 1365, verified: 1187, onboarded: 861, activated: 522, paid: 123, avgDaysToPaid: 10.2, ownerIndex: 1 },
  { weekStart: "2026-11-23", signedUp: 1410, verified: 1229, onboarded: 896, activated: 547, paid: 131, avgDaysToPaid: 9.6, ownerIndex: 2 },
];

/** Signup→paid conversion rate below which a cohort week is flagged across the page (the table's
 *  filter and the topbar's alert count both read this same constant and the same predicate below,
 *  so the two can never disagree on which weeks qualify). */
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

export interface StageTotals {
  signedUp: number;
  verified: number;
  onboarded: number;
  activated: number;
  paid: number;
}

export function aggregate(cohorts: WeekCohort[]): StageTotals {
  return cohorts.reduce(
    (acc, w) => ({
      signedUp: acc.signedUp + w.signedUp,
      verified: acc.verified + w.verified,
      onboarded: acc.onboarded + w.onboarded,
      activated: acc.activated + w.activated,
      paid: acc.paid + w.paid,
    }),
    { signedUp: 0, verified: 0, onboarded: 0, activated: 0, paid: 0 }
  );
}

export function stageTotalsArray(totals: StageTotals): number[] {
  return STAGE_ORDER.map((k) => totals[k]);
}

/** Weighted mean days-to-paid across a window, weighted by each week's paid count — the only
 *  way to roll several weeks' averages into one number without a second, separately-authored total. */
export function weightedAvgDaysToPaid(cohorts: WeekCohort[]): number {
  const totalPaid = cohorts.reduce((s, w) => s + w.paid, 0);
  if (totalPaid === 0) return 0;
  const weighted = cohorts.reduce((s, w) => s + w.avgDaysToPaid * w.paid, 0);
  return weighted / totalPaid;
}

/** First half vs second half of the window, compared on signup→paid conversion rate. Used only for
 *  the hero's trend arrow; both halves come from the same literal cohort rows. */
export function conversionTrendPts(cohorts: WeekCohort[]): number {
  const mid = Math.floor(cohorts.length / 2);
  const first = aggregate(cohorts.slice(0, mid));
  const second = aggregate(cohorts.slice(mid));
  const firstRate = first.signedUp === 0 ? 0 : (first.paid / first.signedUp) * 100;
  const secondRate = second.signedUp === 0 ? 0 : (second.paid / second.signedUp) * 100;
  return secondRate - firstRate;
}

// --- Acquisition channels -----------------------------------------------------------------
// Fixed mix used to split any stage's total into channels. Weights sum to exactly 100, and the
// apportionment below always returns integers that sum to exactly the total handed in — so the
// breakdown panel's rows always foot to the funnel's own stage count, for any period.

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

/** Largest-remainder apportionment: deterministic, no rounding drift — the returned integers
 *  always sum to exactly `total`. */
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

// --- Formatters ------------------------------------------------------------------------------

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

const weekFormatter = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export function formatWeekRange(weekStart: string): string {
  const start = new Date(`${weekStart}T00:00:00Z`);
  const end = new Date(start.getTime() + 6 * 24 * 60 * 60 * 1000);
  const endFormatter = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  return `${weekFormatter.format(start)} – ${endFormatter.format(end)}`;
}

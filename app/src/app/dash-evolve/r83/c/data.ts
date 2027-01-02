// Deterministic feature-drift dataset for the Quantile console.
//
// "Baseline" = the training-window reference distribution a feature was validated against.
// "Current" = this monitoring window's observed distribution for the same feature, pulled from
// live production traffic feeding the underwriting-risk model `risk-core-v4`.
//
// Every number below is hand-authored and fixed — no Math.random, no Date.now, no `new Date()`.
// Severity and drift score are *derived* from the five-number summaries at render/compute time,
// never hardcoded separately, so the numbers you see can never disagree with each other.

export type Unit = "usd" | "percent" | "ms" | "days" | "count" | "score";

export interface FiveNumber {
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
}

export interface Feature {
  id: string;
  name: string;
  unit: Unit;
  /** One-line description of what the feature measures, shown in the detail panel. */
  description: string;
  baseline: FiveNumber;
  current: FiveNumber;
}

export const FEATURES: Feature[] = [
  {
    id: "txn-amount",
    name: "Transaction amount (avg)",
    unit: "usd",
    description: "Mean dollar amount across a customer's transactions this window.",
    baseline: { min: 38, q1: 58, median: 74, q3: 92, max: 150 },
    current: { min: 40, q1: 60, median: 77, q3: 95, max: 155 },
  },
  {
    id: "txn-per-day",
    name: "Transactions per day",
    unit: "count",
    description: "Transaction throughput per active account, per day.",
    baseline: { min: 1, q1: 3, median: 5, q3: 7, max: 12 },
    current: { min: 2, q1: 6, median: 9.5, q3: 12, max: 16 },
  },
  {
    id: "account-age",
    name: "Account age",
    unit: "days",
    description: "Age of the account in days at the time of scoring.",
    baseline: { min: 30, q1: 180, median: 365, q3: 720, max: 1800 },
    current: { min: 35, q1: 190, median: 380, q3: 700, max: 1750 },
  },
  {
    id: "credit-utilization",
    name: "Credit utilization",
    unit: "percent",
    description: "Share of available revolving credit currently drawn.",
    baseline: { min: 5, q1: 18, median: 28, q3: 42, max: 70 },
    current: { min: 30, q1: 55, median: 82, q3: 95, max: 99 },
  },
  {
    id: "days-since-payment",
    name: "Days since last payment",
    unit: "days",
    description: "Days elapsed since the account's most recent on-time payment.",
    baseline: { min: 0, q1: 2, median: 5, q3: 10, max: 25 },
    current: { min: 3, q1: 15, median: 30, q3: 45, max: 70 },
  },
  {
    id: "approval-latency",
    name: "Approval latency (p50)",
    unit: "ms",
    description: "End-to-end scoring latency from request to decision, median.",
    baseline: { min: 80, q1: 120, median: 150, q3: 190, max: 320 },
    current: { min: 90, q1: 150, median: 250, q3: 300, max: 360 },
  },
  {
    id: "login-frequency",
    name: "Login frequency",
    unit: "count",
    description: "Account logins per week across all channels.",
    baseline: { min: 1, q1: 3, median: 6, q3: 10, max: 20 },
    current: { min: 1, q1: 4, median: 7, q3: 11, max: 19 },
  },
  {
    id: "chargeback-rate",
    name: "Chargeback rate",
    unit: "percent",
    description: "Share of transactions this window that were charged back.",
    baseline: { min: 0.1, q1: 0.4, median: 0.7, q3: 1.2, max: 2.5 },
    current: { min: 0.8, q1: 2.0, median: 3.4, q3: 4.6, max: 6.0 },
  },
  {
    id: "device-trust",
    name: "Device trust score",
    unit: "score",
    description: "Composite device-fingerprint trust score, 0 (untrusted) to 100.",
    baseline: { min: 55, q1: 70, median: 80, q3: 88, max: 98 },
    current: { min: 40, q1: 58, median: 64, q3: 75, max: 90 },
  },
  {
    id: "ip-risk",
    name: "IP risk score",
    unit: "score",
    description: "Composite network/IP reputation risk score, 0 (clean) to 100.",
    baseline: { min: 5, q1: 15, median: 24, q3: 35, max: 60 },
    current: { min: 6, q1: 16, median: 26, q3: 34, max: 58 },
  },
];

export type Severity = "stable" | "watch" | "drift";

/**
 * Severity is purely a function of *where the current median sits relative to the baseline
 * reference band* — never a separately hardcoded label. Inside the baseline box (Q1–Q3) is
 * "stable"; inside the baseline whiskers but outside the box is "watch"; beyond the baseline
 * whiskers entirely is "drift".
 */
export function severityOf(feature: Feature): Severity {
  const { median } = feature.current;
  const { q1, q3, min, max } = feature.baseline;
  if (median >= q1 && median <= q3) return "stable";
  if (median >= min && median <= max) return "watch";
  return "drift";
}

/**
 * Signed drift score in units of the baseline IQR: 0 while the current median sits inside the
 * baseline box, positive above Q3, negative below Q1. This is the single number backing both
 * the grid cards and the table's "Drift score" column, so they can never contradict each other.
 */
export function driftScoreOf(feature: Feature): number {
  const { median } = feature.current;
  const { q1, q3 } = feature.baseline;
  const iqr = q3 - q1 || 1;
  if (median > q3) return (median - q3) / iqr;
  if (median < q1) return (median - q1) / iqr;
  return 0;
}

export const SEVERITY_LABEL: Record<Severity, string> = {
  stable: "Stable",
  watch: "Watch",
  drift: "Drifted",
};

export const SEVERITY_RANK: Record<Severity, number> = { drift: 2, watch: 1, stable: 0 };

function round(value: number, decimals = 2): number {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}

export function formatValue(unit: Unit, value: number): string {
  switch (unit) {
    case "usd":
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }).format(value);
    case "percent":
      return `${value.toFixed(1)}%`;
    case "ms":
      return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value)} ms`;
    case "days":
      return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value)}d`;
    case "count":
      return new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(value);
    case "score":
      return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);
    default:
      return String(value);
  }
}

export function formatDrift(score: number): string {
  if (score === 0) return "0.00";
  const sign = score > 0 ? "+" : "\u2212";
  return `${sign}${Math.abs(score).toFixed(2)}`;
}

/**
 * Eight recent monitoring-window medians for the trend view, interpolated deterministically
 * between the baseline median and the current median along a fixed (non-random) zigzag pattern
 * so the trend reads as organic drift rather than a straight ramp — every value is a pure
 * function of the feature's own baseline/current numbers, nothing is independently hardcoded.
 */
const TREND_PATTERN = [0, 0.18, 0.34, 0.3, 0.52, 0.62, 0.8, 1];
const TREND_WOBBLE = [0, 0.4, -0.3, 0.5, -0.4, 0.3, -0.2, 0];

export function trendOf(feature: Feature): number[] {
  const { median: base } = feature.baseline;
  const { median: cur } = feature.current;
  const span = cur - base;
  const iqr = feature.baseline.q3 - feature.baseline.q1 || 1;
  return TREND_PATTERN.map((t, i) => round(base + span * t + iqr * 0.06 * TREND_WOBBLE[i]));
}

export const WINDOW_LABELS = ["W-7", "W-6", "W-5", "W-4", "W-3", "W-2", "W-1", "W-0"];

export interface SummaryCounts {
  total: number;
  stable: number;
  watch: number;
  drift: number;
}

export function summarize(features: Feature[]): SummaryCounts {
  return features.reduce<SummaryCounts>(
    (acc, f) => {
      const s = severityOf(f);
      acc[s] += 1;
      acc.total += 1;
      return acc;
    },
    { total: 0, stable: 0, watch: 0, drift: 0 },
  );
}

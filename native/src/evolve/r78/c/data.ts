// native/src/evolve/r78/c/data.ts
//
// Deterministic dummy data for the "Your Trust & Safety Score" record screen.
// Nothing here is randomized or clock-derived: every displayed number is
// either a fixed constant below or arithmetic performed on those constants
// at module load / render time, so the same inputs always produce the same
// score.

export type FactorId = "identity" | "transactions" | "responseRate" | "disputes";

export type FactorBand = "strong" | "steady" | "watch" | "low";

export interface TrustFactor {
  id: FactorId;
  label: string;
  /** How many of the 100 total points this factor can contribute. */
  weightPoints: number;
  /** This factor's own 0-100 reading. */
  value: number;
  /** Always-visible one-line summary. */
  summary: string;
  /** Shown only when the row is expanded — includes the arithmetic. */
  detail: string;
}

// ---- Fixed inputs -----------------------------------------------------

const IDENTITY_VERIFIED = true;

const COMPLETED_TRANSACTIONS = 142;
const TRANSACTIONS_FOR_FULL_CREDIT = 150;

const RESPONSE_RATE_PERCENT = 97;

const ORDERS_CONSIDERED_FOR_DISPUTES = 142;
const DISPUTES_RESOLVED_AGAINST_USER: number = 2;
const POINTS_LOST_PER_DISPUTE = 20;

// ---- Derived per-factor readings --------------------------------------

const identityValue = IDENTITY_VERIFIED ? 100 : 0;

const transactionsRatio = Math.min(1, COMPLETED_TRANSACTIONS / TRANSACTIONS_FOR_FULL_CREDIT);
const transactionsValue = Math.round(transactionsRatio * 100);

const responseValue = RESPONSE_RATE_PERCENT;

const disputesValue = Math.max(
  0,
  100 - DISPUTES_RESOLVED_AGAINST_USER * POINTS_LOST_PER_DISPUTE,
);

export const TRUST_FACTORS: TrustFactor[] = [
  {
    id: "identity",
    label: "Identity Verification",
    weightPoints: 30,
    value: identityValue,
    summary: IDENTITY_VERIFIED
      ? "Government-issued ID confirmed on file."
      : "No verified ID on file.",
    detail: IDENTITY_VERIFIED
      ? "Your government-issued ID was checked and confirmed against your account. A verified ID earns the full 30 of 30 possible points for this factor."
      : "No verified ID is on file for this account, so this factor earns 0 of 30 possible points.",
  },
  {
    id: "transactions",
    label: "Completed Transactions",
    weightPoints: 25,
    value: transactionsValue,
    summary: `${COMPLETED_TRANSACTIONS} transactions completed.`,
    detail: `${COMPLETED_TRANSACTIONS} of a ${TRANSACTIONS_FOR_FULL_CREDIT}-transaction benchmark completed (${COMPLETED_TRANSACTIONS} ÷ ${TRANSACTIONS_FOR_FULL_CREDIT} rounds to ${transactionsValue}%). This factor contributes ${formatContribution(pointsFor(transactionsValue, 25))} of 25 possible points.`,
  },
  {
    id: "responseRate",
    label: "Response Rate",
    weightPoints: 25,
    value: responseValue,
    summary: `${RESPONSE_RATE_PERCENT}% of buyer messages answered within 24 hours.`,
    detail: `Measured over your last 90 days of activity. This factor contributes ${formatContribution(pointsFor(responseValue, 25))} of 25 possible points.`,
  },
  {
    id: "disputes",
    label: "Dispute History",
    weightPoints: 20,
    value: disputesValue,
    summary:
      DISPUTES_RESOLVED_AGAINST_USER === 0
        ? "No disputes resolved against you."
        : `${DISPUTES_RESOLVED_AGAINST_USER} dispute${DISPUTES_RESOLVED_AGAINST_USER === 1 ? "" : "s"} resolved against you in the last 12 months.`,
    detail: `Out of ${ORDERS_CONSIDERED_FOR_DISPUTES} completed orders, ${DISPUTES_RESOLVED_AGAINST_USER} dispute${DISPUTES_RESOLVED_AGAINST_USER === 1 ? "" : "s"} ${DISPUTES_RESOLVED_AGAINST_USER === 1 ? "was" : "were"} resolved against you, at ${POINTS_LOST_PER_DISPUTE} points each (100 − ${DISPUTES_RESOLVED_AGAINST_USER * POINTS_LOST_PER_DISPUTE} = ${disputesValue}). This factor contributes ${formatContribution(pointsFor(disputesValue, 20))} of 20 possible points and is the main thing holding this score back.`,
  },
];

// ---- Shared arithmetic helpers -----------------------------------------

/** Points a factor contributes toward the 100-point total. */
export function pointsFor(value: number, weightPoints: number): number {
  return (value * weightPoints) / 100;
}

/** Renders a contribution amount without a trailing ".00" on whole numbers. */
export function formatContribution(points: number): string {
  return Number.isInteger(points) ? String(points) : points.toFixed(2);
}

export function bandForValue(value: number): FactorBand {
  if (value >= 90) return "strong";
  if (value >= 70) return "steady";
  if (value >= 50) return "watch";
  return "low";
}

/** The overall 0-100 score: the sum of every factor's weighted contribution. */
export const OVERALL_SCORE = Math.round(
  TRUST_FACTORS.reduce((sum, factor) => sum + pointsFor(factor.value, factor.weightPoints), 0),
);

export interface StandingTier {
  label: string;
  description: string;
}

export function tierForScore(score: number): StandingTier {
  if (score >= 90) {
    return {
      label: "Excellent standing",
      description: "Your account is in excellent standing across the factors we track.",
    };
  }
  if (score >= 75) {
    return {
      label: "Good standing",
      description: "Your account is in good standing, with at least one factor worth watching.",
    };
  }
  if (score >= 50) {
    return {
      label: "Fair standing",
      description: "Your account is in fair standing. Review the factors below to see what's affecting it.",
    };
  }
  return {
    label: "Needs attention",
    description: "Your account needs attention. Review the factors below for details.",
  };
}

/** The formula line shown in the footer, built from the live contribution numbers. */
export const SCORE_FORMULA_LINE = `${TRUST_FACTORS.map((f) =>
  formatContribution(pointsFor(f.value, f.weightPoints)),
).join(" + ")} = ${OVERALL_SCORE}`;

export const LAST_RECALCULATED_LABEL = "Last recalculated Dec 1, 2026";

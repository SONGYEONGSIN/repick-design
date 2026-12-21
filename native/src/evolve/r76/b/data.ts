// native/src/evolve/r76/b/data.ts
//
// Deterministic dummy data + pure formatting helpers for the
// "Recover a Failed Payout Transfer" screen. No Math.random, no Date.now,
// no argument-less `new Date()` anywhere below — every value is fixed or a
// pure computation over fixed inputs.

export interface PayoutMethodInfo {
  id: string;
  label: string;
  kind: "card" | "bank";
  subtitle: string;
}

export interface RetryAttemptResult {
  attempt: number; // 1-indexed
  succeeded: boolean;
  statusLabel: string;
}

export interface CalendarDate {
  year: number;
  month: number; // 1-12
  day: number;
}

// --- The transfer that failed -------------------------------------------

export const ORIGINAL_METHOD: PayoutMethodInfo = {
  id: "card-4821",
  label: "Visa debit \u2022\u2022\u2022\u2022 4821",
  kind: "card",
  subtitle: "Primary payout method",
};

export const FAILED_AMOUNT_CENTS = 48219; // $482.19
export const FAILED_ON: CalendarDate = { year: 2026, month: 12, day: 18 };

export const FAILURE_REASON_LABEL = "Declined by card issuer \u2014 temporary hold";
export const FAILURE_REASON_DETAIL =
  "Your card issuer blocked this transfer with a temporary hold on the account. Holds like this sometimes clear within a day or two, so retrying the same card can work.";

// --- Retry escalation ------------------------------------------------------

export const MAX_RETRIES = 2;

// Deterministic outcome table for each retry attempt against ORIGINAL_METHOD.
// Index 0 = attempt 1, index 1 = attempt 2. Fixed outcomes, not generated.
export const RETRY_OUTCOMES: RetryAttemptResult[] = [
  {
    attempt: 1,
    succeeded: false,
    statusLabel: "Still declined by the card issuer.",
  },
  {
    attempt: 2,
    succeeded: false,
    statusLabel: "Declined again \u2014 the issuer hold has not cleared.",
  },
];

// Simulated in-flight delay before a retry resolves. Fixed duration, not random.
export const RETRY_SIMULATION_MS = 900;

// --- Backup payout methods ------------------------------------------------

export const BACKUP_METHODS: PayoutMethodInfo[] = [
  {
    id: "bank-7790",
    label: "Wells Fargo Checking \u2022\u2022\u2022\u2022 7790",
    kind: "bank",
    subtitle: "Verified \u00b7 linked Mar 2026",
  },
  {
    id: "bank-2214",
    label: "Ally Online Savings \u2022\u2022\u2022\u2022 2214",
    kind: "bank",
    subtitle: "Verified \u00b7 linked Jul 2026",
  },
];

// --- Support escalation copy ------------------------------------------------

export const SUPPORT_CONFIRMATION_LABEL =
  "Support request submitted. A payouts specialist will follow up by email within one business day.";

// --- Pure formatting helpers -------------------------------------------------

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function formatCalendarDate(d: CalendarDate): string {
  return `${MONTH_NAMES[d.month - 1]} ${d.day}, ${d.year}`;
}

// Hand-rolled digit grouping. Hermes's Intl support has historically been
// inconsistent across platforms/versions, so this avoids
// Intl.NumberFormat / .toLocaleString entirely in favor of plain arithmetic
// and string building.
export function formatUsd(cents: number): string {
  const negative = cents < 0;
  const abs = Math.abs(Math.trunc(cents));
  const dollars = Math.floor(abs / 100);
  const remainderCents = abs % 100;

  const digits = String(dollars);
  let grouped = "";
  for (let i = 0; i < digits.length; i++) {
    if (i > 0 && (digits.length - i) % 3 === 0) {
      grouped += ",";
    }
    grouped += digits[i];
  }

  const centsStr = remainderCents < 10 ? `0${remainderCents}` : `${remainderCents}`;
  return `${negative ? "-" : ""}$${grouped}.${centsStr}`;
}

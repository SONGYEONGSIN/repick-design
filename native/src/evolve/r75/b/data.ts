// native/src/evolve/r75/b/data.ts
// auto-native-r75, candidate b — Instant Payout Advance.
//
// Fixed, deterministic inputs for a fee-for-speed cash advance against ONE
// pending payout. There is no Math.random/Date.now/new Date() anywhere —
// every "date" below is a hand-written label, and the fee schedule is a
// real fixed table the screen looks up and multiplies against the balance,
// not a set of pre-written dollar strings that happen to agree with each
// other.

export type SpeedTier = {
  id: string;
  /** Title-case label for headers/stop chips, e.g. "Tomorrow". */
  speedLabel: string;
  /** Lowercase adverbial form for inline sentences, e.g. "tomorrow". */
  whenAdverb: string;
  /** Fixed display date this tier would actually pay out on. */
  dateLabel: string;
  /** How many days before the scheduled settlement this tier pays out. */
  daysEarly: number;
  /** Fee in basis points (1/100 of a percent) of the pending balance. */
  feeBps: number;
};

// The pending payout this screen is about. One payout, one balance — this
// is not the multi-period PayoutStatementsScreen ledger and not the
// payout-METHOD reordering screen; it is a single still-pending amount the
// seller can trade fee-for-speed against.
export const PENDING_BALANCE_CENTS = 124000; // $1,240.00
export const SETTLEMENT_DATE_LABEL = "December 24, 2026";
export const TODAY_DATE_LABEL = "December 20, 2026";
export const PAYOUT_REFERENCE = "PO-88421";
export const ORDER_COUNT_IN_PAYOUT = 6;

export const FUNDING_DESTINATION_LABEL = "Visa debit card ····4417";

// Ordered slowest (cheapest) → fastest (priciest). Fee basis points are a
// fixed schedule keyed to how many days early the money moves — the screen
// derives every dollar figure from this table and the balance above; it
// never hardcodes a dollar string on its own.
export const SPEED_TIERS: readonly SpeedTier[] = [
  {
    id: "in-3-days",
    speedLabel: "In 3 days",
    whenAdverb: "in 3 days",
    dateLabel: "December 23, 2026",
    daysEarly: 1,
    feeBps: 125, // 1.25%
  },
  {
    id: "in-2-days",
    speedLabel: "In 2 days",
    whenAdverb: "in 2 days",
    dateLabel: "December 22, 2026",
    daysEarly: 2,
    feeBps: 275, // 2.75%
  },
  {
    id: "tomorrow",
    speedLabel: "Tomorrow",
    whenAdverb: "tomorrow",
    dateLabel: "December 21, 2026",
    daysEarly: 3,
    feeBps: 450, // 4.50%
  },
  {
    id: "today",
    speedLabel: "Today",
    whenAdverb: "today",
    dateLabel: TODAY_DATE_LABEL,
    daysEarly: 4,
    feeBps: 650, // 6.50%
  },
] as const;

export function feeCentsForTier(tier: SpeedTier): number {
  return Math.round((PENDING_BALANCE_CENTS * tier.feeBps) / 10000);
}

export function netCentsForTier(tier: SpeedTier): number {
  return PENDING_BALANCE_CENTS - feeCentsForTier(tier);
}

// Hand-rolled digit grouping instead of `.toLocaleString("en-US")` — Hermes
// has had inconsistent Intl coverage across RN/Expo versions, so plain
// string-building is the more portable choice here.
function groupThousands(digits: string): string {
  let result = "";
  let count = 0;
  for (let i = digits.length - 1; i >= 0; i--) {
    result = digits[i] + result;
    count++;
    if (count % 3 === 0 && i !== 0) result = "," + result;
  }
  return result;
}

export function formatUsd(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  const dollars = Math.floor(abs / 100);
  const centsPart = abs % 100;
  const dollarsStr = groupThousands(String(dollars));
  const centsStr = String(centsPart).padStart(2, "0");
  return `${sign}$${dollarsStr}.${centsStr}`;
}

export function formatFeePercent(bps: number): string {
  // All tiers above are multiples of 25 bps, so this always divides evenly
  // to two clean decimal places (6.50%, 4.50%, 2.75%, 1.25%).
  return `${(bps / 100).toFixed(2)}%`;
}

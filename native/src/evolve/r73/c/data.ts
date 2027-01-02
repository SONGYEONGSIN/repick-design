// native/src/evolve/r73/c/data.ts — deterministic dummy data for
// PayoutStatementsScreen (auto-native-r73, candidate c).
//
// Domain: "Download Your Seller Payout Statements" — a read-only history of
// past PAYOUT SETTLEMENTS, i.e. the money-movement record tied to an actual
// bank transfer. Each row is one period's full settlement: what was sold
// (gross), what the marketplace kept (selling fee + payment processing
// fee), what was given back to buyers (refunds), and what actually landed
// in the seller's bank account (net payout) — plus the date that transfer
// happened. This is deliberately NOT a transaction-count summary and NOT a
// performance/engagement digest; every figure here is a settlement-ledger
// line, not an analytics metric.
//
// No Math.random / Date.now / argument-less `new Date()` anywhere below —
// every date is a fixed string, every amount a fixed literal (GENERATION §5).

export type PayoutStatementRecord = {
  id: string;
  statementId: string;
  periodLabel: string;
  paidOutDateLabel: string;
  settledOrderCount: number;
  grossSalesAmount: number;
  sellingFeeAmount: number;
  sellingFeeRatePercent: number;
  processingFeeAmount: number;
  processingFeeRatePercent: number;
  refundsAmount: number;
  refundedOrderCount: number;
  netPayoutAmount: number;
  fileFormatLabel: string;
  fileSizeLabel: string;
};

export const BANK_DESTINATION = {
  bankName: "KB Kookmin Bank",
  accountLast4: "1234",
  holderName: "Kang Jiho",
} as const;

// Most recent settlement first — this is a history, read top-to-bottom as
// "most recently paid out" to "oldest on record".
export const PAYOUT_STATEMENTS: PayoutStatementRecord[] = [
  {
    id: "stmt-2026-11",
    statementId: "PST-202611-KR",
    periodLabel: "November 2026",
    paidOutDateLabel: "Dec 3, 2026",
    settledOrderCount: 34,
    grossSalesAmount: 2_480_000,
    sellingFeeAmount: 148_800,
    sellingFeeRatePercent: 6,
    processingFeeAmount: 54_560,
    processingFeeRatePercent: 2.2,
    refundsAmount: 62_000,
    refundedOrderCount: 2,
    netPayoutAmount: 2_214_640,
    fileFormatLabel: "PDF",
    fileSizeLabel: "188 KB",
  },
  {
    id: "stmt-2026-10",
    statementId: "PST-202610-KR",
    periodLabel: "October 2026",
    paidOutDateLabel: "Nov 3, 2026",
    settledOrderCount: 27,
    grossSalesAmount: 1_960_000,
    sellingFeeAmount: 117_600,
    sellingFeeRatePercent: 6,
    processingFeeAmount: 43_120,
    processingFeeRatePercent: 2.2,
    refundsAmount: 38_500,
    refundedOrderCount: 1,
    netPayoutAmount: 1_760_780,
    fileFormatLabel: "PDF",
    fileSizeLabel: "171 KB",
  },
  {
    id: "stmt-2026-09",
    statementId: "PST-202609-KR",
    periodLabel: "September 2026",
    paidOutDateLabel: "Oct 3, 2026",
    settledOrderCount: 31,
    grossSalesAmount: 2_210_000,
    sellingFeeAmount: 132_600,
    sellingFeeRatePercent: 6,
    processingFeeAmount: 48_620,
    processingFeeRatePercent: 2.2,
    refundsAmount: 0,
    refundedOrderCount: 0,
    netPayoutAmount: 2_028_780,
    fileFormatLabel: "PDF",
    fileSizeLabel: "179 KB",
  },
  {
    id: "stmt-2026-08",
    statementId: "PST-202608-KR",
    periodLabel: "August 2026",
    paidOutDateLabel: "Sep 3, 2026",
    settledOrderCount: 22,
    grossSalesAmount: 1_540_000,
    sellingFeeAmount: 92_400,
    sellingFeeRatePercent: 6,
    processingFeeAmount: 33_880,
    processingFeeRatePercent: 2.2,
    refundsAmount: 54_000,
    refundedOrderCount: 2,
    netPayoutAmount: 1_359_720,
    fileFormatLabel: "PDF",
    fileSizeLabel: "164 KB",
  },
  {
    id: "stmt-2026-07",
    statementId: "PST-202607-KR",
    periodLabel: "July 2026",
    paidOutDateLabel: "Aug 3, 2026",
    settledOrderCount: 25,
    grossSalesAmount: 1_780_000,
    sellingFeeAmount: 106_800,
    sellingFeeRatePercent: 6,
    processingFeeAmount: 39_160,
    processingFeeRatePercent: 2.2,
    refundsAmount: 21_000,
    refundedOrderCount: 1,
    netPayoutAmount: 1_613_040,
    fileFormatLabel: "PDF",
    fileSizeLabel: "168 KB",
  },
  {
    id: "stmt-2026-06",
    statementId: "PST-202606-KR",
    periodLabel: "June 2026",
    paidOutDateLabel: "Jul 3, 2026",
    settledOrderCount: 19,
    grossSalesAmount: 1_320_000,
    sellingFeeAmount: 79_200,
    sellingFeeRatePercent: 6,
    processingFeeAmount: 29_040,
    processingFeeRatePercent: 2.2,
    refundsAmount: 0,
    refundedOrderCount: 0,
    netPayoutAmount: 1_211_760,
    fileFormatLabel: "PDF",
    fileSizeLabel: "156 KB",
  },
];

// Sum of every net payout on record — a fixed reduction over the fixed
// array above, not a value computed from any live/random source.
export const LIFETIME_NET_PAYOUT_TOTAL: number = PAYOUT_STATEMENTS.reduce(
  (sum, statement) => sum + statement.netPayoutAmount,
  0
);

// How long a per-row "Saved" confirmation stays visible before the button
// and the shared notice both revert to idle. Sized to this screen's own
// longest confirmation sentence (~9 words — "Payout statement for
// September 2026 saved — PDF, 179 KB.") at a comfortable ~200wpm reading
// pace (≈2.7s), plus a ~1.5s buffer for the eye to find the notice first —
// not a round number borrowed from elsewhere.
export const DOWNLOAD_CONFIRM_VISIBLE_MS = 4200;

// Hand-rolled digit grouping instead of `.toLocaleString("en-US")` — Hermes'
// Intl support is inconsistent across builds, and this screen carries many
// currency figures per row, so determinism here matters more than usual
// (GENERATION §5, reinforced by the open delta on currency formatting).
export function formatKRW(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  const digits = Math.round(Math.abs(amount)).toString();
  const withCommas = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  // Thin space between the ₩ glyph and the digits so the glyph's stroke
  // doesn't run into the first digit at body text size.
  return `${sign}₩ ${withCommas}`;
}

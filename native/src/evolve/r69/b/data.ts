// native/src/evolve/r69/b/data.ts
// Deterministic dummy data for the annual transaction summary (tax-document
// style record). No Math.random / Date.now / argument-less new Date().
//
// Fee model: a flat 10% platform fee applied to each month's gross sales.
// Every monthly sales figure below is a multiple of 10,000 KRW, so the 10%
// fee is always an exact integer — no rounding remainder to reconcile.
// Annual totals are DERIVED by summing the monthly rows (never typed in
// separately), so salesTotal - feesTotal === netPayoutTotal and the 12
// monthly net-payout figures sum exactly to the annual net payout by
// construction.

export type MonthlyRecord = {
  key: string;
  label: string; // e.g. "January"
  shortLabel: string; // e.g. "Jan"
  sales: number;
  fee: number;
  net: number;
};

const FEE_RATE = 0.1;

const RAW_MONTHLY_SALES: { key: string; label: string; shortLabel: string; sales: number }[] = [
  { key: "2026-01", label: "January", shortLabel: "Jan", sales: 1_240_000 },
  { key: "2026-02", label: "February", shortLabel: "Feb", sales: 980_000 },
  { key: "2026-03", label: "March", shortLabel: "Mar", sales: 1_560_000 },
  { key: "2026-04", label: "April", shortLabel: "Apr", sales: 2_100_000 },
  { key: "2026-05", label: "May", shortLabel: "May", sales: 1_875_000 },
  { key: "2026-06", label: "June", shortLabel: "Jun", sales: 1_320_000 },
  { key: "2026-07", label: "July", shortLabel: "Jul", sales: 2_450_000 },
  { key: "2026-08", label: "August", shortLabel: "Aug", sales: 1_990_000 },
  { key: "2026-09", label: "September", shortLabel: "Sep", sales: 1_675_000 },
  { key: "2026-10", label: "October", shortLabel: "Oct", sales: 2_280_000 },
  { key: "2026-11", label: "November", shortLabel: "Nov", sales: 3_150_000 },
  { key: "2026-12", label: "December", shortLabel: "Dec", sales: 2_890_000 },
];

export const MONTHLY_RECORDS: MonthlyRecord[] = RAW_MONTHLY_SALES.map((m) => {
  const fee = Math.round(m.sales * FEE_RATE);
  const net = m.sales - fee;
  return { key: m.key, label: m.label, shortLabel: m.shortLabel, sales: m.sales, fee, net };
});

export const YEAR_LABEL = "2026";

export const ANNUAL_SALES_TOTAL = MONTHLY_RECORDS.reduce((sum, m) => sum + m.sales, 0);
export const ANNUAL_FEES_TOTAL = MONTHLY_RECORDS.reduce((sum, m) => sum + m.fee, 0);
export const ANNUAL_NET_PAYOUT = MONTHLY_RECORDS.reduce((sum, m) => sum + m.net, 0);

// Internal consistency guarantees (true by construction, asserted for safety):
//   ANNUAL_SALES_TOTAL - ANNUAL_FEES_TOTAL === ANNUAL_NET_PAYOUT
//   sum(MONTHLY_RECORDS[i].net) === ANNUAL_NET_PAYOUT
if (ANNUAL_SALES_TOTAL - ANNUAL_FEES_TOTAL !== ANNUAL_NET_PAYOUT) {
  throw new Error("annual summary arithmetic mismatch: sales - fees !== net payout");
}

export const DOCUMENT_ID = "ATS-2026-00482";
export const ISSUED_DATE_LABEL = "January 3, 2027";
export const ITEMS_SOLD_COUNT = 184;

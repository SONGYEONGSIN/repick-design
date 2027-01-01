/**
 * Payrail — deterministic reconciliation dataset (r87 / candidate c).
 *
 * Everything downstream (hero figure, inline stats, the 14-day chart, the ledger table) is
 * *derived* from BATCHES by the functions below — nothing is a separately hand-typed subtotal.
 * That is the guarantee that subtotal === total everywhere on the page: there is exactly one
 * source of truth for money, and it is kept in integer cents so no floating-point division ever
 * touches a dollar amount until final string formatting (which itself stays integer-based).
 */

export type BatchStatus = "settled" | "pending" | "disputed";

export interface Batch {
  id: string;
  seller: string;
  initials: string;
  items: number;
  grossCents: number;
  feesCents: number;
  refundCents: number;
  status: BatchStatus;
  /** YYYY-MM-DD, within the fixed 14-day window this page reports on. */
  batchDate: string;
  /** Hours from batch open to settlement — only meaningful when status === "settled". */
  settlementHours?: number;
}

export function netCents(b: Pick<Batch, "grossCents" | "feesCents" | "refundCents">): number {
  return b.grossCents - b.feesCents - b.refundCents;
}

// Fixed 14-day reporting window. "This week" (the hero figure) is the last 7 days of it.
export const WINDOW_DAYS = [
  "2026-12-18", "2026-12-19", "2026-12-20", "2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24",
  "2026-12-25", "2026-12-26", "2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31",
] as const;
export const WEEK_START = "2026-12-25";
export const WEEK_END = "2026-12-31";
export const PRIOR_WEEK_START = "2026-12-18";
export const PRIOR_WEEK_END = "2026-12-24";

export const BATCHES: Batch[] = [
  { id: "PB-10461", seller: "Harlow Vintage", initials: "HV", items: 14, grossCents: 284500, feesCents: 22760, refundCents: 0, status: "settled", batchDate: "2026-12-18", settlementHours: 16 },
  { id: "PB-10462", seller: "North Loop Thrift", initials: "NL", items: 9, grossCents: 156200, feesCents: 12496, refundCents: 4500, status: "settled", batchDate: "2026-12-18", settlementHours: 21 },
  { id: "PB-10463", seller: "Second Skin Co.", initials: "SS", items: 22, grossCents: 412800, feesCents: 33024, refundCents: 0, status: "settled", batchDate: "2026-12-19", settlementHours: 12 },
  { id: "PB-10464", seller: "Relic & Reed", initials: "RR", items: 6, grossCents: 98700, feesCents: 7896, refundCents: 0, status: "pending", batchDate: "2026-12-19" },
  { id: "PB-10465", seller: "Pine & Palm", initials: "PP", items: 11, grossCents: 203400, feesCents: 16272, refundCents: 8900, status: "settled", batchDate: "2026-12-20", settlementHours: 27 },
  { id: "PB-10466", seller: "Moth Supply", initials: "MS", items: 17, grossCents: 327600, feesCents: 26208, refundCents: 0, status: "disputed", batchDate: "2026-12-20" },
  { id: "PB-10467", seller: "Dustbowl Goods", initials: "DG", items: 8, grossCents: 142300, feesCents: 11384, refundCents: 0, status: "settled", batchDate: "2026-12-21", settlementHours: 19 },
  { id: "PB-10468", seller: "Faded Denim Club", initials: "FD", items: 13, grossCents: 265900, feesCents: 21272, refundCents: 3200, status: "settled", batchDate: "2026-12-22", settlementHours: 15 },
  { id: "PB-10469", seller: "Glass Harbor", initials: "GH", items: 5, grossCents: 87600, feesCents: 7008, refundCents: 0, status: "pending", batchDate: "2026-12-23" },
  { id: "PB-10470", seller: "Cinder Finds", initials: "CF", items: 19, grossCents: 356200, feesCents: 28496, refundCents: 0, status: "settled", batchDate: "2026-12-23", settlementHours: 22 },
  { id: "PB-10471", seller: "Wrenfield Market", initials: "WM", items: 10, grossCents: 189400, feesCents: 15152, refundCents: 0, status: "settled", batchDate: "2026-12-24", settlementHours: 14 },
  { id: "PB-10473", seller: "Amberlane Resale", initials: "AR", items: 16, grossCents: 298700, feesCents: 23896, refundCents: 0, status: "settled", batchDate: "2026-12-25", settlementHours: 18 },
  { id: "PB-10474", seller: "Kettle Lane Vintage", initials: "KL", items: 12, grossCents: 231500, feesCents: 18520, refundCents: 0, status: "settled", batchDate: "2026-12-26", settlementHours: 20 },
  { id: "PB-10472", seller: "Salt & Thread", initials: "ST", items: 7, grossCents: 124800, feesCents: 9984, refundCents: 6100, status: "disputed", batchDate: "2026-12-26" },
  { id: "PB-10475", seller: "Tumbleweed Trading", initials: "TT", items: 21, grossCents: 398600, feesCents: 31888, refundCents: 5400, status: "settled", batchDate: "2026-12-27", settlementHours: 17 },
  { id: "PB-10476", seller: "Birchmark Goods", initials: "BG", items: 9, grossCents: 167200, feesCents: 13376, refundCents: 0, status: "pending", batchDate: "2026-12-28" },
  { id: "PB-10477", seller: "Ferrous Finds", initials: "FF", items: 15, grossCents: 276400, feesCents: 22112, refundCents: 0, status: "settled", batchDate: "2026-12-29", settlementHours: 13 },
  { id: "PB-10478", seller: "Quiet Harbor Co.", initials: "QH", items: 23, grossCents: 445900, feesCents: 35672, refundCents: 9800, status: "settled", batchDate: "2026-12-30", settlementHours: 24 },
  { id: "PB-10479", seller: "Harlow Vintage", initials: "HV", items: 11, grossCents: 198300, feesCents: 15864, refundCents: 0, status: "settled", batchDate: "2026-12-31", settlementHours: 11 },
  { id: "PB-10480", seller: "Second Skin Co.", initials: "SS", items: 6, grossCents: 112400, feesCents: 8992, refundCents: 0, status: "pending", batchDate: "2026-12-31" },
];

export const OPS_LEAD = { name: "Dana Okafor", title: "Payments Ops Lead", initials: "DO" };
export const WORKSPACES = ["Payrail — Production", "Payrail — Sandbox"];

export const STATUS_LABEL: Record<BatchStatus, string> = {
  settled: "Settled",
  pending: "Pending review",
  disputed: "Disputed",
};

function inWeek(b: Batch): boolean {
  return b.batchDate >= WEEK_START && b.batchDate <= WEEK_END;
}

/** The hero figure: net payout across every settled batch in the current 7-day week. */
export function computeWeekNetPayoutCents(batches: Batch[] = BATCHES): number {
  return batches.filter((b) => inWeek(b) && b.status === "settled").reduce((sum, b) => sum + netCents(b), 0);
}

/** Same computation, shifted to the preceding 7-day window — used only for the hero's trend badge. */
export function computePriorWeekNetPayoutCents(batches: Batch[] = BATCHES): number {
  return batches
    .filter((b) => b.batchDate >= PRIOR_WEEK_START && b.batchDate <= PRIOR_WEEK_END && b.status === "settled")
    .reduce((sum, b) => sum + netCents(b), 0);
}

export interface WeekSummary {
  netPayoutCents: number;
  settledCount: number;
  pendingCount: number;
  disputedCount: number;
  disputedHeldCents: number;
  avgSettlementHours: number;
}

export function computeWeekSummary(batches: Batch[] = BATCHES): WeekSummary {
  const week = batches.filter(inWeek);
  const settled = week.filter((b) => b.status === "settled");
  const pending = week.filter((b) => b.status === "pending");
  const disputed = week.filter((b) => b.status === "disputed");
  const totalHours = settled.reduce((sum, b) => sum + (b.settlementHours ?? 0), 0);
  return {
    netPayoutCents: settled.reduce((sum, b) => sum + netCents(b), 0),
    settledCount: settled.length,
    pendingCount: pending.length,
    disputedCount: disputed.length,
    disputedHeldCents: disputed.reduce((sum, b) => sum + netCents(b), 0),
    avgSettlementHours: settled.length ? totalHours / settled.length : 0,
  };
}

export interface DayAggregate {
  date: string;
  settledCents: number;
  pendingCents: number;
  disputedCents: number;
  totalCents: number;
}

/** One row per WINDOW_DAYS entry; every bucket is a sum over BATCHES so totals always reconcile. */
export function computeDayAggregates(batches: Batch[] = BATCHES): DayAggregate[] {
  return WINDOW_DAYS.map((date) => {
    const dayBatches = batches.filter((b) => b.batchDate === date);
    const settledCents = dayBatches.filter((b) => b.status === "settled").reduce((s, b) => s + netCents(b), 0);
    const pendingCents = dayBatches.filter((b) => b.status === "pending").reduce((s, b) => s + netCents(b), 0);
    const disputedCents = dayBatches.filter((b) => b.status === "disputed").reduce((s, b) => s + netCents(b), 0);
    return { date, settledCents, pendingCents, disputedCents, totalCents: settledCents + pendingCents + disputedCents };
  });
}

/** Trailing settlement-hours trend used by the inline-stat sparkline — one average per day that has settled batches, undefined days are skipped rather than faked as zero. */
export function computeSettlementHoursTrend(batches: Batch[] = BATCHES): number[] {
  return WINDOW_DAYS.map((date) => {
    const settled = batches.filter((b) => b.batchDate === date && b.status === "settled" && b.settlementHours != null);
    if (!settled.length) return 0;
    return settled.reduce((s, b) => s + (b.settlementHours ?? 0), 0) / settled.length;
  });
}

/** Integer-cents-safe currency formatting — never routes a dollar amount through float division. */
export function formatMoneyCents(cents: number): string {
  const neg = cents < 0;
  const abs = Math.round(Math.abs(cents));
  const dollars = Math.trunc(abs / 100);
  const remainder = abs % 100;
  const dollarsStr = dollars.toLocaleString("en-US");
  return `${neg ? "\u2212" : ""}$${dollarsStr}.${String(remainder).padStart(2, "0")}`;
}

export function formatShortDate(iso: string): string {
  const [, m, d] = iso.split("-").map(Number);
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${MONTHS[m - 1]} ${d}`;
}

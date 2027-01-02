// Floodmark — repick's internal seller-payout anomaly monitoring console.
//
// Every number below is produced by plain arithmetic over a fixed index (0..89), never by
// `Math.random`, `Date.now`, or `new Date()`, so server and client renders are byte-identical.
// Calendar labels are computed from a hand-rolled day-of-month table (not the `Date` API) anchored
// so that day index 89 — the last point in the window — lands on Dec 31, matching "today".

export type AnomalyStatus = "open" | "investigating" | "resolved";
export type AnomalyDirection = "over" | "under";

export interface Anomaly {
  id: string;
  dayIndex: number;
  dateLabel: string;
  batchId: string;
  deltaCents: number; // actual - expected, signed. Positive = seller overpaid, negative = underpaid.
  direction: AnomalyDirection;
  status: AnomalyStatus;
  flaggedBy: string;
  note: string;
  /** Only set once resolved — days between flag and close. */
  resolvedInDays?: number;
}

export interface PayoutDay {
  dayIndex: number;
  dateLabel: string;
  expectedCents: number;
  actualCents: number;
  deltaCents: number;
  anomalyId: string | null;
}

export const DAY_COUNT = 90;
export const RANGE_OPTIONS = [30, 60, 90] as const;
export type RangeDays = (typeof RANGE_OPTIONS)[number];

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_LEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; // 2026, not a leap year.

// Window anchored so index 89 is Dec 31 — the window therefore opens on Oct 3.
function dateForIndex(dayIndex: number): { month: number; day: number } {
  let month = 9; // October, 0-indexed
  let day = 3 + dayIndex;
  while (day > MONTH_LEN[month]) {
    day -= MONTH_LEN[month];
    month += 1;
  }
  return { month, day };
}

function dateLabelForIndex(dayIndex: number): string {
  const { month, day } = dateForIndex(dayIndex);
  return `${MONTH_NAMES[month]} ${day}`;
}

function batchIdForIndex(dayIndex: number): string {
  const { month, day } = dateForIndex(dayIndex);
  return `PB-${MONTH_NAMES[month].toUpperCase()}${String(day).padStart(2, "0")}-${String(dayIndex).padStart(3, "0")}`;
}

// The "expected" model value: what repick's margin/fee formula predicts the day's aggregate
// seller-payout total should be, given a slow cross-quarter growth trend and a weekly cadence
// (fewer settlements clear over the weekend-shaped two low days in the 7-day cycle).
function expectedCentsForIndex(dayIndex: number): number {
  const base = 1_850_000; // $18,500.00 floor
  const growth = dayIndex * 3_800; // slow upward drift across the window
  const cycle = dayIndex % 7;
  const weekdayFactor = [1.0, 1.06, 1.1, 1.14, 1.2, 0.72, 0.6][cycle];
  return Math.round((base + growth) * weekdayFactor);
}

// Small, deterministic day-to-day variance that every real reconciliation has even when nothing
// is actually wrong — far below the anomaly threshold, so the chart line reads as smooth except
// at the days that are genuinely flagged. Trig-derived, rounded to whole cents.
function naturalNoiseCentsForIndex(dayIndex: number): number {
  const n = 650 * Math.sin(dayIndex * 0.37) + 380 * Math.cos(dayIndex * 1.21) + 220 * Math.sin(dayIndex * 0.09);
  return Math.round(n);
}

// Hand-placed anomalies: the specific days finance ops has flagged because the actual payout total
// diverged from the expected calculation by more than the $600 triage threshold. Spaced at least
// six days apart everywhere except the most recent week, which intentionally carries the two
// still-open cases — kept to two, not a dense cluster, so their persistent chart annotations never
// have to fight each other for space at any time-range zoom level.
interface AnomalySeed {
  dayIndex: number;
  deltaCents: number;
  status: AnomalyStatus;
  flaggedBy: string;
  note: string;
  resolvedInDays?: number;
}

const ANOMALY_SEEDS: AnomalySeed[] = [
  { dayIndex: 6, deltaCents: 182_000, status: "resolved", resolvedInDays: 1, flaggedBy: "Lena Marsh", note: "Consignment tier fee was misapplied on a bulk batch — paid out at standard rate instead of the seller's premium tier." },
  { dayIndex: 14, deltaCents: -96_000, status: "resolved", resolvedInDays: 2, flaggedBy: "Theo Okafor", note: "A return adjustment was deducted twice in the same settlement cycle." },
  { dayIndex: 22, deltaCents: 310_500, status: "resolved", resolvedInDays: 1, flaggedBy: "Ines Dubois", note: "A promo credit was applied twice during the settlement run." },
  { dayIndex: 29, deltaCents: -154_000, status: "resolved", resolvedInDays: 3, flaggedBy: "Sam Okonkwo", note: "Grading-fee surcharge was applied without the volume-seller waiver." },
  { dayIndex: 37, deltaCents: 228_000, status: "resolved", resolvedInDays: 2, flaggedBy: "Lena Marsh", note: "A manual override bypassed the automated margin check before payout." },
  { dayIndex: 45, deltaCents: -88_000, status: "resolved", resolvedInDays: 1, flaggedBy: "Theo Okafor", note: "Cross-border payout used a stale FX snapshot instead of settlement-day rate." },
  { dayIndex: 53, deltaCents: 417_000, status: "investigating", flaggedBy: "Ines Dubois", note: "Checking whether a refund clawback failed to net against this batch before it cleared." },
  { dayIndex: 61, deltaCents: -121_000, status: "resolved", resolvedInDays: 2, flaggedBy: "Sam Okonkwo", note: "A shipping-damage chargeback was deducted twice from the same payout." },
  { dayIndex: 70, deltaCents: 276_000, status: "investigating", flaggedBy: "Lena Marsh", note: "Checking whether a bulk-relist incentive stacked with the standard commission rate." },
  { dayIndex: 78, deltaCents: -143_500, status: "open", flaggedBy: "Theo Okafor", note: "Commission rate applied doesn't match the seller's current volume tier — needs a ledger recheck." },
  { dayIndex: 84, deltaCents: 198_000, status: "open", flaggedBy: "Ines Dubois", note: "Payout batch appears to have been split across two settlement runs, inflating this day's total." },
  { dayIndex: 88, deltaCents: -266_000, status: "open", flaggedBy: "Sam Okonkwo", note: "A late-return deduction posted after this payout batch had already cleared." },
];

function buildAnomalies(): Anomaly[] {
  return ANOMALY_SEEDS.map((seed) => ({
    id: `an-${String(seed.dayIndex).padStart(3, "0")}`,
    dayIndex: seed.dayIndex,
    dateLabel: dateLabelForIndex(seed.dayIndex),
    batchId: batchIdForIndex(seed.dayIndex),
    deltaCents: seed.deltaCents,
    direction: seed.deltaCents >= 0 ? "over" : "under",
    status: seed.status,
    flaggedBy: seed.flaggedBy,
    note: seed.note,
    resolvedInDays: seed.resolvedInDays,
  }));
}

export const ANOMALIES: Anomaly[] = buildAnomalies();

function buildPayoutDays(): PayoutDay[] {
  const anomalyByIndex = new Map(ANOMALIES.map((a) => [a.dayIndex, a]));
  const days: PayoutDay[] = [];
  for (let i = 0; i < DAY_COUNT; i += 1) {
    const expectedCents = expectedCentsForIndex(i);
    const anomaly = anomalyByIndex.get(i);
    const deltaCents = anomaly ? anomaly.deltaCents : naturalNoiseCentsForIndex(i);
    days.push({
      dayIndex: i,
      dateLabel: dateLabelForIndex(i),
      expectedCents,
      actualCents: expectedCents + deltaCents,
      deltaCents,
      anomalyId: anomaly ? anomaly.id : null,
    });
  }
  return days;
}

export const PAYOUT_DAYS: PayoutDay[] = buildPayoutDays();

export const WORKSPACES = ["repick · Finance Ops — NA", "repick · Finance Ops — EU", "repick · Finance Ops — APAC"];

export const OPS_LEAD = { name: "Lena Marsh", title: "Finance Ops Lead", initials: "LM" };

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function formatCurrency(cents: number, maximumFractionDigits = 2): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: maximumFractionDigits,
    maximumFractionDigits,
  }).format(cents / 100);
}

export function formatSignedCurrency(cents: number, maximumFractionDigits = 2): string {
  const sign = cents >= 0 ? "+" : "\u2212";
  return `${sign}${formatCurrency(Math.abs(cents), maximumFractionDigits)}`;
}

export function formatCompactSignedCurrency(cents: number): string {
  const sign = cents >= 0 ? "+" : "\u2212";
  const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(Math.abs(cents) / 100);
  return `${sign}$${compact}`;
}

export const STATUS_LABEL: Record<AnomalyStatus, string> = {
  open: "Open",
  investigating: "Investigating",
  resolved: "Resolved",
};

export const NEXT_STATUS: Record<AnomalyStatus, AnomalyStatus | null> = {
  open: "investigating",
  investigating: "resolved",
  resolved: null,
};

export interface AnomalyStats {
  thisWeekCount: number;
  thisWeekFlaggedCents: number;
  openCount: number;
  investigatingCount: number;
  resolvedCount: number;
  avgResolutionDays: number;
}

/** Recomputed from live state (not the static seed) so triage actions update the hero in step. */
export function computeStats(anomalies: Anomaly[], dayCount: number = DAY_COUNT): AnomalyStats {
  const weekStart = dayCount - 7;
  const thisWeek = anomalies.filter((a) => a.dayIndex >= weekStart && a.status !== "resolved");
  const resolved = anomalies.filter((a) => a.status === "resolved");
  const resolvedWithDuration = resolved.filter((a) => typeof a.resolvedInDays === "number");
  const avgResolutionDays = resolvedWithDuration.length
    ? Math.round((resolvedWithDuration.reduce((sum, a) => sum + (a.resolvedInDays ?? 0), 0) / resolvedWithDuration.length) * 10) / 10
    : 0;

  return {
    thisWeekCount: thisWeek.length,
    thisWeekFlaggedCents: thisWeek.reduce((sum, a) => sum + Math.abs(a.deltaCents), 0),
    openCount: anomalies.filter((a) => a.status === "open").length,
    investigatingCount: anomalies.filter((a) => a.status === "investigating").length,
    resolvedCount: resolved.length,
    avgResolutionDays,
  };
}

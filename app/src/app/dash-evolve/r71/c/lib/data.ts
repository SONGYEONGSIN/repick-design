// Vetra — Vendor Security Review Workbench
// All data below is deterministic dummy data: literal records, no Math.random / Date.now / bare
// `new Date()`. Dates are parsed from literal ISO strings only, and every aggregate shown in the
// UI is derived from these arrays at render time (never a separately hardcoded number).

export type Section = "queue" | "vendors" | "reports" | "settings";
export type Tier = "Critical" | "High" | "Medium" | "Standard";
export type ActiveStatus = "Pending" | "In Review" | "Escalated";
export type Stage = "Intake" | "Assessment" | "Remediation" | "Sign-off";
export type Outcome = "Cleared" | "Conditional" | "Remediation Required";
export type Period = "quarter" | "ttm";

export interface Reviewer {
  id: string;
  name: string;
  role: string;
  avatar: string; // key into the avatars map wired up in AvatarImg.tsx
  initials: string;
}

export const REVIEWERS: Reviewer[] = [
  { id: "mo", name: "Maya Oduya", role: "Senior Risk Analyst", avatar: "avatar-mo", initials: "MO" },
  { id: "tl", name: "Theo Lindqvist", role: "Risk Analyst", avatar: "avatar-tl", initials: "TL" },
  { id: "pn", name: "Priya Nathan", role: "Senior Risk Analyst", avatar: "avatar-pn", initials: "PN" },
  { id: "so", name: "Sam Okafor", role: "Risk Analyst", avatar: "avatar-so", initials: "SO" },
  { id: "jv", name: "Jules Varga", role: "Risk Analyst II", avatar: "avatar-jv", initials: "JV" },
];

export const WORKSPACES = ["Northwind Financial", "Northwind Financial — EU", "Sandbox Workspace"];

export const CURRENT_USER = {
  name: "Dana Whitfield",
  role: "Program Lead, Vendor Risk",
  initials: "DW",
};

export function reviewerById(id: string): Reviewer {
  const r = REVIEWERS.find((x) => x.id === id);
  if (!r) throw new Error(`Unknown reviewer ${id}`);
  return r;
}

// SLA targets, in business days, per risk tier. Tier order is fixed throughout the page.
export const TIER_ORDER: Tier[] = ["Critical", "High", "Medium", "Standard"];
export const SLA_TARGET_DAYS: Record<Tier, number> = {
  Critical: 5,
  High: 10,
  Medium: 20,
  Standard: 30,
};

export const FINDING_TEMPLATES: { label: string; severity: "High" | "Medium" | "Low" }[] = [
  { label: "SOC 2 Type II report missing or expired", severity: "High" },
  { label: "Encryption-at-rest configuration not verified", severity: "High" },
  { label: "No documented incident response plan", severity: "High" },
  { label: "Multi-factor authentication not enforced for admin accounts", severity: "High" },
  { label: "Subprocessor list is outdated", severity: "Medium" },
  { label: "Data retention policy undefined", severity: "Medium" },
  { label: "Penetration test older than 12 months", severity: "Medium" },
  { label: "Access review cadence undocumented", severity: "Low" },
];

export interface ActiveReview {
  id: number;
  vendor: string;
  tier: Tier;
  status: ActiveStatus;
  stage: Stage;
  daysOpen: number;
  openedISO: string;
  reviewerId: string;
  findingIdx: [number, number];
}

// Anchor "as of" date for every daysOpen figure below is 2026-12-01 (literal, not Date.now()).
export const AS_OF_ISO = "2026-12-01";

export const ACTIVE_REVIEWS: ActiveReview[] = [
  { id: 1, vendor: "Nimbus Cloud Services", tier: "Critical", status: "Escalated", stage: "Remediation", daysOpen: 14, openedISO: "2026-11-17", reviewerId: "tl", findingIdx: [0, 2] },
  { id: 2, vendor: "Latitude Payments", tier: "Critical", status: "In Review", stage: "Assessment", daysOpen: 6, openedISO: "2026-11-25", reviewerId: "pn", findingIdx: [1, 3] },
  { id: 3, vendor: "Vantage Analytics", tier: "High", status: "In Review", stage: "Assessment", daysOpen: 9, openedISO: "2026-11-22", reviewerId: "so", findingIdx: [0, 4] },
  { id: 4, vendor: "Coral Logistics", tier: "High", status: "Pending", stage: "Intake", daysOpen: 2, openedISO: "2026-11-29", reviewerId: "jv", findingIdx: [3, 6] },
  { id: 5, vendor: "Driftwood Data Labs", tier: "Medium", status: "In Review", stage: "Assessment", daysOpen: 12, openedISO: "2026-11-19", reviewerId: "mo", findingIdx: [4, 5] },
  { id: 6, vendor: "Ember HR Systems", tier: "Medium", status: "Escalated", stage: "Remediation", daysOpen: 24, openedISO: "2026-11-07", reviewerId: "tl", findingIdx: [2, 6] },
  { id: 7, vendor: "Harbor Freight Exchange", tier: "Standard", status: "Pending", stage: "Intake", daysOpen: 3, openedISO: "2026-11-28", reviewerId: "pn", findingIdx: [6, 7] },
  { id: 8, vendor: "Palisade Security Inc", tier: "Critical", status: "In Review", stage: "Sign-off", daysOpen: 5, openedISO: "2026-11-26", reviewerId: "so", findingIdx: [0, 1] },
  { id: 9, vendor: "Fenwick Legal Tech", tier: "High", status: "In Review", stage: "Remediation", daysOpen: 11, openedISO: "2026-11-20", reviewerId: "jv", findingIdx: [1, 4] },
  { id: 10, vendor: "Overlook Marketing Suite", tier: "Standard", status: "In Review", stage: "Assessment", daysOpen: 8, openedISO: "2026-11-23", reviewerId: "mo", findingIdx: [5, 7] },
  { id: 11, vendor: "Quill Document Systems", tier: "Medium", status: "Pending", stage: "Intake", daysOpen: 1, openedISO: "2026-11-30", reviewerId: "tl", findingIdx: [5, 6] },
  { id: 12, vendor: "Birchwood Payroll", tier: "High", status: "Escalated", stage: "Remediation", daysOpen: 18, openedISO: "2026-11-13", reviewerId: "pn", findingIdx: [2, 3] },
  { id: 13, vendor: "Stonegate Identity", tier: "Critical", status: "Escalated", stage: "Remediation", daysOpen: 16, openedISO: "2026-11-15", reviewerId: "so", findingIdx: [0, 3] },
  { id: 14, vendor: "Meridian Fleet Ops", tier: "Standard", status: "In Review", stage: "Assessment", daysOpen: 14, openedISO: "2026-11-17", reviewerId: "jv", findingIdx: [4, 7] },
  { id: 15, vendor: "Anchorpoint CRM", tier: "Medium", status: "In Review", stage: "Remediation", daysOpen: 17, openedISO: "2026-11-14", reviewerId: "mo", findingIdx: [1, 5] },
  { id: 16, vendor: "Tidewater Benefits", tier: "High", status: "Pending", stage: "Intake", daysOpen: 4, openedISO: "2026-11-27", reviewerId: "tl", findingIdx: [4, 6] },
  { id: 17, vendor: "Glasswing Analytics", tier: "Standard", status: "Escalated", stage: "Remediation", daysOpen: 29, openedISO: "2026-11-02", reviewerId: "pn", findingIdx: [2, 7] },
  { id: 18, vendor: "Ironclad Insurance Data", tier: "Critical", status: "In Review", stage: "Assessment", daysOpen: 7, openedISO: "2026-11-24", reviewerId: "so", findingIdx: [1, 2] },
  { id: 19, vendor: "Wrenfield Scheduling", tier: "Medium", status: "In Review", stage: "Assessment", daysOpen: 10, openedISO: "2026-11-21", reviewerId: "jv", findingIdx: [3, 5] },
  { id: 20, vendor: "Castlebridge Payments", tier: "High", status: "In Review", stage: "Sign-off", daysOpen: 9, openedISO: "2026-11-22", reviewerId: "mo", findingIdx: [0, 6] },
];

export interface CompletedReview {
  id: number;
  vendor: string;
  tier: Tier;
  quarterDays: number;
  quarterOutcome: Outcome;
  ttmDays: number;
  ttmOutcome: Outcome;
  reviewerId: string;
}

function outcomeFor(days: number, target: number): Outcome {
  if (days <= target) return "Cleared";
  if (days <= target * 1.3) return "Conditional";
  return "Remediation Required";
}

// Each tier's `quarterDays` values are a fixed, hand-sorted-then-named sample used to render the
// box plot's five-number summary. `ttmDays` is a second literal cohort (same vendors, trailing
// 12-month figures) used by the period toggle — never generated at runtime.
const RAW_COMPLETED: Omit<CompletedReview, "quarterOutcome" | "ttmOutcome">[] = [
  // Critical — SLA target 5d
  { id: 1, vendor: "Palisade Security Inc", tier: "Critical", quarterDays: 4, ttmDays: 6, reviewerId: "mo" },
  { id: 2, vendor: "Stonegate Identity", tier: "Critical", quarterDays: 5, ttmDays: 7, reviewerId: "tl" },
  { id: 3, vendor: "Ironclad Insurance Data", tier: "Critical", quarterDays: 5, ttmDays: 7, reviewerId: "pn" },
  { id: 4, vendor: "Nimbus Cloud Services", tier: "Critical", quarterDays: 6, ttmDays: 8, reviewerId: "so" },
  { id: 5, vendor: "Latitude Payments", tier: "Critical", quarterDays: 6, ttmDays: 8, reviewerId: "jv" },
  { id: 6, vendor: "Vulcan Key Management", tier: "Critical", quarterDays: 7, ttmDays: 9, reviewerId: "mo" },
  { id: 7, vendor: "Solace Biometrics", tier: "Critical", quarterDays: 8, ttmDays: 10, reviewerId: "tl" },
  { id: 8, vendor: "Anterior Health Records", tier: "Critical", quarterDays: 11, ttmDays: 13, reviewerId: "pn" },
  { id: 9, vendor: "Westcliff Custody Services", tier: "Critical", quarterDays: 13, ttmDays: 15, reviewerId: "so" },
  // High — SLA target 10d
  { id: 10, vendor: "Vantage Analytics", tier: "High", quarterDays: 7, ttmDays: 8, reviewerId: "jv" },
  { id: 11, vendor: "Fenwick Legal Tech", tier: "High", quarterDays: 8, ttmDays: 9, reviewerId: "mo" },
  { id: 12, vendor: "Birchwood Payroll", tier: "High", quarterDays: 9, ttmDays: 10, reviewerId: "tl" },
  { id: 13, vendor: "Castlebridge Payments", tier: "High", quarterDays: 9, ttmDays: 10, reviewerId: "pn" },
  { id: 14, vendor: "Tidewater Benefits", tier: "High", quarterDays: 10, ttmDays: 11, reviewerId: "so" },
  { id: 15, vendor: "Driftbridge Telecom", tier: "High", quarterDays: 11, ttmDays: 12, reviewerId: "jv" },
  { id: 16, vendor: "Lanternfish Messaging", tier: "High", quarterDays: 12, ttmDays: 13, reviewerId: "mo" },
  { id: 17, vendor: "Oakmere Benefits Admin", tier: "High", quarterDays: 14, ttmDays: 15, reviewerId: "tl" },
  { id: 18, vendor: "Redshank Travel Systems", tier: "High", quarterDays: 17, ttmDays: 18, reviewerId: "pn" },
  // Medium — SLA target 20d
  { id: 19, vendor: "Driftwood Data Labs", tier: "Medium", quarterDays: 12, ttmDays: 13, reviewerId: "so" },
  { id: 20, vendor: "Ember HR Systems", tier: "Medium", quarterDays: 14, ttmDays: 15, reviewerId: "jv" },
  { id: 21, vendor: "Quill Document Systems", tier: "Medium", quarterDays: 15, ttmDays: 16, reviewerId: "mo" },
  { id: 22, vendor: "Anchorpoint CRM", tier: "Medium", quarterDays: 17, ttmDays: 18, reviewerId: "tl" },
  { id: 23, vendor: "Wrenfield Scheduling", tier: "Medium", quarterDays: 18, ttmDays: 19, reviewerId: "pn" },
  { id: 24, vendor: "Thistledown Surveys", tier: "Medium", quarterDays: 20, ttmDays: 21, reviewerId: "so" },
  { id: 25, vendor: "Milltown Facilities", tier: "Medium", quarterDays: 23, ttmDays: 24, reviewerId: "jv" },
  { id: 26, vendor: "Carrow Fleet Telemetry", tier: "Medium", quarterDays: 26, ttmDays: 27, reviewerId: "mo" },
  { id: 27, vendor: "Pinehollow Procurement", tier: "Medium", quarterDays: 30, ttmDays: 31, reviewerId: "tl" },
  // Standard — SLA target 30d
  { id: 28, vendor: "Harbor Freight Exchange", tier: "Standard", quarterDays: 18, ttmDays: 19, reviewerId: "pn" },
  { id: 29, vendor: "Overlook Marketing Suite", tier: "Standard", quarterDays: 21, ttmDays: 22, reviewerId: "so" },
  { id: 30, vendor: "Meridian Fleet Ops", tier: "Standard", quarterDays: 24, ttmDays: 25, reviewerId: "jv" },
  { id: 31, vendor: "Glasswing Analytics", tier: "Standard", quarterDays: 26, ttmDays: 27, reviewerId: "mo" },
  { id: 32, vendor: "Brightfield Catering", tier: "Standard", quarterDays: 28, ttmDays: 29, reviewerId: "tl" },
  { id: 33, vendor: "Solway Print Services", tier: "Standard", quarterDays: 30, ttmDays: 31, reviewerId: "pn" },
  { id: 34, vendor: "Kestrel Office Supply", tier: "Standard", quarterDays: 34, ttmDays: 35, reviewerId: "so" },
  { id: 35, vendor: "Fallowmere Events Co", tier: "Standard", quarterDays: 38, ttmDays: 39, reviewerId: "jv" },
  { id: 36, vendor: "Northbank Archive Storage", tier: "Standard", quarterDays: 43, ttmDays: 44, reviewerId: "mo" },
];

export const COMPLETED_REVIEWS: CompletedReview[] = RAW_COMPLETED.map((r) => ({
  ...r,
  quarterOutcome: outcomeFor(r.quarterDays, SLA_TARGET_DAYS[r.tier]),
  ttmOutcome: outcomeFor(r.ttmDays, SLA_TARGET_DAYS[r.tier]),
}));

export function daysField(period: Period): "quarterDays" | "ttmDays" {
  return period === "quarter" ? "quarterDays" : "ttmDays";
}
export function outcomeField(period: Period): "quarterOutcome" | "ttmOutcome" {
  return period === "quarter" ? "quarterOutcome" : "ttmOutcome";
}

export interface FiveNumber {
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
}

// Nearest-rank quantile on an ascending-sorted array (1-based ceil(p * n)).
function quantileSorted(sorted: number[], p: number): number {
  const n = sorted.length;
  const idx = Math.max(1, Math.min(n, Math.ceil(p * n)));
  return sorted[idx - 1];
}

export function fiveNumberSummary(values: number[]): FiveNumber {
  const sorted = [...values].sort((a, b) => a - b);
  return {
    min: sorted[0],
    q1: quantileSorted(sorted, 0.25),
    median: quantileSorted(sorted, 0.5),
    q3: quantileSorted(sorted, 0.75),
    max: sorted[sorted.length - 1],
  };
}

export interface Outlier {
  vendor: string;
  value: number;
}

// Tukey's 1.5×IQR rule, used only to flag strictly-additive outlier callouts on hover/focus —
// the five-number summary itself is always rendered as permanent text regardless of this.
export function findOutliers(records: { vendor: string; value: number }[]): Outlier[] {
  const values = records.map((r) => r.value).sort((a, b) => a - b);
  const q1 = quantileSorted(values, 0.25);
  const q3 = quantileSorted(values, 0.75);
  const iqr = q3 - q1;
  const low = q1 - 1.5 * iqr;
  const high = q3 + 1.5 * iqr;
  return records
    .filter((r) => r.value < low || r.value > high)
    .map((r) => ({ vendor: r.vendor, value: r.value }));
}

export interface TierStats {
  tier: Tier;
  target: number;
  stats: FiveNumber;
  n: number;
  outliers: Outlier[];
  remediationRequired: number;
  medianPctOfTarget: number;
}

export function computeTierStats(period: Period): TierStats[] {
  const field = daysField(period);
  const outcomeKey = outcomeField(period);
  return TIER_ORDER.map((tier) => {
    const records = COMPLETED_REVIEWS.filter((r) => r.tier === tier);
    const values = records.map((r) => r[field]);
    const stats = fiveNumberSummary(values);
    const outliers = findOutliers(records.map((r) => ({ vendor: r.vendor, value: r[field] })));
    const remediationRequired = records.filter((r) => r[outcomeKey] === "Remediation Required").length;
    const target = SLA_TARGET_DAYS[tier];
    return {
      tier,
      target,
      stats,
      n: records.length,
      outliers,
      remediationRequired,
      medianPctOfTarget: Math.round((stats.median / target) * 100),
    };
  });
}

// ---- Aggregates for the active-review queue. Every one of these is derived from
// ACTIVE_REVIEWS at call time — never a hardcoded figure — so queue badges, KPI tiles and the
// inspector drawer can never disagree with one another.
export function activeCountByTier(): Record<Tier, number> {
  const out: Record<Tier, number> = { Critical: 0, High: 0, Medium: 0, Standard: 0 };
  for (const r of ACTIVE_REVIEWS) out[r.tier] += 1;
  return out;
}

export function activeCountByStatus(): Record<ActiveStatus, number> {
  const out: Record<ActiveStatus, number> = { Pending: 0, "In Review": 0, Escalated: 0 };
  for (const r of ACTIVE_REVIEWS) out[r.status] += 1;
  return out;
}

export function isBreached(r: ActiveReview): boolean {
  return r.daysOpen > SLA_TARGET_DAYS[r.tier];
}

export function breachCount(): number {
  return ACTIVE_REVIEWS.filter(isBreached).length;
}

export function avgDaysOpen(): number {
  const total = ACTIVE_REVIEWS.reduce((sum, r) => sum + r.daysOpen, 0);
  return total / ACTIVE_REVIEWS.length;
}

export function findingsFor(review: ActiveReview) {
  return review.findingIdx.map((i) => FINDING_TEMPLATES[i]);
}

export const STAGE_ORDER: Stage[] = ["Intake", "Assessment", "Remediation", "Sign-off"];

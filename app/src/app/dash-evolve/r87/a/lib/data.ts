// Keyline — repick's internal seller-verification review queue. Trust & safety
// reviewers work a queue of new-seller applications (identity, banking and
// catalog-sample checks) before a seller is allowed to list on repick.
//
// Everything below is a static, hand-written fixture. No Math.random, no
// Date.now — "time ago" labels are plain strings and every numeric "hours
// ago" value on a log entry is a fixed literal, not derived from the real
// clock, so the page renders identically on every load.

export type RiskTier = "low" | "medium" | "high" | "critical";
export type AppStatus = "pending" | "needs_info" | "flagged" | "approved" | "rejected";
export type ReviewStage = "identity" | "banking" | "catalog_sample" | "final_review";
export type StepState = "verified" | "pending" | "failed";
export type LogType = "system" | "reviewer" | "seller";

export interface LogEntry {
  id: string;
  hoursAgo: number;
  actor: string;
  type: LogType;
  action: string;
}

export interface Application {
  id: string;
  sellerName: string;
  initials: string;
  category: string;
  submittedLabel: string;
  riskScore: number;
  status: AppStatus;
  stage: ReviewStage;
  /** null once the application is resolved (approved/rejected). */
  slaHoursRemaining: number | null;
  /** Hours from submission to final decision — only set once resolved. */
  decisionHours: number | null;
  identity: StepState;
  banking: StepState;
  catalogReviewed: number;
  catalogTotal: number;
  flags: string[];
  reviewer: string;
  log: LogEntry[];
}

export function riskTier(score: number): RiskTier {
  if (score >= 80) return "critical";
  if (score >= 60) return "high";
  if (score >= 35) return "medium";
  return "low";
}

export function formatAgo(hoursAgo: number): string {
  if (hoursAgo <= 0) return "Just now";
  if (hoursAgo < 24) return `${hoursAgo}h ago`;
  const days = Math.round(hoursAgo / 24);
  return `${days}d ago`;
}

export const RISK_TIER_ORDER: RiskTier[] = ["low", "medium", "high", "critical"];
export const STAGE_ORDER: ReviewStage[] = ["identity", "banking", "catalog_sample", "final_review"];
export const STATUS_ORDER: AppStatus[] = ["pending", "needs_info", "flagged", "approved", "rejected"];

export const STAGE_LABEL: Record<ReviewStage, string> = {
  identity: "Identity",
  banking: "Banking",
  catalog_sample: "Catalog sample",
  final_review: "Final review",
};

export const STATUS_LABEL: Record<AppStatus, string> = {
  pending: "Pending",
  needs_info: "Needs info",
  flagged: "Flagged",
  approved: "Approved",
  rejected: "Rejected",
};

export const TIER_LABEL: Record<RiskTier, string> = {
  low: "Low risk",
  medium: "Medium risk",
  high: "High risk",
  critical: "Critical risk",
};

export const WORKSPACES = ["Trust & Safety — NA", "Trust & Safety — EU"];

export const AGENT = {
  name: "Dana Whitcombe",
  initials: "DW",
  title: "Senior Trust Reviewer",
  email: "dana.whitcombe@repick.example",
};

export interface DeskNotification {
  id: string;
  title: string;
  detail: string;
  timeLabel: string;
  read: boolean;
}

export const INITIAL_NOTIFICATIONS: DeskNotification[] = [
  { id: "n1", title: "SLA breach — APP-1042", detail: "Marta Coelho's application is 4h past the identity-review SLA.", timeLabel: "4h ago", read: false },
  { id: "n2", title: "New flag — APP-1019", detail: "Catalog sample matched a seller suspended last quarter.", timeLabel: "1d ago", read: false },
  { id: "n3", title: "Reviewer reassigned", detail: "2 pending applications moved from Omar T. to you.", timeLabel: "2d ago", read: true },
];

export const APPLICATIONS: Application[] = [
  {
    id: "APP-1042",
    sellerName: "Marta Coelho",
    initials: "MC",
    category: "Vintage apparel",
    submittedLabel: "4 days ago",
    riskScore: 88,
    status: "flagged",
    stage: "identity",
    slaHoursRemaining: -4,
    decisionHours: null,
    identity: "failed",
    banking: "pending",
    catalogReviewed: 0,
    catalogTotal: 6,
    flags: ["Selfie does not match ID photo", "Device fingerprint shared with 2 other pending applications"],
    reviewer: "Priya N.",
    log: [
      { id: "l1", hoursAgo: 96, actor: "System", type: "system", action: "Application submitted via seller onboarding form" },
      { id: "l2", hoursAgo: 94, actor: "System", type: "system", action: "Automated ID document OCR scan completed" },
      { id: "l3", hoursAgo: 70, actor: "Priya N.", type: "reviewer", action: "Flagged selfie/ID photo mismatch during identity review" },
      { id: "l4", hoursAgo: 48, actor: "System", type: "system", action: "Device fingerprint matched to 2 other pending applications" },
      { id: "l5", hoursAgo: 20, actor: "Priya N.", type: "reviewer", action: "Escalated to fraud review — awaiting tier-2 decision" },
      { id: "l6", hoursAgo: 4, actor: "Seller", type: "seller", action: "Submitted a second ID photo in response to reviewer request" },
    ],
  },
  {
    id: "APP-1041",
    sellerName: "Desmond Ruiz",
    initials: "DR",
    category: "Electronics",
    submittedLabel: "2 days ago",
    riskScore: 74,
    status: "needs_info",
    stage: "banking",
    slaHoursRemaining: 5,
    decisionHours: null,
    identity: "verified",
    banking: "pending",
    catalogReviewed: 2,
    catalogTotal: 5,
    flags: ["Bank account name differs from registered business name"],
    reviewer: "Omar T.",
    log: [
      { id: "l1", hoursAgo: 48, actor: "System", type: "system", action: "Application submitted via seller onboarding form" },
      { id: "l2", hoursAgo: 46, actor: "System", type: "system", action: "Identity document verified automatically" },
      { id: "l3", hoursAgo: 30, actor: "Omar T.", type: "reviewer", action: "Opened banking review" },
      { id: "l4", hoursAgo: 9, actor: "Omar T.", type: "reviewer", action: "Flagged: bank account name differs from registered business name" },
      { id: "l5", hoursAgo: 5, actor: "Seller", type: "seller", action: "Uploaded a business registration certificate for review" },
    ],
  },
  {
    id: "APP-1039",
    sellerName: "Priyanka Rao",
    initials: "PR",
    category: "Home goods",
    submittedLabel: "4 days ago",
    riskScore: 61,
    status: "pending",
    stage: "catalog_sample",
    slaHoursRemaining: 18,
    decisionHours: null,
    identity: "verified",
    banking: "verified",
    catalogReviewed: 3,
    catalogTotal: 7,
    flags: ["2 sample listings use stock photos instead of original photos"],
    reviewer: "Omar T.",
    log: [
      { id: "l1", hoursAgo: 96, actor: "System", type: "system", action: "Application submitted via seller onboarding form" },
      { id: "l2", hoursAgo: 90, actor: "System", type: "system", action: "Identity and banking checks passed automatically" },
      { id: "l3", hoursAgo: 60, actor: "Omar T.", type: "reviewer", action: "Began catalog sample review — 3 of 7 listings checked" },
      { id: "l4", hoursAgo: 20, actor: "Omar T.", type: "reviewer", action: "Flagged 2 sample listings using stock photography" },
    ],
  },
  {
    id: "APP-1037",
    sellerName: "Jonah Whitfield",
    initials: "JW",
    category: "Sneakers",
    submittedLabel: "2 days ago",
    riskScore: 52,
    status: "pending",
    stage: "identity",
    slaHoursRemaining: 26,
    decisionHours: null,
    identity: "pending",
    banking: "pending",
    catalogReviewed: 0,
    catalogTotal: 4,
    flags: [],
    reviewer: "Jess L.",
    log: [
      { id: "l1", hoursAgo: 50, actor: "System", type: "system", action: "Application submitted via seller onboarding form" },
      { id: "l2", hoursAgo: 48, actor: "System", type: "system", action: "Identity scan queued — high submission volume" },
      { id: "l3", hoursAgo: 3, actor: "System", type: "system", action: "Identity scan re-queued after timeout" },
    ],
  },
  {
    id: "APP-1035",
    sellerName: "Ingrid Solberg",
    initials: "IS",
    category: "Designer bags",
    submittedLabel: "6 days ago",
    riskScore: 45,
    status: "needs_info",
    stage: "final_review",
    slaHoursRemaining: 9,
    decisionHours: null,
    identity: "verified",
    banking: "verified",
    catalogReviewed: 5,
    catalogTotal: 5,
    flags: ["Authentication certificate missing for 1 of 5 sample items"],
    reviewer: "Davis K.",
    log: [
      { id: "l1", hoursAgo: 150, actor: "System", type: "system", action: "Application submitted via seller onboarding form" },
      { id: "l2", hoursAgo: 148, actor: "System", type: "system", action: "Identity and banking checks passed automatically" },
      { id: "l3", hoursAgo: 96, actor: "Davis K.", type: "reviewer", action: "Completed catalog sample review — 5 of 5 listings checked" },
      { id: "l4", hoursAgo: 30, actor: "Davis K.", type: "reviewer", action: "Flagged: authentication certificate missing for 1 sample item" },
      { id: "l5", hoursAgo: 9, actor: "Seller", type: "seller", action: "Asked which sample item needs a replacement certificate" },
    ],
  },
  {
    id: "APP-1033",
    sellerName: "Caleb Osei",
    initials: "CO",
    category: "Electronics",
    submittedLabel: "5 days ago",
    riskScore: 38,
    status: "pending",
    stage: "banking",
    slaHoursRemaining: 31,
    decisionHours: null,
    identity: "verified",
    banking: "pending",
    catalogReviewed: 4,
    catalogTotal: 4,
    flags: [],
    reviewer: "Priya N.",
    log: [
      { id: "l1", hoursAgo: 126, actor: "System", type: "system", action: "Application submitted via seller onboarding form" },
      { id: "l2", hoursAgo: 124, actor: "System", type: "system", action: "Identity check passed automatically" },
      { id: "l3", hoursAgo: 60, actor: "Priya N.", type: "reviewer", action: "Opened banking review — awaiting payout account confirmation" },
    ],
  },
  {
    id: "APP-1030",
    sellerName: "Renee Laurent",
    initials: "RL",
    category: "Vintage apparel",
    submittedLabel: "9 days ago",
    riskScore: 29,
    status: "approved",
    stage: "final_review",
    slaHoursRemaining: null,
    decisionHours: 9,
    identity: "verified",
    banking: "verified",
    catalogReviewed: 6,
    catalogTotal: 6,
    flags: [],
    reviewer: "Omar T.",
    log: [
      { id: "l1", hoursAgo: 216, actor: "System", type: "system", action: "Application submitted via seller onboarding form" },
      { id: "l2", hoursAgo: 210, actor: "System", type: "system", action: "Identity and banking checks passed automatically" },
      { id: "l3", hoursAgo: 208, actor: "Omar T.", type: "reviewer", action: "Completed catalog sample review — 6 of 6 listings checked" },
      { id: "l4", hoursAgo: 207, actor: "Omar T.", type: "reviewer", action: "Approved — seller cleared to list on repick" },
    ],
  },
  {
    id: "APP-1028",
    sellerName: "Tobias Kwan",
    initials: "TK",
    category: "Watches",
    submittedLabel: "11 days ago",
    riskScore: 22,
    status: "approved",
    stage: "final_review",
    slaHoursRemaining: null,
    decisionHours: 12,
    identity: "verified",
    banking: "verified",
    catalogReviewed: 5,
    catalogTotal: 5,
    flags: [],
    reviewer: "Jess L.",
    log: [
      { id: "l1", hoursAgo: 264, actor: "System", type: "system", action: "Application submitted via seller onboarding form" },
      { id: "l2", hoursAgo: 258, actor: "System", type: "system", action: "Identity, banking and catalog checks passed automatically" },
      { id: "l3", hoursAgo: 252, actor: "Jess L.", type: "reviewer", action: "Approved — seller cleared to list on repick" },
    ],
  },
  {
    id: "APP-1025",
    sellerName: "Faye Okonjo",
    initials: "FO",
    category: "Home goods",
    submittedLabel: "12 days ago",
    riskScore: 18,
    status: "approved",
    stage: "final_review",
    slaHoursRemaining: null,
    decisionHours: 7,
    identity: "verified",
    banking: "verified",
    catalogReviewed: 6,
    catalogTotal: 6,
    flags: [],
    reviewer: "Davis K.",
    log: [
      { id: "l1", hoursAgo: 288, actor: "System", type: "system", action: "Application submitted via seller onboarding form" },
      { id: "l2", hoursAgo: 283, actor: "System", type: "system", action: "Identity and banking checks passed automatically" },
      { id: "l3", hoursAgo: 281, actor: "Davis K.", type: "reviewer", action: "Approved — seller cleared to list on repick" },
    ],
  },
  {
    id: "APP-1021",
    sellerName: "Salvador Nieves",
    initials: "SN",
    category: "Sneakers",
    submittedLabel: "14 days ago",
    riskScore: 81,
    status: "rejected",
    stage: "identity",
    slaHoursRemaining: null,
    decisionHours: 19,
    identity: "failed",
    banking: "pending",
    catalogReviewed: 0,
    catalogTotal: 5,
    flags: ["Submitted ID flagged as a counterfeit template by automated scan", "Seller did not respond to 2 follow-up requests"],
    reviewer: "Priya N.",
    log: [
      { id: "l1", hoursAgo: 336, actor: "System", type: "system", action: "Application submitted via seller onboarding form" },
      { id: "l2", hoursAgo: 330, actor: "System", type: "system", action: "Automated ID scan flagged a possible counterfeit template" },
      { id: "l3", hoursAgo: 322, actor: "Priya N.", type: "reviewer", action: "Sent a follow-up request for a clearer ID photo" },
      { id: "l4", hoursAgo: 317, actor: "Priya N.", type: "reviewer", action: "Rejected — seller did not respond to 2 follow-up requests" },
    ],
  },
  {
    id: "APP-1019",
    sellerName: "Helene Bardot",
    initials: "HB",
    category: "Designer bags",
    submittedLabel: "7 days ago",
    riskScore: 67,
    status: "flagged",
    stage: "catalog_sample",
    slaHoursRemaining: -2,
    decisionHours: null,
    identity: "verified",
    banking: "verified",
    catalogReviewed: 2,
    catalogTotal: 5,
    flags: ["3 sample listings match a seller suspended last quarter for counterfeit bags"],
    reviewer: "Omar T.",
    log: [
      { id: "l1", hoursAgo: 168, actor: "System", type: "system", action: "Application submitted via seller onboarding form" },
      { id: "l2", hoursAgo: 160, actor: "System", type: "system", action: "Identity and banking checks passed automatically" },
      { id: "l3", hoursAgo: 140, actor: "Omar T.", type: "reviewer", action: "Began catalog sample review" },
      { id: "l4", hoursAgo: 50, actor: "Omar T.", type: "reviewer", action: "Flagged: 3 sample listings match a seller suspended last quarter for counterfeit bags" },
      { id: "l5", hoursAgo: 2, actor: "System", type: "system", action: "SLA countdown breached — tier-2 review required" },
    ],
  },
  {
    id: "APP-1016",
    sellerName: "Quentin Ashford",
    initials: "QA",
    category: "Watches",
    submittedLabel: "16 days ago",
    riskScore: 12,
    status: "approved",
    stage: "final_review",
    slaHoursRemaining: null,
    decisionHours: 15,
    identity: "verified",
    banking: "verified",
    catalogReviewed: 4,
    catalogTotal: 4,
    flags: [],
    reviewer: "Jess L.",
    log: [
      { id: "l1", hoursAgo: 384, actor: "System", type: "system", action: "Application submitted via seller onboarding form" },
      { id: "l2", hoursAgo: 378, actor: "System", type: "system", action: "Identity and banking checks passed automatically" },
      { id: "l3", hoursAgo: 369, actor: "Jess L.", type: "reviewer", action: "Approved — seller cleared to list on repick" },
    ],
  },
];

export interface QueueKpis {
  total: number;
  awaitingDecision: number;
  approvalRatePct: number;
  slaBreaches: number;
  avgDecisionHours: number;
}

/** Pure rollup over the full queue. Deliberately takes the whole array and
 * nothing else — there is no `selectedId` parameter, so this can never be
 * recomputed "because the selected application changed." It only changes
 * when the underlying `applications` array itself changes (e.g. an
 * Approve/Reject action), never from browsing the list. */
export function computeKpis(applications: Application[]): QueueKpis {
  const total = applications.length;
  const awaitingDecision = applications.filter((a) => a.status === "pending" || a.status === "needs_info" || a.status === "flagged").length;
  const approved = applications.filter((a) => a.status === "approved").length;
  const rejected = applications.filter((a) => a.status === "rejected").length;
  const decided = approved + rejected;
  const approvalRatePct = decided === 0 ? 0 : Math.round((approved / decided) * 100);
  const slaBreaches = applications.filter((a) => a.slaHoursRemaining !== null && a.slaHoursRemaining < 0).length;
  const decisionHoursSum = applications.reduce((sum, a) => sum + (a.decisionHours ?? 0), 0);
  const avgDecisionHours = decided === 0 ? 0 : Math.round((decisionHoursSum / decided) * 10) / 10;
  return { total, awaitingDecision, approvalRatePct, slaBreaches, avgDecisionHours };
}

export function countByTier(applications: Application[]): Record<RiskTier, number> {
  const out: Record<RiskTier, number> = { low: 0, medium: 0, high: 0, critical: 0 };
  for (const a of applications) out[riskTier(a.riskScore)] += 1;
  return out;
}

export function countByStage(applications: Application[]): Record<ReviewStage, number> {
  const out: Record<ReviewStage, number> = { identity: 0, banking: 0, catalog_sample: 0, final_review: 0 };
  for (const a of applications) out[a.stage] += 1;
  return out;
}

export type DecisionAction = "approve" | "reject" | "request_info";

/** Pure reducer for a decision action. Deterministic: "decision time" for a
 * resolving action is derived from the application's own existing log (the
 * hours-ago of its oldest, i.e. largest, entry — the original submission),
 * never from the real clock. */
export function applyDecision(application: Application, action: DecisionAction): Application {
  const submittedHoursAgo = Math.max(...application.log.map((l) => l.hoursAgo), 0);
  const nextLogId = `${application.id}-log-${application.log.length + 1}`;

  if (action === "approve") {
    return {
      ...application,
      status: "approved",
      slaHoursRemaining: null,
      decisionHours: submittedHoursAgo,
      log: [...application.log, { id: nextLogId, hoursAgo: 0, actor: AGENT.name, type: "reviewer", action: "Approved — seller cleared to list on repick" }],
    };
  }
  if (action === "reject") {
    return {
      ...application,
      status: "rejected",
      slaHoursRemaining: null,
      decisionHours: submittedHoursAgo,
      log: [...application.log, { id: nextLogId, hoursAgo: 0, actor: AGENT.name, type: "reviewer", action: "Rejected application" }],
    };
  }
  return {
    ...application,
    status: "needs_info",
    log: [...application.log, { id: nextLogId, hoursAgo: 0, actor: AGENT.name, type: "reviewer", action: "Requested additional information from seller" }],
  };
}

let manualSeq = 0;

/** Creates a new queue entry from the "New application" topbar form. Uses an
 * incrementing module-level counter (not Date.now/Math.random) purely to
 * keep manually-logged IDs unique within a session. */
export function createApplication(input: { sellerName: string; category: string; riskScore: number }): Application {
  manualSeq += 1;
  const initials = input.sellerName
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return {
    id: `APP-M${manualSeq}`,
    sellerName: input.sellerName,
    initials: initials || "??",
    category: input.category,
    submittedLabel: "Just now",
    riskScore: input.riskScore,
    status: "pending",
    stage: "identity",
    slaHoursRemaining: 48,
    decisionHours: null,
    identity: "pending",
    banking: "pending",
    catalogReviewed: 0,
    catalogTotal: 5,
    flags: [],
    reviewer: AGENT.name,
    log: [{ id: "log-1", hoursAgo: 0, actor: "System", type: "system", action: "Application submitted manually by reviewer" }],
  };
}

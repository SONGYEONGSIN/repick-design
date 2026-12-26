// Deterministic dummy data for the Slipway change-control console.
// No Math.random, no Date.now, no `new Date()` — every value is a literal
// or produced by a pure, static-input function, so the page renders
// identically on every load (server and client agree byte-for-byte).

export type StageId = "proposed" | "review" | "scheduled" | "applying" | "verified" | "reverted";
export type Env = "production" | "staging";
export type EnvFilter = "all" | Env;

export interface Stage {
  id: StageId;
  label: string;
  description: string;
}

export const STAGES: Stage[] = [
  { id: "proposed", label: "Proposed", description: "Drafted, not yet under review." },
  { id: "review", label: "Peer Review", description: "A second engineer is reviewing the plan." },
  { id: "scheduled", label: "Scheduled", description: "Approved, with a maintenance window booked." },
  { id: "applying", label: "Applying", description: "Executing against the target environment now." },
  { id: "verified", label: "Verified", description: "Applied and passed post-change checks." },
  { id: "reverted", label: "Reverted", description: "Rolled back after being applied." },
];

export interface Approver {
  name: string;
  initials: string;
  approved: boolean;
}

export interface ChangeCard {
  id: string;
  title: string;
  service: string;
  env: Env;
  changeType: string;
  stage: StageId;
  riskScore: number;
  diffAdded: number;
  diffRemoved: number;
  commitCount: number;
  approvalsRequired: number;
  approvalsGranted: number;
  authorIdx: number;
  windowLabel: string;
  updatedLabel: string;
  updatedMinutesAgo: number;
  blocked: boolean;
  percentApplied?: number;
  timeToVerifyMinutes?: number;
  revertReason?: string;
}

export interface Author {
  name: string;
  initials: string;
}

export const AUTHORS: Author[] = [
  { name: "Priya Natarajan", initials: "PN" },
  { name: "Owen Kaelin", initials: "OK" },
  { name: "Mireille Dubois", initials: "MD" },
  { name: "Tariq Osei", initials: "TO" },
  { name: "Sana Vukovic", initials: "SV" },
  { name: "Devon Marsh", initials: "DM" },
  { name: "Lena Ferreira", initials: "LF" },
  { name: "Callum Reyes", initials: "CR" },
  { name: "Noor Aziz", initials: "NA" },
  { name: "Felix Granger", initials: "FG" },
];

export type RiskTier = "low" | "medium" | "high";

export function riskTier(score: number): RiskTier {
  if (score >= 67) return "high";
  if (score >= 34) return "medium";
  return "low";
}

// Kept short deliberately: the board's six narrow lanes at xl (1280px) leave
// each card only ~100-120px of inner width, and the risk badge already
// carries a risk icon + position, so "Low risk (22)" is shortened to
// "Low (22)" everywhere this label is used — still unambiguous in context.
export const RISK_TIER_LABEL: Record<RiskTier, string> = { low: "Low", medium: "Medium", high: "High" };

export const CHANGES: ChangeCard[] = [
  // ── Proposed ──
  {
    id: "CH-4801", title: "Raise RDS Proxy max connections to 400", service: "payments-api", env: "production",
    changeType: "Terraform apply", stage: "proposed", riskScore: 58, diffAdded: 142, diffRemoved: 38, commitCount: 6,
    approvalsRequired: 2, approvalsGranted: 0, authorIdx: 0, windowLabel: "Awaiting review window",
    updatedLabel: "6m ago", updatedMinutesAgo: 6, blocked: false,
  },
  {
    id: "CH-4802", title: "Reduce retry backoff ceiling to 30s", service: "notifications-svc", env: "staging",
    changeType: "Config rollout", stage: "proposed", riskScore: 22, diffAdded: 18, diffRemoved: 4, commitCount: 2,
    approvalsRequired: 1, approvalsGranted: 0, authorIdx: 1, windowLabel: "Drafted, no window booked",
    updatedLabel: "14m ago", updatedMinutesAgo: 14, blocked: false,
  },
  {
    id: "CH-4803", title: "Tighten velocity-check threshold for card-not-present", service: "fraud-rules", env: "production",
    changeType: "Config rollout", stage: "proposed", riskScore: 71, diffAdded: 64, diffRemoved: 12, commitCount: 4,
    approvalsRequired: 2, approvalsGranted: 0, authorIdx: 6, windowLabel: "Awaiting review window",
    updatedLabel: "22m ago", updatedMinutesAgo: 22, blocked: false,
  },
  {
    id: "CH-4804", title: "Lower scale-in cooldown on transcode workers", service: "media-pipeline", env: "staging",
    changeType: "Autoscaling policy update", stage: "proposed", riskScore: 35, diffAdded: 26, diffRemoved: 9, commitCount: 3,
    approvalsRequired: 1, approvalsGranted: 0, authorIdx: 5, windowLabel: "Drafted, no window booked",
    updatedLabel: "41m ago", updatedMinutesAgo: 41, blocked: false,
  },
  // ── Peer Review ──
  {
    id: "CH-4805", title: "Move checkout-web to dedicated autoscaling group", service: "checkout-web", env: "production",
    changeType: "Terraform apply", stage: "review", riskScore: 64, diffAdded: 203, diffRemoved: 55, commitCount: 9,
    approvalsRequired: 2, approvalsGranted: 1, authorIdx: 2, windowLabel: "In review — 1 of 2 approvals",
    updatedLabel: "9m ago", updatedMinutesAgo: 9, blocked: false,
  },
  {
    id: "CH-4806", title: "Grant auth-gateway write access to session-store KMS key", service: "auth-gateway", env: "production",
    changeType: "IAM policy update", stage: "review", riskScore: 82, diffAdded: 31, diffRemoved: 6, commitCount: 2,
    approvalsRequired: 2, approvalsGranted: 1, authorIdx: 3, windowLabel: "In review — stalled on second approver",
    updatedLabel: "2h ago", updatedMinutesAgo: 120, blocked: true,
  },
  {
    id: "CH-4807", title: "Open egress to new warehouse partner API", service: "inventory-sync", env: "staging",
    changeType: "Network ACL change", stage: "review", riskScore: 29, diffAdded: 12, diffRemoved: 2, commitCount: 1,
    approvalsRequired: 1, approvalsGranted: 0, authorIdx: 8, windowLabel: "In review — 0 of 1 approvals",
    updatedLabel: "33m ago", updatedMinutesAgo: 33, blocked: false,
  },
  {
    id: "CH-4808", title: "Add idempotency_key column to ledger_entries", service: "ledger-svc", env: "production",
    changeType: "Schema migration", stage: "review", riskScore: 55, diffAdded: 88, diffRemoved: 14, commitCount: 5,
    approvalsRequired: 2, approvalsGranted: 1, authorIdx: 7, windowLabel: "In review — 1 of 2 approvals",
    updatedLabel: "51m ago", updatedMinutesAgo: 51, blocked: false,
  },
  // ── Scheduled ──
  {
    id: "CH-4809", title: "Backfill invoice currency column", service: "billing-worker", env: "production",
    changeType: "Schema migration", stage: "scheduled", riskScore: 47, diffAdded: 64, diffRemoved: 20, commitCount: 4,
    approvalsRequired: 2, approvalsGranted: 2, authorIdx: 4, windowLabel: "Scheduled Tue 02:00–02:45 UTC",
    updatedLabel: "18m ago", updatedMinutesAgo: 18, blocked: false,
  },
  {
    id: "CH-4810", title: "Upgrade orders-db read replica instance class", service: "orders-db", env: "production",
    changeType: "Terraform apply", stage: "scheduled", riskScore: 73, diffAdded: 41, diffRemoved: 11, commitCount: 3,
    approvalsRequired: 2, approvalsGranted: 1, authorIdx: 0, windowLabel: "Scheduled Wed 01:00–01:30 UTC — window at risk",
    updatedLabel: "3h ago", updatedMinutesAgo: 180, blocked: true,
  },
  {
    id: "CH-4811", title: "Shorten session cache TTL to 20 minutes", service: "session-store", env: "staging",
    changeType: "Cache TTL change", stage: "scheduled", riskScore: 18, diffAdded: 6, diffRemoved: 2, commitCount: 1,
    approvalsRequired: 1, approvalsGranted: 1, authorIdx: 9, windowLabel: "Scheduled Mon 23:00–23:15 UTC",
    updatedLabel: "27m ago", updatedMinutesAgo: 27, blocked: false,
  },
  // ── Applying ──
  {
    id: "CH-4812", title: "Increase search-events topic to 24 partitions", service: "search-index", env: "production",
    changeType: "Kafka topic partition update", stage: "applying", riskScore: 61, diffAdded: 22, diffRemoved: 5, commitCount: 2,
    approvalsRequired: 2, approvalsGranted: 2, authorIdx: 1, windowLabel: "Applying now — started 00:02 UTC",
    updatedLabel: "4m ago", updatedMinutesAgo: 4, blocked: false, percentApplied: 64,
  },
  {
    id: "CH-4813", title: "Route webhook-relay traffic through regional LB", service: "webhook-relay", env: "production",
    changeType: "Load balancer rule update", stage: "applying", riskScore: 44, diffAdded: 15, diffRemoved: 3, commitCount: 2,
    approvalsRequired: 2, approvalsGranted: 2, authorIdx: 2, windowLabel: "Applying now — started 00:09 UTC",
    updatedLabel: "1m ago", updatedMinutesAgo: 1, blocked: false, percentApplied: 88,
  },
  {
    id: "CH-4814", title: "Enable kill-switch flag for checkout-v2 rollout", service: "feature-flags-svc", env: "staging",
    changeType: "Config rollout", stage: "applying", riskScore: 25, diffAdded: 9, diffRemoved: 1, commitCount: 1,
    approvalsRequired: 1, approvalsGranted: 1, authorIdx: 6, windowLabel: "Applying now — started 00:03 UTC",
    updatedLabel: "7m ago", updatedMinutesAgo: 7, blocked: false, percentApplied: 32,
  },
  // ── Verified ──
  {
    id: "CH-4790", title: "Right-size payments-api connection pool", service: "payments-api", env: "production",
    changeType: "Terraform apply", stage: "verified", riskScore: 52, diffAdded: 118, diffRemoved: 30, commitCount: 7,
    approvalsRequired: 2, approvalsGranted: 2, authorIdx: 3, windowLabel: "Applied Mon 14:12 UTC",
    updatedLabel: "5h ago", updatedMinutesAgo: 300, blocked: false, timeToVerifyMinutes: 28,
  },
  {
    id: "CH-4791", title: "Enable new onboarding banner experiment", service: "customer-portal", env: "production",
    changeType: "Config rollout", stage: "verified", riskScore: 20, diffAdded: 14, diffRemoved: 3, commitCount: 2,
    approvalsRequired: 2, approvalsGranted: 2, authorIdx: 8, windowLabel: "Applied Mon 11:40 UTC",
    updatedLabel: "8h ago", updatedMinutesAgo: 480, blocked: false, timeToVerifyMinutes: 33,
  },
  {
    id: "CH-4792", title: "Add tiered-discount column to pricing_rules", service: "pricing-engine", env: "production",
    changeType: "Schema migration", stage: "verified", riskScore: 66, diffAdded: 77, diffRemoved: 19, commitCount: 5,
    approvalsRequired: 2, approvalsGranted: 2, authorIdx: 7, windowLabel: "Applied Sun 22:05 UTC",
    updatedLabel: "1d ago", updatedMinutesAgo: 1440, blocked: false, timeToVerifyMinutes: 41,
  },
  {
    id: "CH-4793", title: "Rotate staging auth-gateway signing secret", service: "auth-gateway", env: "staging",
    changeType: "Secrets rotation", stage: "verified", riskScore: 38, diffAdded: 10, diffRemoved: 2, commitCount: 2,
    approvalsRequired: 1, approvalsGranted: 1, authorIdx: 5, windowLabel: "Applied Sun 19:50 UTC",
    updatedLabel: "1d ago", updatedMinutesAgo: 1500, blocked: false, timeToVerifyMinutes: 52,
  },
  {
    id: "CH-4794", title: "Restrict orders-db ACL to analytics subnet only", service: "orders-db", env: "production",
    changeType: "Network ACL change", stage: "verified", riskScore: 44, diffAdded: 19, diffRemoved: 4, commitCount: 2,
    approvalsRequired: 2, approvalsGranted: 2, authorIdx: 4, windowLabel: "Applied Sat 03:30 UTC",
    updatedLabel: "2d ago", updatedMinutesAgo: 2880, blocked: false, timeToVerifyMinutes: 36,
  },
  {
    id: "CH-4795", title: "Add GPU tier to transcode autoscaling group", service: "media-pipeline", env: "production",
    changeType: "Autoscaling policy update", stage: "verified", riskScore: 29, diffAdded: 33, diffRemoved: 8, commitCount: 3,
    approvalsRequired: 2, approvalsGranted: 2, authorIdx: 9, windowLabel: "Applied Fri 15:00 UTC",
    updatedLabel: "2d ago", updatedMinutesAgo: 3100, blocked: false, timeToVerifyMinutes: 58,
  },
  // ── Reverted ──
  {
    id: "CH-4780", title: "Switch checkout-web to new connection draining strategy", service: "checkout-web", env: "production",
    changeType: "Terraform apply", stage: "reverted", riskScore: 77, diffAdded: 52, diffRemoved: 14, commitCount: 4,
    approvalsRequired: 2, approvalsGranted: 2, authorIdx: 0, windowLabel: "Reverted Thu 09:20 UTC",
    updatedLabel: "3d ago", updatedMinutesAgo: 4320, blocked: false,
    revertReason: "Checkout latency p99 regressed 3x within 10 minutes of rollout.",
  },
  {
    id: "CH-4781", title: "Add composite index on ledger_entries(account_id, posted_at)", service: "ledger-svc", env: "production",
    changeType: "Schema migration", stage: "reverted", riskScore: 69, diffAdded: 45, diffRemoved: 9, commitCount: 3,
    approvalsRequired: 2, approvalsGranted: 2, authorIdx: 2, windowLabel: "Reverted Wed 06:05 UTC",
    updatedLabel: "4d ago", updatedMinutesAgo: 5760, blocked: false,
    revertReason: "Backfill job locked ledger_entries, blocking writes to the orders path.",
  },
];

/** Deterministic approver list for a card: pure function of its own static
 * fields, never Math.random — rotates through the author pool starting
 * just after the card's own author so an author never appears as their own
 * approver. */
export function approversFor(card: ChangeCard): Approver[] {
  const approvers: Approver[] = [];
  for (let i = 0; i < card.approvalsRequired; i++) {
    const idx = (card.authorIdx + 1 + i) % AUTHORS.length;
    const author = AUTHORS[idx];
    approvers.push({ name: author.name, initials: author.initials, approved: i < card.approvalsGranted });
  }
  return approvers;
}

/** Deterministic changed-file list, templated from the change's own static
 * fields — no lookup table to hand-maintain per card. */
export function filesFor(card: ChangeCard): string[] {
  const { service, changeType, id } = card;
  switch (changeType) {
    case "Terraform apply":
      return [`infra/${service}/main.tf`, `infra/${service}/variables.tf`];
    case "Schema migration":
      return [`db/migrations/${id.toLowerCase()}_${service}.sql`];
    case "Config rollout":
      return [`config/${service}.yaml`];
    case "IAM policy update":
      return [`iam/policies/${service}-role.json`];
    case "Network ACL change":
      return [`network/acl/${service}.tf`];
    case "Secrets rotation":
      return [`secrets/${service}/rotation.yaml`];
    case "Autoscaling policy update":
      return [`infra/${service}/autoscaling.tf`];
    case "Cache TTL change":
      return [`config/${service}-cache.yaml`];
    case "Load balancer rule update":
      return [`infra/lb/${service}.tf`];
    case "Kafka topic partition update":
      return [`infra/kafka/${service}-topics.tf`];
    default:
      return [`config/${service}.yaml`];
  }
}

/** Last-8-changes time-to-verify trend, in minutes, independent of the
 * currently-visible Verified-lane sample cards above (this is the longer
 * trailing history the sparkline reads). Static per environment scope. */
export const TIME_TO_VERIFY_TREND: Record<EnvFilter, number[]> = {
  all: [52, 47, 38, 44, 33, 41, 36, 39],
  staging: [58, 61, 52, 49, 55, 47, 50, 53],
  production: [48, 44, 36, 41, 30, 38, 33, 36],
};

export function inEnv(card: ChangeCard, env: EnvFilter): boolean {
  return env === "all" || card.env === env;
}

export const IN_FLIGHT_STAGES: StageId[] = ["proposed", "review", "scheduled", "applying"];

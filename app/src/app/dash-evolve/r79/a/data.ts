import type { IncidentStatus, Severity } from "./tokens";
// Re-exported so DetailPane/MusterClient/etc. can keep importing these from
// "./data" (where the rest of the Incident-shaped types live) without also
// reaching into "./tokens" directly.
export type { IncidentStatus, Severity };

export const BRAND = { name: "Muster", tagline: "Incident Command" };

// Fixed, deterministic Unsplash photo IDs — a small reused set, never randomised.
export const AVATARS = {
  jordan: "1472099645785-5658abf4ff4e",
  mina: "1544005313-94ddf0286df2",
  owen: "1438761681033-6461ffad8d80",
  rae: "1500648767791-00dcc994a43e",
} as const;

export const CURRENT_USER = {
  name: "Jordan Lee",
  initials: "JL",
  role: "Primary on-call",
  shiftLabel: "On shift until 18:00 UTC",
  avatarId: AVATARS.jordan,
};

export const RESPONDERS = {
  mina: { name: "Mina Cho", role: "Platform SRE", avatarId: AVATARS.mina },
  owen: { name: "Owen Patel", role: "Backend eng", avatarId: AVATARS.owen },
  rae: { name: "Rae Delgado", role: "Infra eng", avatarId: AVATARS.rae },
} as const;

export const WORKSPACES = [
  { id: "core", name: "Core Platform", plan: "47 services" },
  { id: "payments", name: "Payments", plan: "12 services" },
  { id: "mobile", name: "Mobile", plan: "9 services" },
];

export type NavItem = { id: string; label: string; iconKey: string; count?: number };
export const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: "Response",
    items: [
      { id: "incidents", label: "Incidents", iconKey: "siren" },
      { id: "oncall", label: "On-call schedule", iconKey: "phone" },
      { id: "services", label: "Services", iconKey: "server" },
    ],
  },
  {
    title: "Review",
    items: [
      { id: "postmortems", label: "Postmortems", iconKey: "file" },
      { id: "integrations", label: "Integrations", iconKey: "workflow" },
    ],
  },
];

export type Incident = {
  id: string;
  title: string;
  severity: Severity;
  status: IncidentStatus;
  service: string;
  startedLabel: string;
  elapsedLabel: string;
  resolvedLabel?: string;
  impactedUsers: number;
  assignee: keyof typeof RESPONDERS | null;
  sparkline: number[];
};

export const INCIDENTS: Incident[] = [
  {
    id: "INC-241",
    title: "Checkout API returning 502s for EU shoppers",
    severity: "critical",
    status: "triggered",
    service: "Checkout API",
    startedLabel: "Today, 09:42 UTC",
    elapsedLabel: "18m elapsed",
    impactedUsers: 4200,
    assignee: "mina",
    sparkline: [2, 3, 5, 9, 14, 20],
  },
  {
    id: "INC-240",
    title: "Elevated auth latency on mobile login",
    severity: "major",
    status: "acknowledged",
    service: "Auth Gateway",
    startedLabel: "Today, 08:55 UTC",
    elapsedLabel: "1h 5m elapsed",
    impactedUsers: 1800,
    assignee: "owen",
    sparkline: [4, 4, 6, 8, 7, 6],
  },
  {
    id: "INC-239",
    title: "Search indexing lag across catalog",
    severity: "minor",
    status: "investigating",
    service: "Search Index",
    startedLabel: "Today, 07:30 UTC",
    elapsedLabel: "2h 30m elapsed",
    impactedUsers: 320,
    assignee: "rae",
    sparkline: [1, 2, 2, 3, 2, 3],
  },
  {
    id: "INC-238",
    title: "Payout batch job stuck in retry loop",
    severity: "critical",
    status: "investigating",
    service: "Payouts Worker",
    startedLabel: "Dec 15, 22:10 UTC",
    elapsedLabel: "11h 50m elapsed",
    impactedUsers: 640,
    assignee: "mina",
    sparkline: [6, 7, 9, 8, 10, 9],
  },
  {
    id: "INC-237",
    title: "Webhook delivery delays to partner API",
    severity: "major",
    status: "acknowledged",
    service: "Webhooks",
    startedLabel: "Dec 15, 19:05 UTC",
    elapsedLabel: "14h 55m elapsed",
    impactedUsers: 95,
    assignee: "owen",
    sparkline: [3, 3, 4, 3, 2, 2],
  },
  {
    id: "INC-236",
    title: "Image CDN cache misses spiking",
    severity: "minor",
    status: "resolved",
    service: "Media CDN",
    startedLabel: "Dec 15, 14:20 UTC",
    elapsedLabel: "Resolved in 48m",
    resolvedLabel: "Dec 15, 15:08 UTC",
    impactedUsers: 210,
    assignee: "rae",
    sparkline: [5, 8, 6, 3, 1, 0],
  },
  {
    id: "INC-235",
    title: "Notification worker OOM crash loop",
    severity: "critical",
    status: "resolved",
    service: "Notifications",
    startedLabel: "Dec 14, 03:12 UTC",
    elapsedLabel: "Resolved in 1h 22m",
    resolvedLabel: "Dec 14, 04:34 UTC",
    impactedUsers: 3100,
    assignee: "mina",
    sparkline: [9, 12, 10, 6, 2, 0],
  },
  {
    id: "INC-234",
    title: "Dashboard analytics query timeout",
    severity: "minor",
    status: "resolved",
    service: "Analytics API",
    startedLabel: "Dec 13, 16:40 UTC",
    elapsedLabel: "Resolved in 33m",
    resolvedLabel: "Dec 13, 17:13 UTC",
    impactedUsers: 140,
    assignee: "owen",
    sparkline: [2, 3, 2, 1, 0, 0],
  },
  {
    id: "INC-233",
    title: "Rate limiter misconfiguration blocking partner traffic",
    severity: "major",
    status: "resolved",
    service: "API Gateway",
    startedLabel: "Dec 12, 11:02 UTC",
    elapsedLabel: "Resolved in 2h 5m",
    resolvedLabel: "Dec 12, 13:07 UTC",
    impactedUsers: 980,
    assignee: "rae",
    sparkline: [4, 6, 7, 5, 3, 0],
  },
];

export type Alert = {
  id: string;
  title: string;
  source: string;
  firedLabel: string;
  firedRank: number; // monotonic minute-of-incident rank, for sorting without Date objects
  status: "firing" | "resolved";
  owner: keyof typeof RESPONDERS | null;
};

export const ALERTS_BY_INCIDENT: Record<string, Alert[]> = {
  "INC-241": [
    { id: "ALRT-1", title: "5xx rate > 5% on checkout-api", source: "Datadog", firedLabel: "09:42", firedRank: 0, status: "firing", owner: "mina" },
    { id: "ALRT-2", title: "Checkout API p99 latency > 2s", source: "Datadog", firedLabel: "09:44", firedRank: 2, status: "firing", owner: "mina" },
    { id: "ALRT-3", title: "EU load balancer healthcheck failing", source: "Pingdom", firedLabel: "09:46", firedRank: 4, status: "firing", owner: null },
    { id: "ALRT-4", title: "Checkout API pod restarts spike", source: "Prometheus", firedLabel: "09:41", firedRank: -1, status: "resolved", owner: "owen" },
    { id: "ALRT-5", title: "Stripe webhook retry queue growing", source: "Datadog", firedLabel: "09:50", firedRank: 8, status: "firing", owner: null },
  ],
  "INC-240": [
    { id: "ALRT-6", title: "Auth p95 latency > 800ms", source: "Datadog", firedLabel: "08:55", firedRank: 0, status: "firing", owner: "owen" },
    { id: "ALRT-7", title: "Token refresh error rate elevated", source: "Prometheus", firedLabel: "08:58", firedRank: 3, status: "firing", owner: "owen" },
  ],
  "INC-239": [
    { id: "ALRT-8", title: "Search index queue depth > 10k", source: "Prometheus", firedLabel: "07:30", firedRank: 0, status: "firing", owner: "rae" },
  ],
  "INC-238": [
    { id: "ALRT-9", title: "Payout worker retry count exceeded threshold", source: "Datadog", firedLabel: "22:10", firedRank: 0, status: "firing", owner: "mina" },
    { id: "ALRT-10", title: "Dead-letter queue depth climbing", source: "Prometheus", firedLabel: "22:26", firedRank: 16, status: "firing", owner: null },
  ],
  "INC-237": [
    { id: "ALRT-11", title: "Webhook delivery p99 > 30s", source: "Datadog", firedLabel: "19:05", firedRank: 0, status: "firing", owner: "owen" },
  ],
  "INC-236": [
    { id: "ALRT-12", title: "CDN cache hit ratio < 80%", source: "Pingdom", firedLabel: "14:20", firedRank: 0, status: "resolved", owner: "rae" },
  ],
  "INC-235": [
    { id: "ALRT-13", title: "Notification worker memory > 95%", source: "Prometheus", firedLabel: "03:12", firedRank: 0, status: "resolved", owner: "mina" },
    { id: "ALRT-14", title: "Pod restart loop detected", source: "Datadog", firedLabel: "03:18", firedRank: 6, status: "resolved", owner: "mina" },
  ],
  "INC-234": [{ id: "ALRT-15", title: "Analytics query duration > 10s", source: "Datadog", firedLabel: "16:40", firedRank: 0, status: "resolved", owner: "owen" }],
  "INC-233": [{ id: "ALRT-16", title: "Partner traffic 429 rate spike", source: "Prometheus", firedLabel: "11:02", firedRank: 0, status: "resolved", owner: "rae" }],
};

export type TimelineEvent = { timeLabel: string; label: string; detail: string; kind: "trigger" | "ack" | "escalate" | "note" | "resolve" };

export const TIMELINE_BY_INCIDENT: Record<string, TimelineEvent[]> = {
  "INC-241": [
    { timeLabel: "09:42", label: "Triggered", detail: "Auto-opened from a Datadog 5xx-rate alert on checkout-api.", kind: "trigger" },
    { timeLabel: "09:46", label: "Escalated to secondary", detail: "No acknowledgement within 4 minutes — paged Owen Patel.", kind: "escalate" },
    { timeLabel: "09:51", label: "Update", detail: "EU load balancer healthcheck confirmed failing on 2 of 6 nodes.", kind: "note" },
  ],
  "INC-240": [
    { timeLabel: "08:55", label: "Triggered", detail: "Auto-opened from elevated p95 auth latency.", kind: "trigger" },
    { timeLabel: "08:58", label: "Acknowledged", detail: "Owen Patel acknowledged.", kind: "ack" },
    { timeLabel: "09:20", label: "Update", detail: "Traced to a slow token-signing dependency; rollback staged.", kind: "note" },
  ],
  "INC-239": [
    { timeLabel: "07:30", label: "Triggered", detail: "Auto-opened from search index queue-depth alert.", kind: "trigger" },
    { timeLabel: "07:40", label: "Acknowledged", detail: "Rae Delgado acknowledged.", kind: "ack" },
    { timeLabel: "08:05", label: "Investigating", detail: "Reindex job identified as the queue consumer; scaling workers.", kind: "note" },
  ],
  "INC-238": [
    { timeLabel: "22:10", label: "Triggered", detail: "Auto-opened from payout worker retry-count alert.", kind: "trigger" },
    { timeLabel: "22:14", label: "Acknowledged", detail: "Mina Cho acknowledged.", kind: "ack" },
    { timeLabel: "22:40", label: "Investigating", detail: "Dead-letter queue draining slower than ingest; manual drain started.", kind: "note" },
  ],
  "INC-237": [
    { timeLabel: "19:05", label: "Triggered", detail: "Auto-opened from webhook delivery latency alert.", kind: "trigger" },
    { timeLabel: "19:12", label: "Acknowledged", detail: "Owen Patel acknowledged.", kind: "ack" },
  ],
  "INC-236": [
    { timeLabel: "14:20", label: "Triggered", detail: "Auto-opened from CDN cache-hit-ratio alert.", kind: "trigger" },
    { timeLabel: "14:24", label: "Acknowledged", detail: "Rae Delgado acknowledged.", kind: "ack" },
    { timeLabel: "14:55", label: "Investigating", detail: "Stale cache key pattern identified after a config deploy.", kind: "note" },
    { timeLabel: "15:08", label: "Resolved", detail: "Cache key pattern reverted; hit ratio back above 97%.", kind: "resolve" },
  ],
  "INC-235": [
    { timeLabel: "03:12", label: "Triggered", detail: "Auto-opened from notification worker memory alert.", kind: "trigger" },
    { timeLabel: "03:15", label: "Acknowledged", detail: "Mina Cho acknowledged.", kind: "ack" },
    { timeLabel: "03:40", label: "Investigating", detail: "Memory leak traced to an unbounded retry buffer.", kind: "note" },
    { timeLabel: "04:34", label: "Resolved", detail: "Buffer bound added and worker fleet restarted.", kind: "resolve" },
  ],
  "INC-234": [
    { timeLabel: "16:40", label: "Triggered", detail: "Auto-opened from analytics query-duration alert.", kind: "trigger" },
    { timeLabel: "16:44", label: "Acknowledged", detail: "Owen Patel acknowledged.", kind: "ack" },
    { timeLabel: "17:13", label: "Resolved", detail: "Missing index added to the analytics query.", kind: "resolve" },
  ],
  "INC-233": [
    { timeLabel: "11:02", label: "Triggered", detail: "Auto-opened from partner-traffic 429 rate alert.", kind: "trigger" },
    { timeLabel: "11:08", label: "Acknowledged", detail: "Rae Delgado acknowledged.", kind: "ack" },
    { timeLabel: "11:50", label: "Investigating", detail: "Rate-limit tier misapplied to a partner's API key after a migration.", kind: "note" },
    { timeLabel: "13:07", label: "Resolved", detail: "Correct rate-limit tier restored for the affected partner.", kind: "resolve" },
  ],
};

export type ActionItem = { id: string; text: string; done: boolean };
export type Postmortem = { status: "draft" | "published"; owner: keyof typeof RESPONDERS; summary: string; actionItems: ActionItem[] };

export const POSTMORTEM_BY_INCIDENT: Record<string, Postmortem> = {
  "INC-236": {
    status: "published",
    owner: "rae",
    summary:
      "A config deploy at 14:12 UTC introduced a cache-key pattern that bypassed the CDN's existing warm entries, dropping hit ratio from 98% to under 60% and increasing origin load. Reverted the key pattern and re-warmed the top 500 assets; hit ratio recovered within 12 minutes.",
    actionItems: [
      { id: "a1", text: "Add a cache hit-ratio regression check to the CDN config deploy pipeline", done: true },
      { id: "a2", text: "Require a 5-minute canary window on cache-key pattern changes", done: true },
      { id: "a3", text: "Document the cache-warm runbook for the media team", done: false },
    ],
  },
  "INC-235": {
    status: "published",
    owner: "mina",
    summary:
      "The notification worker's retry buffer had no upper bound, so a burst of undeliverable pushes from a bad device-token batch grew the buffer until the pod exceeded its memory limit and was OOM-killed, triggering a crash loop across the fleet.",
    actionItems: [
      { id: "b1", text: "Bound the retry buffer and ship a metric for its size", done: true },
      { id: "b2", text: "Add a circuit breaker for malformed device-token batches", done: true },
      { id: "b3", text: "Raise the worker's memory request to reflect observed p99 usage", done: true },
      { id: "b4", text: "Add an alert on retry-buffer size, not just pod memory", done: false },
    ],
  },
  "INC-234": {
    status: "draft",
    owner: "owen",
    summary:
      "A dashboard query against the analytics API lacked an index on the new `cohort_id` column added last week, causing full scans once cohort data crossed ~2M rows. Added the missing index; p99 query time dropped from 11s to 180ms.",
    actionItems: [
      { id: "c1", text: "Add the missing `cohort_id` index to the migration checklist template", done: true },
      { id: "c2", text: "Add a slow-query alert threshold tighter than the current 15s", done: false },
    ],
  },
  "INC-233": {
    status: "published",
    owner: "rae",
    summary:
      "A partner-key migration dropped a custom rate-limit tier override, causing the partner to fall back to the default tier and get 429'd on normal traffic. Restored the override and added a migration check for tier overrides.",
    actionItems: [
      { id: "d1", text: "Add tier-override preservation to the partner-key migration script", done: true },
      { id: "d2", text: "Notify affected partners proactively next time a migration touches limits", done: true },
    ],
  },
};

export const TREND_PERIODS = [
  { id: "7d" as const, label: "7 days" },
  { id: "14d" as const, label: "14 days" },
];
export type TrendPeriodId = (typeof TREND_PERIODS)[number]["id"];

export type TrendPoint = { dayLabel: string; critical: number; major: number };

// Deterministic, hand-authored daily counts — no Date.now()/Math.random. 14d series
// is the superset; 7d slices its final 7 entries.
const TREND_14D: TrendPoint[] = [
  { dayLabel: "Dec 3", critical: 0, major: 1 },
  { dayLabel: "Dec 4", critical: 1, major: 2 },
  { dayLabel: "Dec 5", critical: 0, major: 0 },
  { dayLabel: "Dec 6", critical: 0, major: 1 },
  { dayLabel: "Dec 7", critical: 1, major: 1 },
  { dayLabel: "Dec 8", critical: 0, major: 0 },
  { dayLabel: "Dec 9", critical: 0, major: 2 },
  { dayLabel: "Dec 10", critical: 1, major: 1 },
  { dayLabel: "Dec 11", critical: 0, major: 1 },
  { dayLabel: "Dec 12", critical: 0, major: 1 },
  { dayLabel: "Dec 13", critical: 0, major: 0 },
  { dayLabel: "Dec 14", critical: 1, major: 0 },
  { dayLabel: "Dec 15", critical: 1, major: 1 },
  { dayLabel: "Dec 16", critical: 1, major: 0 },
];

export const TREND_DATA: Record<TrendPeriodId, TrendPoint[]> = {
  "14d": TREND_14D,
  "7d": TREND_14D.slice(7),
};

export function trendSummary(period: TrendPeriodId): { criticalTotal: number; majorTotal: number; avgMttrLabel: string } {
  const points = TREND_DATA[period];
  const criticalTotal = points.reduce((sum, p) => sum + p.critical, 0);
  const majorTotal = points.reduce((sum, p) => sum + p.major, 0);
  return { criticalTotal, majorTotal, avgMttrLabel: period === "7d" ? "41m" : "53m" };
}

export function formatCount(n: number): string {
  return new Intl.NumberFormat("en-US").format(n);
}

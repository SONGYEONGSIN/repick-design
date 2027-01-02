// Deterministic dummy data for the Relay run console.
// No Math.random / Date.now / new Date() anywhere — every number below is a fixed literal, and
// every subtotal below is hand-checked to sum to the total it rolls up into (see comments).

export type RunStatus = "succeeded" | "failed" | "retrying" | "skipped";
export type StepStatus = "success" | "failed" | "running" | "skipped";
export type Trigger = "schedule" | "webhook" | "manual";

export interface WorkflowStep {
  name: string;
  status: StepStatus;
  durationMs: number;
}

export interface Run {
  id: string;
  workflowId: string;
  workflowName: string;
  workflowIcon: WorkflowIconKey;
  status: RunStatus;
  trigger: Trigger;
  actorType: "system" | "user";
  actorName: string;
  actorAvatar?: string;
  startedAt: string;
  relativeTime: string;
  durationMs: number;
  impact: string;
  logExcerpt: string;
  steps: WorkflowStep[];
}

export type WorkflowIconKey =
  | "invoice"
  | "lead"
  | "alert"
  | "fulfillment"
  | "churn"
  | "etl";

export interface Workflow {
  id: string;
  name: string;
  icon: WorkflowIconKey;
  // last 7 days, oldest -> newest
  trend: number[];
  succeeded: number;
  failed: number;
  retrying: number;
  skipped: number;
}

export const WORKFLOWS: Workflow[] = [
  {
    id: "wf-invoice",
    name: "Invoice Sync",
    icon: "invoice",
    trend: [19, 20, 24, 18, 25, 23, 24], // sum 153
    succeeded: 142,
    failed: 6,
    retrying: 2,
    skipped: 3, // 142+6+2+3 = 153
  },
  {
    id: "wf-lead",
    name: "Lead Enrichment",
    icon: "lead",
    trend: [14, 16, 18, 15, 17, 16, 18], // sum 114
    succeeded: 98,
    failed: 11,
    retrying: 4,
    skipped: 1, // 98+11+4+1 = 114
  },
  {
    id: "wf-alert",
    name: "Slack Alert Router",
    icon: "alert",
    trend: [28, 30, 32, 29, 34, 33, 34], // sum 220
    succeeded: 210,
    failed: 3,
    retrying: 0,
    skipped: 7, // 210+3+0+7 = 220
  },
  {
    id: "wf-fulfillment",
    name: "Order Fulfillment",
    icon: "fulfillment",
    trend: [25, 27, 29, 26, 30, 27, 28], // sum 192
    succeeded: 176,
    failed: 9,
    retrying: 5,
    skipped: 2, // 176+9+5+2 = 192
  },
  {
    id: "wf-churn",
    name: "Churn Risk Scorer",
    icon: "churn",
    trend: [10, 12, 13, 11, 13, 12, 13], // sum 84
    succeeded: 64,
    failed: 14,
    retrying: 6,
    skipped: 0, // 64+14+6+0 = 84
  },
  {
    id: "wf-etl",
    name: "Data Warehouse ETL",
    icon: "etl",
    trend: [12, 13, 14, 12, 14, 13, 14], // sum 92
    succeeded: 88,
    failed: 2,
    retrying: 1,
    skipped: 1, // 88+2+1+1 = 92
  },
];

// Day-by-day sum of every workflow's trend array above — kept as the literal result of that sum
// (not recomputed at runtime) so the weekly chart always reconciles with the per-workflow table.
// Day1: 19+14+28+25+10+12=108  Day2: 20+16+30+27+12+13=118  Day3: 24+18+32+29+13+14=130
// Day4: 18+15+29+26+11+12=111  Day5: 25+17+34+30+13+14=133  Day6: 23+16+33+27+12+13=124
// Day7: 24+18+34+28+13+14=131  -> total 855, matching the 7-day period total below.
export const WEEKLY_THROUGHPUT = [108, 118, 130, 111, 133, 124, 131];
export const WEEKLY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export interface PeriodStats {
  label: string;
  succeeded: number;
  failed: number;
  retrying: number;
  skipped: number;
  total: number;
}

export const PERIOD_STATS: Record<"today" | "7d" | "30d", PeriodStats> = {
  today: { label: "Today", succeeded: 118, failed: 7, retrying: 3, skipped: 2, total: 130 },
  "7d": { label: "7 days", succeeded: 778, failed: 45, retrying: 18, skipped: 14, total: 855 },
  "30d": { label: "30 days", succeeded: 3120, failed: 180, retrying: 72, skipped: 58, total: 3430 },
};

// 16 most recent runs, newest first. Every run's step durations sum exactly to its own
// durationMs — checked by hand per row (see trailing comment on each steps array).
export const RUNS: Run[] = [
  {
    id: "r-1",
    workflowId: "wf-fulfillment",
    workflowName: "Order Fulfillment",
    workflowIcon: "fulfillment",
    status: "succeeded",
    trigger: "webhook",
    actorType: "system",
    actorName: "Automation",
    startedAt: "14:52:03",
    relativeTime: "just now",
    durationMs: 2400,
    impact: "128 orders synced to 3PL",
    logExcerpt: "3PL ack received for batch #4821 — 128/128 orders confirmed.",
    steps: [
      { name: "Verify inventory", status: "success", durationMs: 600 },
      { name: "Reserve stock", status: "success", durationMs: 900 },
      { name: "Notify warehouse", status: "success", durationMs: 900 },
    ], // 600+900+900=2400
  },
  {
    id: "r-2",
    workflowId: "wf-churn",
    workflowName: "Churn Risk Scorer",
    workflowIcon: "churn",
    status: "failed",
    trigger: "schedule",
    actorType: "system",
    actorName: "Automation",
    startedAt: "14:49:41",
    relativeTime: "2m ago",
    durationMs: 5100,
    impact: "412 accounts scored before failure at step 2",
    logExcerpt: "ModelTimeout: scoring service did not respond within 3200ms budget.",
    steps: [
      { name: "Pull usage signals", status: "success", durationMs: 1800 },
      { name: "Score model", status: "failed", durationMs: 3300 },
      { name: "Update risk tier", status: "skipped", durationMs: 0 },
    ], // 1800+3300+0=5100
  },
  {
    id: "r-3",
    workflowId: "wf-alert",
    workflowName: "Slack Alert Router",
    workflowIcon: "alert",
    status: "succeeded",
    trigger: "webhook",
    actorType: "user",
    actorName: "Priya Shah",
    actorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
    startedAt: "14:47:12",
    relativeTime: "4m ago",
    durationMs: 860,
    impact: "Alert posted to #incidents",
    logExcerpt: "Matched rule \"p1-latency\" — message delivered in 470ms.",
    steps: [
      { name: "Match alert rule", status: "success", durationMs: 210 },
      { name: "Render message", status: "success", durationMs: 180 },
      { name: "Post to channel", status: "success", durationMs: 470 },
    ], // 210+180+470=860
  },
  {
    id: "r-4",
    workflowId: "wf-invoice",
    workflowName: "Invoice Sync",
    workflowIcon: "invoice",
    status: "retrying",
    trigger: "schedule",
    actorType: "system",
    actorName: "Automation",
    startedAt: "14:44:50",
    relativeTime: "7m ago",
    durationMs: 3200,
    impact: "Attempt 2 of 3 — ledger API rate limited",
    logExcerpt: "429 from ledger API, backing off 15s before attempt 3.",
    steps: [
      { name: "Fetch invoices", status: "success", durationMs: 1200 },
      { name: "Validate line items", status: "running", durationMs: 2000 },
      { name: "Push to ledger", status: "skipped", durationMs: 0 },
    ], // 1200+2000+0=3200
  },
  {
    id: "r-5",
    workflowId: "wf-etl",
    workflowName: "Data Warehouse ETL",
    workflowIcon: "etl",
    status: "succeeded",
    trigger: "schedule",
    actorType: "system",
    actorName: "Automation",
    startedAt: "14:40:02",
    relativeTime: "11m ago",
    durationMs: 48200,
    impact: "2.1M rows loaded, 0 duplicates",
    logExcerpt: "Load complete — warehouse.orders_fact now at 2,104,880 rows.",
    steps: [
      { name: "Extract source tables", status: "success", durationMs: 18000 },
      { name: "Transform & dedupe", status: "success", durationMs: 22000 },
      { name: "Load to warehouse", status: "success", durationMs: 8200 },
    ], // 18000+22000+8200=48200
  },
  {
    id: "r-6",
    workflowId: "wf-lead",
    workflowName: "Lead Enrichment",
    workflowIcon: "lead",
    status: "failed",
    trigger: "webhook",
    actorType: "system",
    actorName: "Automation",
    startedAt: "14:36:19",
    relativeTime: "15m ago",
    durationMs: 1950,
    impact: "Enrichment provider returned 422 for 1 lead",
    logExcerpt: "Provider error: \"invalid domain format\" for lead #90214.",
    steps: [
      { name: "Receive webhook", status: "success", durationMs: 300 },
      { name: "Enrich via data provider", status: "failed", durationMs: 1650 },
      { name: "Write to CRM", status: "skipped", durationMs: 0 },
    ], // 300+1650+0=1950
  },
  {
    id: "r-7",
    workflowId: "wf-fulfillment",
    workflowName: "Order Fulfillment",
    workflowIcon: "fulfillment",
    status: "succeeded",
    trigger: "manual",
    actorType: "user",
    actorName: "Marcus Lee",
    actorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d",
    startedAt: "14:31:55",
    relativeTime: "19m ago",
    durationMs: 3100,
    impact: "Manual re-run — 6 held orders released",
    logExcerpt: "Manual trigger by marcus.lee — 6/6 held orders released.",
    steps: [
      { name: "Verify inventory", status: "success", durationMs: 700 },
      { name: "Reserve stock", status: "success", durationMs: 1200 },
      { name: "Notify warehouse", status: "success", durationMs: 1200 },
    ], // 700+1200+1200=3100
  },
  {
    id: "r-8",
    workflowId: "wf-alert",
    workflowName: "Slack Alert Router",
    workflowIcon: "alert",
    status: "skipped",
    trigger: "webhook",
    actorType: "system",
    actorName: "Automation",
    startedAt: "14:28:40",
    relativeTime: "23m ago",
    durationMs: 140,
    impact: "Rule condition not met — severity below threshold",
    logExcerpt: "Severity \"info\" below routing floor \"warning\" — no message sent.",
    steps: [
      { name: "Match alert rule", status: "success", durationMs: 140 },
      { name: "Render message", status: "skipped", durationMs: 0 },
      { name: "Post to channel", status: "skipped", durationMs: 0 },
    ], // 140+0+0=140
  },
  {
    id: "r-9",
    workflowId: "wf-churn",
    workflowName: "Churn Risk Scorer",
    workflowIcon: "churn",
    status: "succeeded",
    trigger: "schedule",
    actorType: "system",
    actorName: "Automation",
    startedAt: "14:20:11",
    relativeTime: "32m ago",
    durationMs: 61000,
    impact: "1,840 accounts rescored, 12 moved to high risk",
    logExcerpt: "Batch scoring complete — 12 accounts crossed the high-risk threshold.",
    steps: [
      { name: "Pull usage signals", status: "success", durationMs: 20000 },
      { name: "Score model", status: "success", durationMs: 35000 },
      { name: "Update risk tier", status: "success", durationMs: 6000 },
    ], // 20000+35000+6000=61000
  },
  {
    id: "r-10",
    workflowId: "wf-invoice",
    workflowName: "Invoice Sync",
    workflowIcon: "invoice",
    status: "succeeded",
    trigger: "schedule",
    actorType: "system",
    actorName: "Automation",
    startedAt: "14:12:47",
    relativeTime: "40m ago",
    durationMs: 5400,
    impact: "318 invoices posted to ledger",
    logExcerpt: "Ledger batch #4819 posted — 318/318 invoices reconciled.",
    steps: [
      { name: "Fetch invoices", status: "success", durationMs: 1400 },
      { name: "Validate line items", status: "success", durationMs: 2200 },
      { name: "Push to ledger", status: "success", durationMs: 1800 },
    ], // 1400+2200+1800=5400
  },
  {
    id: "r-11",
    workflowId: "wf-etl",
    workflowName: "Data Warehouse ETL",
    workflowIcon: "etl",
    status: "failed",
    trigger: "schedule",
    actorType: "system",
    actorName: "Automation",
    startedAt: "14:05:30",
    relativeTime: "47m ago",
    durationMs: 9200,
    impact: "Source table orders_raw unreachable",
    logExcerpt: "ConnectionError: could not reach replica for orders_raw after 3 retries.",
    steps: [
      { name: "Extract source tables", status: "failed", durationMs: 9200 },
      { name: "Transform & dedupe", status: "skipped", durationMs: 0 },
      { name: "Load to warehouse", status: "skipped", durationMs: 0 },
    ], // 9200+0+0=9200
  },
  {
    id: "r-12",
    workflowId: "wf-lead",
    workflowName: "Lead Enrichment",
    workflowIcon: "lead",
    status: "succeeded",
    trigger: "webhook",
    actorType: "user",
    actorName: "Priya Shah",
    actorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
    startedAt: "13:58:02",
    relativeTime: "54m ago",
    durationMs: 980,
    impact: "Lead routed to Enterprise queue",
    logExcerpt: "Firmographic match: 420+ employees — routed to Enterprise queue.",
    steps: [
      { name: "Receive webhook", status: "success", durationMs: 220 },
      { name: "Enrich via data provider", status: "success", durationMs: 560 },
      { name: "Write to CRM", status: "success", durationMs: 200 },
    ], // 220+560+200=980
  },
  {
    id: "r-13",
    workflowId: "wf-fulfillment",
    workflowName: "Order Fulfillment",
    workflowIcon: "fulfillment",
    status: "succeeded",
    trigger: "webhook",
    actorType: "system",
    actorName: "Automation",
    startedAt: "13:49:15",
    relativeTime: "1h ago",
    durationMs: 2700,
    impact: "64 orders reserved from East DC",
    logExcerpt: "Stock reserved from East DC — 64/64 orders confirmed.",
    steps: [
      { name: "Verify inventory", status: "success", durationMs: 600 },
      { name: "Reserve stock", status: "success", durationMs: 1100 },
      { name: "Notify warehouse", status: "success", durationMs: 1000 },
    ], // 600+1100+1000=2700
  },
  {
    id: "r-14",
    workflowId: "wf-alert",
    workflowName: "Slack Alert Router",
    workflowIcon: "alert",
    status: "succeeded",
    trigger: "webhook",
    actorType: "system",
    actorName: "Automation",
    startedAt: "13:40:08",
    relativeTime: "1h ago",
    durationMs: 510,
    impact: "Alert posted to #ops-alerts",
    logExcerpt: "Matched rule \"queue-depth\" — message delivered in 240ms.",
    steps: [
      { name: "Match alert rule", status: "success", durationMs: 150 },
      { name: "Render message", status: "success", durationMs: 120 },
      { name: "Post to channel", status: "success", durationMs: 240 },
    ], // 150+120+240=510
  },
  {
    id: "r-15",
    workflowId: "wf-invoice",
    workflowName: "Invoice Sync",
    workflowIcon: "invoice",
    status: "retrying",
    trigger: "schedule",
    actorType: "system",
    actorName: "Automation",
    startedAt: "13:33:44",
    relativeTime: "1h ago",
    durationMs: 2100,
    impact: "Attempt 3 of 3 — final retry in progress",
    logExcerpt: "429 from ledger API, final retry window — will mark failed if exceeded.",
    steps: [
      { name: "Fetch invoices", status: "success", durationMs: 1200 },
      { name: "Validate line items", status: "running", durationMs: 900 },
      { name: "Push to ledger", status: "skipped", durationMs: 0 },
    ], // 1200+900+0=2100
  },
  {
    id: "r-16",
    workflowId: "wf-churn",
    workflowName: "Churn Risk Scorer",
    workflowIcon: "churn",
    status: "skipped",
    trigger: "schedule",
    actorType: "system",
    actorName: "Automation",
    startedAt: "13:20:00",
    relativeTime: "1h ago",
    durationMs: 90,
    impact: "No usage data for cohort — run skipped",
    logExcerpt: "Cohort \"trial-14d\" had no usage events — scoring skipped.",
    steps: [
      { name: "Pull usage signals", status: "success", durationMs: 90 },
      { name: "Score model", status: "skipped", durationMs: 0 },
      { name: "Update risk tier", status: "skipped", durationMs: 0 },
    ], // 90+0+0=90
  },
];

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  const totalSeconds = ms / 1000;
  if (totalSeconds < 60) {
    return `${totalSeconds.toFixed(totalSeconds < 10 ? 1 : 0)}s`;
  }
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.round(totalSeconds - minutes * 60);
  return `${minutes}m ${seconds}s`;
}

const numberFormatter = new Intl.NumberFormat("en-US");
export function formatNumber(n: number): string {
  return numberFormatter.format(n);
}

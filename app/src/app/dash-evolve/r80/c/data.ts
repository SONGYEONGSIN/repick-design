// Deterministic, hand-authored demo data for Gradeline — an internal processing-hub
// operations console for repick (graded secondhand resale). No Math.random(), no
// Date.now(), no new Date() anywhere in this file or any sibling file. Every derived
// total below is computed from literals at module-eval time so it can never drift out
// of sync with its parts — "all hubs" rows are sums of the per-hub literals, never a
// second hand-typed number.

export const PRODUCT_NAME = "Gradeline";
export const WORKSPACE_NAME = "Repick Ops — Hub Network";

/* ── Hubs & stages ──────────────────────────────────────────────────── */

export type HubId = "all" | "dallas" | "reno" | "columbus";
export type RealHubId = Exclude<HubId, "all">;

export const HUB_LABEL: Record<HubId, string> = {
  all: "All hubs",
  dallas: "Dallas",
  reno: "Reno",
  columbus: "Columbus",
};

export const REAL_HUBS: RealHubId[] = ["dallas", "reno", "columbus"];

export type StageId = "intake" | "authentication" | "grading" | "photography" | "listed";

export const STAGE_ORDER: StageId[] = ["intake", "authentication", "grading", "photography", "listed"];

export const STAGE_LABEL: Record<StageId, string> = {
  intake: "Intake",
  authentication: "Authentication",
  grading: "Grading",
  photography: "Photography",
  listed: "Listed",
};

export type Period = "today" | "7d" | "30d";

export const PERIOD_LABEL: Record<Period, string> = {
  today: "Today",
  "7d": "7D",
  "30d": "30D",
};

export const PERIOD_FULL_LABEL: Record<Period, string> = {
  today: "Today",
  "7d": "Last 7 days",
  "30d": "Last 30 days",
};

/* Units completed per stage, per hub, per period. Literal per-hub figures; "all hubls"
   figures used anywhere in the UI are always derived with sumHubThroughput() below —
   never hand-typed — so hub totals can never drift from the per-hub source numbers. */
const HUB_THROUGHPUT: Record<Period, Record<RealHubId, Record<StageId, number>>> = {
  today: {
    dallas: { intake: 412, authentication: 388, grading: 365, photography: 351, listed: 340 },
    reno: { intake: 268, authentication: 251, grading: 240, photography: 229, listed: 221 },
    columbus: { intake: 196, authentication: 181, grading: 174, photography: 168, listed: 162 },
  },
  "7d": {
    dallas: { intake: 2870, authentication: 2690, grading: 2520, photography: 2410, listed: 2340 },
    reno: { intake: 1860, authentication: 1740, grading: 1640, photography: 1570, listed: 1510 },
    columbus: { intake: 1340, authentication: 1250, grading: 1180, photography: 1120, listed: 1070 },
  },
  "30d": {
    dallas: { intake: 11800, authentication: 11050, grading: 10380, photography: 9920, listed: 9640 },
    reno: { intake: 7650, authentication: 7140, grading: 6730, photography: 6440, listed: 6210 },
    columbus: { intake: 5520, authentication: 5130, grading: 4840, photography: 4610, listed: 4420 },
  },
};

export function stageValuesForHub(period: Period, hub: HubId): Record<StageId, number> {
  if (hub !== "all") return HUB_THROUGHPUT[period][hub];
  const out = { intake: 0, authentication: 0, grading: 0, photography: 0, listed: 0 } as Record<StageId, number>;
  for (const h of REAL_HUBS) {
    for (const s of STAGE_ORDER) out[s] += HUB_THROUGHPUT[period][h][s];
  }
  return out;
}

/* 7-day trend of the "Listed" stage for the selected hub (today = last point). Used by
   the hero tile's trend sparkline. Independent, literal series per hub; the "all hubs"
   series is the index-wise sum of the three, verified below. */
const LISTED_TREND: Record<RealHubId, number[]> = {
  dallas: [298, 305, 312, 288, 320, 331, 340],
  reno: [196, 202, 208, 199, 212, 218, 221],
  columbus: [141, 146, 149, 144, 153, 158, 162],
};

export function listedTrendForHub(hub: HubId): number[] {
  if (hub !== "all") return LISTED_TREND[hub];
  return LISTED_TREND.dallas.map((_, i) => REAL_HUBS.reduce((sum, h) => sum + LISTED_TREND[h][i], 0));
}

/* ── Backlog by category (current snapshot, not period-scoped) ────────── */

export type Category = "Sneakers" | "Handbags" | "Outerwear" | "Watches" | "Electronics";

export const CATEGORIES: Category[] = ["Sneakers", "Handbags", "Outerwear", "Watches", "Electronics"];

const BACKLOG_BY_HUB: Record<RealHubId, Record<Category, number>> = {
  dallas: { Sneakers: 86, Handbags: 54, Outerwear: 41, Watches: 23, Electronics: 37 },
  reno: { Sneakers: 52, Handbags: 33, Outerwear: 28, Watches: 15, Electronics: 22 },
  columbus: { Sneakers: 39, Handbags: 24, Outerwear: 19, Watches: 11, Electronics: 16 },
};

export interface BacklogRow {
  category: Category;
  count: number;
  avgAgeDays: number;
  wowChangePct: number;
}

const CATEGORY_AGE_DAYS: Record<Category, number> = {
  Sneakers: 2.4,
  Handbags: 3.1,
  Outerwear: 1.8,
  Watches: 4.6,
  Electronics: 2.9,
};

const CATEGORY_WOW_PCT: Record<Category, number> = {
  Sneakers: 6,
  Handbags: -3,
  Outerwear: 11,
  Watches: -8,
  Electronics: 2,
};

export function backlogRowsForHub(hub: HubId): BacklogRow[] {
  return CATEGORIES.map((category) => {
    const count =
      hub !== "all" ? BACKLOG_BY_HUB[hub][category] : REAL_HUBS.reduce((sum, h) => sum + BACKLOG_BY_HUB[h][category], 0);
    return { category, count, avgAgeDays: CATEGORY_AGE_DAYS[category], wowChangePct: CATEGORY_WOW_PCT[category] };
  });
}

export const BACKLOG_TOTAL_ALL = backlogRowsForHub("all").reduce((sum, r) => sum + r.count, 0); // 500

/* ── Authentication queue (techs) ──────────────────────────────────────── */

export interface Tech {
  id: string;
  name: string;
  role: string;
  hub: RealHubId;
  avatarId: string;
  queue: number;
  avgMinPerItem: number;
  last7: number[]; // oldest -> today, 7 points
}

export const TECHS: Tech[] = [
  {
    id: "echo",
    name: "Elena Cho",
    role: "Authentication tech",
    hub: "dallas",
    avatarId: "1472099645785-5658abf4ff4e",
    queue: 18,
    avgMinPerItem: 6.2,
    last7: [52, 58, 61, 49, 65, 70, 74],
  },
  {
    id: "mweb",
    name: "Marcus Webb",
    role: "Authentication tech",
    hub: "dallas",
    avatarId: "1500648767791-00dcc994a43e",
    queue: 11,
    avgMinPerItem: 7.8,
    last7: [38, 41, 36, 44, 40, 47, 45],
  },
  {
    id: "pnat",
    name: "Priya Natarajan",
    role: "Authentication tech",
    hub: "reno",
    avatarId: "1519244703995-f4e0f30006d5",
    queue: 9,
    avgMinPerItem: 5.4,
    last7: [44, 40, 46, 50, 42, 48, 53],
  },
  {
    id: "dalv",
    name: "Diego Alvarez",
    role: "Authentication tech",
    hub: "reno",
    avatarId: "1544005313-94ddf0286df2",
    queue: 14,
    avgMinPerItem: 6.9,
    last7: [30, 28, 33, 26, 31, 29, 27],
  },
  {
    id: "skow",
    name: "Sofia Kowalski",
    role: "Authentication tech",
    hub: "columbus",
    avatarId: "1519085360753-af0119f7cbe7",
    queue: 6,
    avgMinPerItem: 4.8,
    last7: [55, 60, 58, 62, 59, 65, 68],
  },
];

export const BACKLOGGED_QUEUE_THRESHOLD = 12;

/* Team-aggregate series shown by default (before any row is hovered/focused) — the
   index-wise sum of every tech's own series, so it is never a second hand-typed number. */
export const TEAM_LAST7 = TECHS[0].last7.map((_, i) => TECHS.reduce((sum, t) => sum + t.last7[i], 0));
export const TEAM_TODAY = TEAM_LAST7[TEAM_LAST7.length - 1];

/* ── Listing publish rate ──────────────────────────────────────────────── */

const ALL_TODAY = stageValuesForHub("today", "all");
export const GRADED_TODAY = ALL_TODAY.grading; // 779
export const LISTED_TODAY = ALL_TODAY.listed; // 723
export const PUBLISH_RATE_PCT = Math.round((LISTED_TODAY / GRADED_TODAY) * 1000) / 10; // 92.8
export const PUBLISH_RATE_TARGET_PCT = 95;
export const PUBLISH_RATE_TREND = [90, 91, 92, 89, 94, 93, 93];

/* ── Hub capacity / utilization ─────────────────────────────────────────── */

export const HUB_CAPACITY: Record<RealHubId, number> = {
  dallas: 460,
  reno: 300,
  columbus: 230,
};

export function hubUtilizationPct(hub: RealHubId): number {
  const used = HUB_THROUGHPUT.today[hub].intake;
  return Math.round((used / HUB_CAPACITY[hub]) * 100);
}

/* ── Returns & disputes ──────────────────────────────────────────────────── */

export interface ReturnReasonRow {
  reason: string;
  count: number;
  avgResolutionHrs: number;
}

export const RETURN_REASONS: ReturnReasonRow[] = [
  { reason: "Wrong condition grade", count: 21, avgResolutionHrs: 6.5 },
  { reason: "Item not as described", count: 14, avgResolutionHrs: 8.2 },
  { reason: "Missing accessories", count: 9, avgResolutionHrs: 4.1 },
  { reason: "Shipping damage", count: 6, avgResolutionHrs: 5.0 },
  { reason: "Buyer remorse", count: 4, avgResolutionHrs: 3.2 },
];

export const RETURNS_PROCESSED_TODAY = RETURN_REASONS.reduce((sum, r) => sum + r.count, 0); // 54

/* ── Stat tiles ─────────────────────────────────────────────────────────── */

export interface StatDatum {
  label: string;
  value: string;
  caption: string;
  trendDirection: "up" | "down";
  trendLabel: string;
  trendGood: boolean;
}

export const INTAKE_TODAY = ALL_TODAY.intake; // 876
const INTAKE_YESTERDAY = 842;
export const INTAKE_CHANGE_PCT = Math.round(((INTAKE_TODAY - INTAKE_YESTERDAY) / INTAKE_YESTERDAY) * 1000) / 10;

export const DISPUTES_TODAY = 9;
export const DISPUTE_RATE_PCT = Math.round((DISPUTES_TODAY / LISTED_TODAY) * 1000) / 10; // 1.2
const DISPUTE_RATE_LAST_WEEK_PCT = 1.6;
export const DISPUTE_RATE_CHANGE_PP = Math.round((DISPUTE_RATE_PCT - DISPUTE_RATE_LAST_WEEK_PCT) * 10) / 10;

export const AVG_TIME_TO_LIST_HRS = 18.4;
const AVG_TIME_TO_LIST_LAST_WEEK_HRS = 19.5;
export const AVG_TIME_TO_LIST_CHANGE_HRS = Math.round((AVG_TIME_TO_LIST_HRS - AVG_TIME_TO_LIST_LAST_WEEK_HRS) * 10) / 10;

const RETURNS_YESTERDAY = 47;
export const RETURNS_CHANGE_PCT = Math.round(((RETURNS_PROCESSED_TODAY - RETURNS_YESTERDAY) / RETURNS_YESTERDAY) * 1000) / 10;

export const REJECTED_SCANS_TODAY = 12;
export const REJECTED_SCAN_RATE_PCT = Math.round((REJECTED_SCANS_TODAY / ALL_TODAY.authentication) * 1000) / 10;
const REJECTED_SCAN_RATE_LAST_WEEK_PCT = 2.1;
export const REJECTED_SCAN_RATE_CHANGE_PP = Math.round((REJECTED_SCAN_RATE_PCT - REJECTED_SCAN_RATE_LAST_WEEK_PCT) * 10) / 10;

/* ── Command palette actions catalogue (labels only — wiring lives in the client) ── */

export interface PaletteAction {
  id: string;
  label: string;
  group: string;
}

export const PALETTE_ACTIONS: PaletteAction[] = [
  { id: "hub-all", label: "View all hubs", group: "Hub" },
  { id: "hub-dallas", label: "Switch to Dallas hub", group: "Hub" },
  { id: "hub-reno", label: "Switch to Reno hub", group: "Hub" },
  { id: "hub-columbus", label: "Switch to Columbus hub", group: "Hub" },
  { id: "period-today", label: "Show period: Today", group: "Period" },
  { id: "period-7d", label: "Show period: Last 7 days", group: "Period" },
  { id: "period-30d", label: "Show period: Last 30 days", group: "Period" },
  { id: "jump-hero", label: "Jump to Hub Throughput", group: "Navigate" },
  { id: "jump-auth", label: "Jump to Authentication Queue", group: "Navigate" },
  { id: "jump-backlog", label: "Jump to Grading Backlog", group: "Navigate" },
  { id: "jump-returns", label: "Jump to Returns & Disputes", group: "Navigate" },
  { id: "new-batch", label: "Start a new intake batch…", group: "Action" },
];

/* ── Batch intake categories (for the primary "+ New batch" action) ───────── */

export const BATCH_CATEGORIES: Category[] = CATEGORIES;

export const BATCH_SEED_NUMBER = 4812; // first queued batch number this session

/* ── Notifications (static, deterministic) ─────────────────────────────── */

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timeLabel: string;
}

export const NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n1",
    title: "Reno authentication queue crossed threshold",
    detail: "Diego Alvarez is carrying 14 items, above the 12-item backlog line.",
    timeLabel: "12 min ago",
  },
  {
    id: "n2",
    title: "Dallas intake ahead of target",
    detail: "412 units received today, 4.0% above yesterday.",
    timeLabel: "1 hr ago",
  },
  {
    id: "n3",
    title: "Publish rate below target",
    detail: "92.8% of graded items listed today, target is 95%.",
    timeLabel: "3 hr ago",
  },
];

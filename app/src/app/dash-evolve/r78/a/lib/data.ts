// All data below is fixed and hand-authored — no Math.random(), no Date.now(), no bare `new Date()`.
// Timestamps are pre-formatted display strings, not Date objects, so the page renders identically
// on every load and every environment (no clock, no locale formatting surprises).

export type EventType = "signup" | "activated" | "invited" | "threshold" | "quiet";
export type Plan = "Starter" | "Growth" | "Scale";
export type Period = "today" | "week" | "month";
export type BlockerId = "never-activated" | "no-invite" | "below-threshold" | "quiet-after-threshold";

export interface FeedEvent {
  id: string;
  company: string;
  plan: Plan;
  user: string;
  type: EventType;
  detail: string;
  timestamp: string;
  recency: Period; // bucket the event last occurred in — 'today' events are also part of 'week' and 'month' windows
  /** Only set on `type: "quiet"` events — which funnel stage the company stalled at. Drives the
   * blocker → feed highlight sync; it does not filter anything. */
  stalledAtStage?: BlockerId;
}

export const EVENT_TYPE_META: Record<EventType, { label: string; short: string }> = {
  signup: { label: "New signup", short: "Signup" },
  activated: { label: "First feature used", short: "Activated" },
  invited: { label: "Invited teammate", short: "Invited" },
  threshold: { label: "Hit usage threshold", short: "Threshold" },
  quiet: { label: "Went quiet", short: "Quiet" },
};

// Reverse-chronological: index 0 is the most recent event. "today" events come first, then "week",
// then "month" — matching how a real activity feed reads top to bottom.
export const FEED_EVENTS: FeedEvent[] = [
  { id: "e1", company: "Northwind Analytics", plan: "Growth", user: "Priya K.", type: "threshold", detail: "Crossed 10k monthly queries across 3 workspaces.", timestamp: "Today · 9:42 AM", recency: "today" },
  { id: "e2", company: "Lumen Robotics", plan: "Scale", user: "Devon R.", type: "invited", detail: "Invited 4 teammates to the Fleet Ops workspace.", timestamp: "Today · 9:10 AM", recency: "today" },
  { id: "e3", company: "Pebble Systems", plan: "Starter", user: "Ana M.", type: "signup", detail: "Signed up via the self-serve trial flow.", timestamp: "Today · 8:55 AM", recency: "today" },
  { id: "e4", company: "Oatbridge Co", plan: "Growth", user: "Sam L.", type: "quiet", detail: "No session in 14 days after reaching usage threshold.", timestamp: "Today · 8:30 AM", recency: "today", stalledAtStage: "quiet-after-threshold" },
  { id: "e5", company: "Crestline Finance", plan: "Growth", user: "Jordan P.", type: "activated", detail: "Ran a first saved report in the Risk workspace.", timestamp: "Today · 8:02 AM", recency: "today" },
  { id: "e6", company: "Aurora Health", plan: "Starter", user: "Bea T.", type: "signup", detail: "Signed up from the Clinics Suite waitlist.", timestamp: "Today · 7:48 AM", recency: "today" },
  { id: "e7", company: "Harbor Capital", plan: "Scale", user: "Wes N.", type: "threshold", detail: "Crossed 500 API calls/day on the Reporting key.", timestamp: "Today · 7:21 AM", recency: "today" },
  { id: "e8", company: "Solace Media", plan: "Starter", user: "Ivy C.", type: "quiet", detail: "Never returned after the signup welcome email.", timestamp: "Today · 6:58 AM", recency: "today", stalledAtStage: "never-activated" },
  { id: "e9", company: "Zenith Manufacturing", plan: "Scale", user: "Theo B.", type: "invited", detail: "Invited the plant-floor supervisor team (6 seats).", timestamp: "Today · 6:30 AM", recency: "today" },
  { id: "e10", company: "Vantage Logistics", plan: "Scale", user: "Noor A.", type: "activated", detail: "Built a first route-optimization board.", timestamp: "Today · 6:05 AM", recency: "today" },

  { id: "e11", company: "Fernwood Legal", plan: "Growth", user: "Casey D.", type: "quiet", detail: "No teammate invited 9 days after activating.", timestamp: "Mon · 4:40 PM", recency: "week", stalledAtStage: "no-invite" },
  { id: "e12", company: "Meadowlane Foods", plan: "Growth", user: "Rafi S.", type: "signup", detail: "Signed up through the partner referral link.", timestamp: "Mon · 3:55 PM", recency: "week" },
  { id: "e13", company: "Brightside Education", plan: "Starter", user: "Lena W.", type: "activated", detail: "Published a first shared curriculum board.", timestamp: "Mon · 2:20 PM", recency: "week" },
  { id: "e14", company: "Clearwater Insurance", plan: "Growth", user: "Marco T.", type: "invited", detail: "Invited 2 teammates to the Claims workspace.", timestamp: "Mon · 1:05 PM", recency: "week" },
  { id: "e15", company: "Oakmoor Retail", plan: "Scale", user: "Dana F.", type: "threshold", detail: "Crossed 50 active seats for the first time.", timestamp: "Sun · 11:40 AM", recency: "week" },
  { id: "e16", company: "Northwind Analytics", plan: "Growth", user: "Priya K.", type: "invited", detail: "Invited the data team lead to the workspace.", timestamp: "Sun · 10:15 AM", recency: "week" },
  { id: "e17", company: "Pebble Systems", plan: "Starter", user: "Ana M.", type: "quiet", detail: "Activated the product but stalled below threshold.", timestamp: "Sat · 9:50 AM", recency: "week", stalledAtStage: "below-threshold" },
  { id: "e18", company: "Lumen Robotics", plan: "Scale", user: "Devon R.", type: "threshold", detail: "Crossed 1,200 robot-telemetry events/day.", timestamp: "Fri · 5:30 PM", recency: "week" },
  { id: "e19", company: "Harbor Capital", plan: "Scale", user: "Wes N.", type: "activated", detail: "Ran the first automated portfolio sync.", timestamp: "Fri · 2:10 PM", recency: "week" },
  { id: "e20", company: "Aurora Health", plan: "Starter", user: "Bea T.", type: "quiet", detail: "No first feature used 11 days after signup.", timestamp: "Thu · 4:05 PM", recency: "week", stalledAtStage: "never-activated" },
  { id: "e21", company: "Solace Media", plan: "Starter", user: "Ivy C.", type: "signup", detail: "Re-signed up on a fresh workspace after trial lapse.", timestamp: "Thu · 1:30 PM", recency: "week" },
  { id: "e22", company: "Crestline Finance", plan: "Growth", user: "Jordan P.", type: "invited", detail: "Invited the compliance reviewer (1 seat).", timestamp: "Wed · 10:45 AM", recency: "week" },

  { id: "e23", company: "Zenith Manufacturing", plan: "Scale", user: "Theo B.", type: "threshold", detail: "Crossed 2,000 units tracked across 4 lines.", timestamp: "Dec 9 · 3:15 PM", recency: "month" },
  { id: "e24", company: "Oatbridge Co", plan: "Growth", user: "Sam L.", type: "activated", detail: "Ran a first forecast model on real data.", timestamp: "Dec 9 · 11:00 AM", recency: "month" },
  { id: "e25", company: "Vantage Logistics", plan: "Scale", user: "Noor A.", type: "quiet", detail: "No teammate invited 16 days after activating.", timestamp: "Dec 8 · 4:50 PM", recency: "month", stalledAtStage: "no-invite" },
  { id: "e26", company: "Fernwood Legal", plan: "Growth", user: "Casey D.", type: "signup", detail: "Signed up after a sales-assisted demo.", timestamp: "Dec 8 · 9:25 AM", recency: "month" },
  { id: "e27", company: "Meadowlane Foods", plan: "Growth", user: "Rafi S.", type: "quiet", detail: "Activated but never crossed the usage threshold.", timestamp: "Dec 6 · 2:40 PM", recency: "month", stalledAtStage: "below-threshold" },
  { id: "e28", company: "Brightside Education", plan: "Starter", user: "Lena W.", type: "invited", detail: "Invited 3 co-teachers to the shared board.", timestamp: "Dec 5 · 10:10 AM", recency: "month" },
  { id: "e29", company: "Clearwater Insurance", plan: "Growth", user: "Marco T.", type: "threshold", detail: "Crossed 300 claims processed in a month.", timestamp: "Dec 4 · 5:05 PM", recency: "month" },
  { id: "e30", company: "Oakmoor Retail", plan: "Scale", user: "Dana F.", type: "signup", detail: "Signed up for a multi-region pilot.", timestamp: "Dec 3 · 1:50 PM", recency: "month" },
  { id: "e31", company: "Northwind Analytics", plan: "Growth", user: "Priya K.", type: "quiet", detail: "No session in 21 days after hitting threshold.", timestamp: "Dec 2 · 9:15 AM", recency: "month", stalledAtStage: "quiet-after-threshold" },
  { id: "e32", company: "Crestline Finance", plan: "Growth", user: "Jordan P.", type: "activated", detail: "Shared a first report outside the workspace.", timestamp: "Dec 1 · 3:30 PM", recency: "month" },
  { id: "e33", company: "Lumen Robotics", plan: "Scale", user: "Devon R.", type: "signup", detail: "Signed up as an upgrade from the sandbox tier.", timestamp: "Nov 29 · 11:20 AM", recency: "month" },
  { id: "e34", company: "Harbor Capital", plan: "Scale", user: "Wes N.", type: "invited", detail: "Invited the whole analytics pod (5 seats).", timestamp: "Nov 28 · 8:40 AM", recency: "month" },
];

// ───────────────────── cohort activation funnel (cohort-wide, never filtered by the feed) ─────────────────────
// Each stage's count is hand-set once; every number derived from it (drop-offs, blocker counts,
// percentages) is computed below so subtotals always reconcile with the totals by construction.

export interface FunnelStage {
  id: string;
  label: string;
  count: number;
}

export const COHORT_LABEL = "Nov–Dec signup cohort";
export const FUNNEL_STAGES: FunnelStage[] = [
  { id: "signed-up", label: "Signed up", count: 248 },
  { id: "activated", label: "Activated", count: 186 },
  { id: "invited", label: "Invited teammate", count: 134 },
  { id: "threshold", label: "Hit usage threshold", count: 92 },
  { id: "retained", label: "Retained 60+ days", count: 57 },
];

export const COHORT_TOTAL = FUNNEL_STAGES[0].count;

export function funnelPct(count: number): number {
  return Math.round((count / COHORT_TOTAL) * 1000) / 10; // 1dp percent
}

// Drop-off between consecutive stages — these four numbers are exactly what powers the blocker counts
// below, so "top blockers" always sums to "cohort not yet retained" (248 − 57 = 191).
const DROPOFFS = FUNNEL_STAGES.slice(0, -1).map((stage, i) => stage.count - FUNNEL_STAGES[i + 1].count);

export interface Blocker {
  id: BlockerId;
  label: string;
  stageHint: string;
  count: number;
  trendPct: number; // fixed week-over-week change, hand-set (not derivable from the funnel)
}

export const BLOCKERS: Blocker[] = [
  { id: "never-activated", label: "Never used first feature", stageHint: "Signed up → Activated", count: DROPOFFS[0], trendPct: 8 },
  { id: "no-invite", label: "No teammate invited", stageHint: "Activated → Invited", count: DROPOFFS[1], trendPct: 3 },
  { id: "below-threshold", label: "Below usage threshold", stageHint: "Invited → Threshold", count: DROPOFFS[2], trendPct: -4 },
  { id: "quiet-after-threshold", label: "Went quiet after threshold", stageHint: "Threshold → Retained", count: DROPOFFS[3], trendPct: 15 },
];

export const BLOCKERS_TOTAL = BLOCKERS.reduce((sum, b) => sum + b.count, 0); // reconciles to 248 − 57 = 191

export function blockerById(id: BlockerId): Blocker {
  return BLOCKERS.find((b) => b.id === id)!;
}

export const CURRENT_USER = { name: "Alex Okafor", role: "Customer Success Lead", initials: "AO" };

export const WORKSPACES = ["Acme Customer Success", "Acme Growth", "Acme Partner Success"];

export const NOTIFICATIONS = [
  { id: "n1", text: "Oatbridge Co flagged as churn risk after hitting threshold.", time: "8m ago" },
  { id: "n2", text: "Weekly activation digest is ready to review.", time: "1h ago" },
  { id: "n3", text: "Northwind Analytics crossed the usage threshold.", time: "3h ago" },
];

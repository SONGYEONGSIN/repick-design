/**
 * Veridex — deterministic dummy data (r80 / candidate b).
 *
 * Nothing here calls Math.random / Date.now / new Date — every figure is a literal,
 * hand-folded from the same source counts, and every subtotal is checked to equal
 * the total it rolls up to (see the comments beside each block).
 *
 * Domain: Veridex is repick's internal condition-grading QA console. The north-star
 * metric is GRADE MATCH RATE — the share of resolved reviews where the AI's initial
 * condition grade matched the human QA reviewer's verified grade, with no override.
 */

export const BRAND = { name: "Veridex", org: "repick" };

export type WorkspaceId = "qa" | "auth" | "trust";
export const WORKSPACES: { id: WorkspaceId; name: string; seat: string }[] = [
  { id: "qa", name: "repick Grading QA", seat: "Condition Ops" },
  { id: "auth", name: "repick Authentication", seat: "Condition Ops" },
  { id: "trust", name: "repick Trust & Safety", seat: "Condition Ops" },
];

export const CURRENT_USER = {
  name: "Jordan Pae",
  role: "QA Lead, Grading Ops",
  avatarId: "1544005313-94ddf0286df2",
};

export const NAV_SECTIONS: {
  title: string;
  items: { id: string; label: string; iconKey: string; badge?: number }[];
}[] = [
  {
    title: "Workspace",
    items: [
      { id: "overview", label: "Overview", iconKey: "overview" },
      { id: "queue", label: "Review queue", iconKey: "queue", badge: 770 },
      { id: "categories", label: "Categories", iconKey: "categories" },
    ],
  },
  {
    title: "Records",
    items: [
      { id: "audit", label: "Audit log", iconKey: "audit" },
      { id: "sellers", label: "Sellers", iconKey: "sellers" },
    ],
  },
];

// ---------------------------------------------------------------------------
// Category roll-up. Every row's resolved = matched + overridden, and every
// row's overridden = the sum of its four delta buckets. Totals below are the
// column sums of these four rows — checked by hand, not computed at runtime
// from a hidden source, so a reviewer can re-add the column themselves.
//
//            total   resolved  pending  matched  overridden  -2   -1   +1   +2
// Electronics 6520    6200      320      5921      279        26  105  130  18
// Apparel     5310    5100      210      4769      331        34  126  142  29
// Bags        4000    3850      150      3581      269        34  103  108  24
// Watches     2590    2500       90      2363      137        11   58   61   7
// TOTAL      18420   17650      770     16634     1016       105  392  441  78
// ---------------------------------------------------------------------------

export type CategoryId = "electronics" | "apparel" | "bags" | "watches";

export interface CategoryRow {
  id: CategoryId;
  label: string;
  total: number;
  resolved: number;
  pending: number;
  matched: number;
  overridden: number;
  buckets: Record<-2 | -1 | 1 | 2, number>;
  matchRate: number; // matched / resolved, rounded to 1 decimal
  trend7: number[]; // 7-day match-rate trend, ends at matchRate (rounded)
}

export const CATEGORIES: CategoryRow[] = [
  {
    id: "electronics",
    label: "Electronics",
    total: 6520,
    resolved: 6200,
    pending: 320,
    matched: 5921,
    overridden: 279,
    buckets: { [-2]: 26, [-1]: 105, [1]: 130, [2]: 18 },
    matchRate: 95.5,
    trend7: [94.6, 94.8, 95.0, 95.2, 95.1, 95.3, 95.5],
  },
  {
    id: "apparel",
    label: "Apparel",
    total: 5310,
    resolved: 5100,
    pending: 210,
    matched: 4769,
    overridden: 331,
    buckets: { [-2]: 34, [-1]: 126, [1]: 142, [2]: 29 },
    matchRate: 93.5,
    trend7: [92.6, 92.8, 93.0, 93.3, 93.1, 93.4, 93.5],
  },
  {
    id: "bags",
    label: "Bags & accessories",
    total: 4000,
    resolved: 3850,
    pending: 150,
    matched: 3581,
    overridden: 269,
    buckets: { [-2]: 34, [-1]: 103, [1]: 108, [2]: 24 },
    matchRate: 93.0,
    trend7: [91.9, 92.2, 92.4, 92.6, 92.8, 92.9, 93.0],
  },
  {
    id: "watches",
    label: "Watches & jewelry",
    total: 2590,
    resolved: 2500,
    pending: 90,
    matched: 2363,
    overridden: 137,
    buckets: { [-2]: 11, [-1]: 58, [1]: 61, [2]: 7 },
    matchRate: 94.5,
    trend7: [93.6, 93.8, 94.0, 94.2, 94.3, 94.4, 94.5],
  },
];

export const TOTALS = {
  total: 18420,
  resolved: 17650,
  pending: 770,
  matched: 16634,
  overridden: 1016,
  buckets: { [-2]: 105, [-1]: 392, [1]: 441, [2]: 78 } as Record<-2 | -1 | 1 | 2, number>,
  matchRate: 94.2, // 16634 / 17650 = 94.238...%
};

// 14-day trend for the hero sparkline, ending at the current 94.2% rate.
export const MATCH_RATE_TREND_14D = [
  92.8, 93.0, 93.1, 92.9, 93.4, 93.6, 93.5, 93.8, 94.0, 93.9, 94.1, 94.0, 94.3, 94.2,
];

// ---------------------------------------------------------------------------
// Review queue — a sample of the 770 items still awaiting QA (status counts
// here are illustrative of that pool, not the full 770). Deterministic dates
// are plain string literals, never `new Date()`.
// ---------------------------------------------------------------------------

export type QueueStatusId = "pending" | "escalated" | "disputed";

export interface QueueItem {
  id: string;
  itemName: string;
  categoryId: CategoryId;
  seller: { name: string; avatarId: string };
  aiGrade: string;
  submitted: string; // ISO date, display-only
  slaHours: number; // negative = hours over SLA, positive = hours remaining
  status: QueueStatusId;
}

const SELLER_MINA = { name: "Mina Oh", avatarId: "1544005313-94ddf0286df2" };
const SELLER_DANIEL = { name: "Daniel Reyes", avatarId: "1507003211169-0a1dd7228f2d" };
const SELLER_PRIYA = { name: "Priya Nandan", avatarId: "1534528741775-53994a69daeb" };

export const REVIEW_QUEUE: QueueItem[] = [
  { id: "RPK-48213", itemName: "iPhone 13 Pro 256GB", categoryId: "electronics", seller: SELLER_MINA, aiGrade: "A-", submitted: "2026-12-17", slaHours: -4, status: "escalated" },
  { id: "RPK-48227", itemName: "Leather tote bag", categoryId: "bags", seller: SELLER_DANIEL, aiGrade: "B+", submitted: "2026-12-17", slaHours: 2, status: "pending" },
  { id: "RPK-48235", itemName: "Automatic dress watch", categoryId: "watches", seller: SELLER_PRIYA, aiGrade: "A", submitted: "2026-12-18", slaHours: 6, status: "pending" },
  { id: "RPK-48241", itemName: "Down jacket, men's L", categoryId: "apparel", seller: SELLER_MINA, aiGrade: "B", submitted: "2026-12-16", slaHours: -9, status: "disputed" },
  { id: "RPK-48256", itemName: "Noise-cancelling headphones", categoryId: "electronics", seller: SELLER_DANIEL, aiGrade: "A-", submitted: "2026-12-18", slaHours: 11, status: "pending" },
  { id: "RPK-48260", itemName: "Signature crossbody bag", categoryId: "bags", seller: SELLER_PRIYA, aiGrade: "B+", submitted: "2026-12-17", slaHours: 1, status: "escalated" },
  { id: "RPK-48268", itemName: "Denim jacket, women's M", categoryId: "apparel", seller: SELLER_MINA, aiGrade: "C+", submitted: "2026-12-18", slaHours: 14, status: "pending" },
  { id: "RPK-48271", itemName: "13-inch laptop, 2022", categoryId: "electronics", seller: SELLER_DANIEL, aiGrade: "A", submitted: "2026-12-15", slaHours: -18, status: "disputed" },
  { id: "RPK-48279", itemName: "Tennis-link bracelet", categoryId: "watches", seller: SELLER_PRIYA, aiGrade: "A-", submitted: "2026-12-18", slaHours: 9, status: "pending" },
];

// The item furthest past its SLA — what the topbar's "Review next escalation"
// primary action jumps to. Folded from REVIEW_QUEUE by hand (min slaHours),
// checked against the array above rather than computed with a live sort, so
// it stays a stable, reviewable constant: RPK-48271 at -18h is the worst.
export const NEXT_ESCALATION_ID = "RPK-48271";
export const DEFAULT_PINNED_ID = "RPK-48213";

export const NOTIFICATIONS = [
  { id: "n1", text: "RPK-48271 is 18h past its review SLA", tone: "disputed" as const },
  { id: "n2", text: "RPK-48241 is 9h past its review SLA", tone: "disputed" as const },
  { id: "n3", text: "2 items entered escalation in the last hour", tone: "escalated" as const },
];

export function categoryOf(id: CategoryId): CategoryRow {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

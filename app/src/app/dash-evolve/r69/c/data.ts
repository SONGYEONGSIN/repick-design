// Tideline — content calendar & publishing queue for the "Birchwood Coffee Co." marketing
// workspace. Every figure on this route is derived at module load from the literal
// `CONTENT_ITEMS` array below by plain filter/reduce — nothing is a second, independently typed
// number, so the KPI tiles, the channel-mix bars and the published-trend sparkline all reconcile
// back to the same 42 rows by construction. No `Math.random`, no `Date.now`, no bare `new Date()`:
// the one place a `Date` is constructed, it is always given explicit (year, month, day) literals,
// which is deterministic across server render and client hydration (both read back the same
// calendar fields they were constructed with, regardless of each runtime's own timezone).

import {
  Briefcase,
  Camera,
  FileText,
  Mail,
  Music2,
  type LucideIcon,
} from "lucide-react";

export type ChannelId = "instagram" | "blog" | "newsletter" | "linkedin" | "tiktok";
export type StageId = "idea" | "draft" | "review" | "scheduled" | "published";

export interface ContentItem {
  id: string;
  title: string;
  channel: ChannelId;
  stage: StageId;
  /** Day of month, November 2026 — the only month this preview models. */
  day: number;
  authorId: string;
}

export interface Author {
  id: string;
  name: string;
  role: string;
  photoId: string;
}

export const CALENDAR_YEAR = 2026;
export const CALENDAR_MONTH_INDEX = 10; // November
export const CALENDAR_MONTH_LABEL = "November 2026";
export const TODAY_DAY = 29;

export const AUTHORS: Author[] = [
  { id: "a1", name: "Nora Picard", role: "Content lead", photoId: "1494790108377-be9c29b29330" },
  { id: "a2", name: "Theo Marchetti", role: "Social media manager", photoId: "1507003211169-0a1dd7228f2d" },
  { id: "a3", name: "Ines Dubois", role: "Copywriter", photoId: "1544005313-94ddf0286df2" },
  { id: "a4", name: "Sam Okafor", role: "Video producer", photoId: "1500648767791-00dcc994a43e" },
];

export function authorById(id: string): Author {
  return AUTHORS.find((a) => a.id === id) ?? AUTHORS[0];
}

export const CHANNEL_META: Record<ChannelId, { label: string; icon: LucideIcon }> = {
  instagram: { label: "Instagram", icon: Camera },
  blog: { label: "Blog", icon: FileText },
  newsletter: { label: "Newsletter", icon: Mail },
  linkedin: { label: "LinkedIn", icon: Briefcase },
  tiktok: { label: "TikTok", icon: Music2 },
};

export const CHANNEL_IDS: ChannelId[] = ["instagram", "blog", "newsletter", "linkedin", "tiktok"];

export const STAGE_META: Record<StageId, { label: string; order: number }> = {
  idea: { label: "Idea", order: 0 },
  draft: { label: "Draft", order: 1 },
  review: { label: "In review", order: 2 },
  scheduled: { label: "Scheduled", order: 3 },
  published: { label: "Published", order: 4 },
};

export const STAGE_IDS: StageId[] = ["idea", "draft", "review", "scheduled", "published"];

export const CONTENT_ITEMS: ContentItem[] = [
  // Published
  { id: "c1", title: "New single-origin Ethiopia drop", channel: "instagram", stage: "published", day: 2, authorId: "a2" },
  { id: "c2", title: "Barista interview: dialing in pour-over", channel: "blog", stage: "published", day: 3, authorId: "a3" },
  { id: "c3", title: "November roast rotation announcement", channel: "newsletter", stage: "published", day: 4, authorId: "a1" },
  { id: "c4", title: "Behind the roaster: tour reel", channel: "tiktok", stage: "published", day: 5, authorId: "a4" },
  { id: "c5", title: "Partnership spotlight: Birchwood x Hearth Bakery", channel: "linkedin", stage: "published", day: 6, authorId: "a1" },
  { id: "c6", title: "Cold brew concentrate restock", channel: "instagram", stage: "published", day: 7, authorId: "a2" },
  { id: "c7", title: "Five ways to store beans fresher longer", channel: "blog", stage: "published", day: 9, authorId: "a3" },
  { id: "c8", title: "Loyalty program point multiplier weekend", channel: "newsletter", stage: "published", day: 10, authorId: "a1" },
  { id: "c9", title: "Latte art class recap", channel: "tiktok", stage: "published", day: 11, authorId: "a4" },
  { id: "c10", title: "Hiring: wholesale account manager", channel: "linkedin", stage: "published", day: 12, authorId: "a1" },
  { id: "c11", title: "Guatemala Huehuetenango tasting notes", channel: "instagram", stage: "published", day: 13, authorId: "a2" },
  { id: "c12", title: "Subscription box unboxing", channel: "tiktok", stage: "published", day: 14, authorId: "a4" },
  { id: "c13", title: "Why we switched to compostable bags", channel: "blog", stage: "published", day: 16, authorId: "a3" },
  { id: "c14", title: "Thanksgiving blend pre-order open", channel: "newsletter", stage: "published", day: 17, authorId: "a1" },
  { id: "c15", title: "Customer photo roundup", channel: "instagram", stage: "published", day: 18, authorId: "a2" },
  { id: "c16", title: "Wholesale partner: Fernwood Hotel Group", channel: "linkedin", stage: "published", day: 19, authorId: "a1" },
  { id: "c17", title: "Decaf myths, busted", channel: "blog", stage: "published", day: 20, authorId: "a3" },
  { id: "c18", title: "Pop-up cafe: Riverside Market recap", channel: "instagram", stage: "published", day: 21, authorId: "a2" },
  { id: "c19", title: "Staff picks: favorite pairings", channel: "tiktok", stage: "published", day: 22, authorId: "a4" },
  { id: "c20", title: "October roast ratings recap", channel: "newsletter", stage: "published", day: 23, authorId: "a1" },

  // Draft
  { id: "c21", title: "Winter menu teaser", channel: "tiktok", stage: "draft", day: 24, authorId: "a4" },
  { id: "c22", title: "Founder letter: year in review", channel: "newsletter", stage: "draft", day: 25, authorId: "a1" },
  { id: "c23", title: "Sustainability report 2026", channel: "blog", stage: "draft", day: 15, authorId: "a3" },
  { id: "c24", title: "New merch: ceramic mug restock", channel: "instagram", stage: "draft", day: 26, authorId: "a2" },
  { id: "c25", title: "Barista certification program", channel: "linkedin", stage: "draft", day: 8, authorId: "a1" },
  { id: "c26", title: "Grinder buying guide", channel: "blog", stage: "draft", day: 27, authorId: "a3" },

  // In review
  { id: "c27", title: "Holiday gift guide", channel: "blog", stage: "review", day: 24, authorId: "a3" },
  { id: "c28", title: "12 days of Birchwood countdown", channel: "instagram", stage: "review", day: 25, authorId: "a2" },
  { id: "c29", title: "Wholesale rate card update", channel: "linkedin", stage: "review", day: 20, authorId: "a1" },
  { id: "c30", title: "Cyber week promo teaser", channel: "newsletter", stage: "review", day: 29, authorId: "a1" },
  { id: "c31", title: "Roaster maintenance shutdown notice", channel: "blog", stage: "review", day: 18, authorId: "a3" },

  // Scheduled
  { id: "c32", title: "Cyber Monday 20% off", channel: "newsletter", stage: "scheduled", day: 30, authorId: "a1" },
  { id: "c33", title: "Gift set launch reel", channel: "tiktok", stage: "scheduled", day: 28, authorId: "a4" },
  { id: "c34", title: "Holiday hours announcement", channel: "instagram", stage: "scheduled", day: 29, authorId: "a2" },
  { id: "c35", title: "December roast reveal", channel: "blog", stage: "scheduled", day: 29, authorId: "a3" },
  { id: "c36", title: "Wholesale holiday order deadline", channel: "linkedin", stage: "scheduled", day: 27, authorId: "a1" },
  { id: "c37", title: "12 days of Birchwood: day 1", channel: "instagram", stage: "scheduled", day: 30, authorId: "a2" },

  // Idea
  { id: "c38", title: "New Year reset blend concept", channel: "instagram", stage: "idea", day: 1, authorId: "a2" },
  { id: "c39", title: "Espresso machine maintenance guide", channel: "blog", stage: "idea", day: 6, authorId: "a3" },
  { id: "c40", title: "Customer loyalty survey results", channel: "newsletter", stage: "idea", day: 13, authorId: "a1" },
  { id: "c41", title: "Latte art competition recap idea", channel: "tiktok", stage: "idea", day: 21, authorId: "a4" },
  { id: "c42", title: "2027 roast calendar teaser", channel: "linkedin", stage: "idea", day: 29, authorId: "a1" },
];

export function itemsByDay(day: number): ContentItem[] {
  return CONTENT_ITEMS.filter((i) => i.day === day);
}

export function itemsByStage(stage: StageId): ContentItem[] {
  return CONTENT_ITEMS.filter((i) => i.stage === stage);
}

export function itemById(id: string): ContentItem | undefined {
  return CONTENT_ITEMS.find((i) => i.id === id);
}

export const PUBLISHED_ITEMS = itemsByStage("published");
export const REVIEW_ITEMS = itemsByStage("review");
export const SCHEDULED_ITEMS = itemsByStage("scheduled");
export const DRAFT_ITEMS = itemsByStage("draft");
export const IDEA_ITEMS = itemsByStage("idea");

export const SCHEDULED_THIS_WEEK = SCHEDULED_ITEMS.filter((i) => i.day >= 23 && i.day <= TODAY_DAY).length;
export const IN_REVIEW_COUNT = REVIEW_ITEMS.length;
export const OVERDUE_REVIEW_COUNT = REVIEW_ITEMS.filter((i) => i.day < TODAY_DAY).length;
export const PUBLISHED_THIS_MONTH = PUBLISHED_ITEMS.length;

// Trailing weekly buckets across the modeled month, used by the published-trend sparkline. Built
// from the same `PUBLISHED_ITEMS` the KPI tile counts, so the sparkline's last point always equals
// a slice of the same total.
const WEEK_RANGES: Array<[number, number]> = [
  [1, 7],
  [8, 14],
  [15, 21],
  [22, 28],
  [29, 30],
];
export const PUBLISHED_WEEKLY_TREND = WEEK_RANGES.map(
  ([lo, hi]) => PUBLISHED_ITEMS.filter((i) => i.day >= lo && i.day <= hi).length,
);

export interface ChannelStats {
  id: ChannelId;
  total: number;
  published: number;
  scheduled: number;
}

export function channelStats(id: ChannelId): ChannelStats {
  const items = CONTENT_ITEMS.filter((i) => i.channel === id);
  return {
    id,
    total: items.length,
    published: items.filter((i) => i.stage === "published").length,
    scheduled: items.filter((i) => i.stage === "scheduled").length,
  };
}

export const CHANNEL_STATS: ChannelStats[] = CHANNEL_IDS.map(channelStats);
export const CHANNEL_MAX_TOTAL = Math.max(...CHANNEL_STATS.map((c) => c.total));

// Calendar month grid — computed once from explicit (year, month, day) literals, never a bare
// `new Date()`. Leading/trailing cells from October/December are left as `null` and rendered as
// blank placeholders rather than muted numerals, which sidesteps the ancestor-opacity contrast
// trap entirely instead of relying on a lightened text color for "other month" days.
export const DAYS_IN_MONTH = new Date(CALENDAR_YEAR, CALENDAR_MONTH_INDEX + 1, 0).getDate();
const FIRST_WEEKDAY = new Date(CALENDAR_YEAR, CALENDAR_MONTH_INDEX, 1).getDay();

export function buildMonthGrid(): Array<number | null> {
  const cells: Array<number | null> = [];
  for (let i = 0; i < FIRST_WEEKDAY; i++) cells.push(null);
  for (let d = 1; d <= DAYS_IN_MONTH; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const FULL_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

export function formatShortDate(day: number): string {
  return SHORT_DATE_FORMATTER.format(new Date(CALENDAR_YEAR, CALENDAR_MONTH_INDEX, day));
}

export function formatFullDate(day: number): string {
  return FULL_DATE_FORMATTER.format(new Date(CALENDAR_YEAR, CALENDAR_MONTH_INDEX, day));
}

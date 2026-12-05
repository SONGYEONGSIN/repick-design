// Pure, deterministic domain data for the Byline editorial-operations console.
// No Date.now()/new Date() anywhere: "today" is a hardcoded reference string and every
// date utility below works on plain "YYYY-MM-DD" strings, which sort correctly with `<`/`>`.

export type Channel = "blog" | "newsletter" | "social" | "video";
export type BacklogStage = "idea" | "writing" | "review";
export type Stage = BacklogStage | "scheduled" | "published";

export interface ContentItem {
  id: string;
  title: string;
  channel: Channel;
  owner: string;
  stage: Stage;
  /** "YYYY-MM-DD", or null while the item lives in the backlog rail (no publish date yet). */
  date: string | null;
}

export const OWNERS = ["Alex Turner", "Priya Nair", "Sam Okafor", "Dana Whitfield"] as const;

export const CHANNELS: Channel[] = ["blog", "newsletter", "social", "video"];

export const CHANNEL_LABEL: Record<Channel, string> = {
  blog: "Blog",
  newsletter: "Newsletter",
  social: "Social",
  video: "Video",
};

export const BACKLOG_STAGES: BacklogStage[] = ["idea", "writing", "review"];

export const STAGE_LABEL: Record<Stage, string> = {
  idea: "Idea",
  writing: "Writing",
  review: "Review",
  scheduled: "Scheduled",
  published: "Published",
};

function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

const DEC_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const JAN_DAYS = [1, 2, 3, 4];

/** 35 cells, 5 full weeks. Dec 1 2025 falls on a Monday, so the grid needs no leading padding. */
export const CALENDAR_DAYS: string[] = [
  ...DEC_DAYS.map((d) => `2025-12-${pad(d)}`),
  ...JAN_DAYS.map((d) => `2026-01-${pad(d)}`),
];

export const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export interface WeekMeta {
  label: string;
  days: string[];
}

export const WEEKS: WeekMeta[] = [
  { label: "Dec 1–7", days: CALENDAR_DAYS.slice(0, 7) },
  { label: "Dec 8–14", days: CALENDAR_DAYS.slice(7, 14) },
  { label: "Dec 15–21", days: CALENDAR_DAYS.slice(14, 21) },
  { label: "Dec 22–28", days: CALENDAR_DAYS.slice(21, 28) },
  { label: "Dec 29 – Jan 4", days: CALENDAR_DAYS.slice(28, 35) },
];

export const TODAY = "2025-12-10";
export const CURRENT_WEEK_INDEX = 1;
export const CURRENT_WEEK_DAYS = WEEKS[CURRENT_WEEK_INDEX].days;

export function dayNumber(date: string): number {
  return Number(date.slice(8, 10));
}

export function monthShort(date: string): string {
  return date.slice(0, 7) === "2025-12" ? "Dec" : "Jan";
}

export function weekdayLabel(date: string): string {
  const idx = CALENDAR_DAYS.indexOf(date);
  return WEEKDAY_LABELS[idx % 7];
}

export function formatDayHeading(date: string): string {
  return `${weekdayLabel(date)}, ${monthShort(date)} ${dayNumber(date)}`;
}

export function isToday(date: string): boolean {
  return date === TODAY;
}

export function isPast(date: string): boolean {
  return date < TODAY;
}

export function isOverdue(item: ContentItem): boolean {
  return item.stage === "scheduled" && item.date !== null && item.date < TODAY;
}

/**
 * Deterministic "next open slot" for the keyboard-only Advance action: the first calendar day
 * on or after TODAY that doesn't already carry 3+ scheduled/published posts. Pure function of
 * the current item list and the fixed calendar — never touches a clock.
 */
export function nextAvailableSlot(items: ContentItem[]): string {
  for (const date of CALENDAR_DAYS) {
    if (date < TODAY) continue;
    const load = items.filter(
      (it) => it.date === date && (it.stage === "scheduled" || it.stage === "published")
    ).length;
    if (load < 3) return date;
  }
  return CALENDAR_DAYS[CALENDAR_DAYS.length - 1];
}

let seq = 0;
function id(prefix: string): string {
  seq += 1;
  return `${prefix}-${pad(seq)}`;
}

export const SEED_ITEMS: ContentItem[] = [
  // --- already on the calendar ---
  { id: id("ct"), title: "Year-end tax checklist", channel: "blog", owner: "Alex Turner", stage: "published", date: "2025-12-01" },
  { id: id("ct"), title: "Product roadmap AMA recap", channel: "video", owner: "Priya Nair", stage: "published", date: "2025-12-02" },
  { id: id("ct"), title: "Customer spotlight: Nimbus Co", channel: "social", owner: "Sam Okafor", stage: "published", date: "2025-12-03" },
  { id: id("ct"), title: "Billing API v2 migration guide", channel: "blog", owner: "Dana Whitfield", stage: "published", date: "2025-12-04" },
  { id: id("ct"), title: "Weekly digest #48", channel: "newsletter", owner: "Alex Turner", stage: "published", date: "2025-12-05" },
  { id: id("ct"), title: "Holiday hiring push", channel: "social", owner: "Sam Okafor", stage: "scheduled", date: "2025-12-05" },
  { id: id("ct"), title: "Design system 2.0 teaser", channel: "video", owner: "Priya Nair", stage: "published", date: "2025-12-08" },
  { id: id("ct"), title: "Partner integration: Fluxly", channel: "blog", owner: "Dana Whitfield", stage: "published", date: "2025-12-09" },
  { id: id("ct"), title: "Support macro cleanup tips", channel: "newsletter", owner: "Sam Okafor", stage: "scheduled", date: "2025-12-09" },
  { id: id("ct"), title: "December product update", channel: "newsletter", owner: "Alex Turner", stage: "scheduled", date: "2025-12-10" },
  { id: id("ct"), title: "Office hours livestream", channel: "video", owner: "Priya Nair", stage: "scheduled", date: "2025-12-10" },
  { id: id("ct"), title: "Customer onboarding revamp", channel: "blog", owner: "Dana Whitfield", stage: "scheduled", date: "2025-12-11" },
  { id: id("ct"), title: "Weekly digest #49", channel: "newsletter", owner: "Alex Turner", stage: "scheduled", date: "2025-12-12" },
  { id: id("ct"), title: "Behind the scenes: support team", channel: "social", owner: "Sam Okafor", stage: "scheduled", date: "2025-12-13" },
  { id: id("ct"), title: "Year in review teaser", channel: "video", owner: "Priya Nair", stage: "scheduled", date: "2025-12-14" },
  { id: id("ct"), title: "Pricing page refresh announcement", channel: "blog", owner: "Dana Whitfield", stage: "scheduled", date: "2025-12-16" },
  { id: id("ct"), title: "Weekly digest #50", channel: "newsletter", owner: "Alex Turner", stage: "scheduled", date: "2025-12-18" },
  { id: id("ct"), title: "Customer webinar: scaling support", channel: "video", owner: "Priya Nair", stage: "scheduled", date: "2025-12-19" },
  { id: id("ct"), title: "Gift guide for remote teams", channel: "social", owner: "Sam Okafor", stage: "scheduled", date: "2025-12-20" },
  { id: id("ct"), title: "Holiday support hours", channel: "newsletter", owner: "Alex Turner", stage: "scheduled", date: "2025-12-23" },
  { id: id("ct"), title: "2025 in numbers", channel: "blog", owner: "Dana Whitfield", stage: "scheduled", date: "2025-12-30" },
  { id: id("ct"), title: "New year, new workflows", channel: "newsletter", owner: "Alex Turner", stage: "scheduled", date: "2026-01-02" },

  // --- backlog rail: idea / writing / review, no date yet ---
  { id: id("bl"), title: "AI writing assistant explainer", channel: "blog", owner: "Dana Whitfield", stage: "idea", date: null },
  { id: id("bl"), title: "Customer churn deep-dive", channel: "video", owner: "Priya Nair", stage: "idea", date: null },
  { id: id("bl"), title: "Remote work culture survey results", channel: "social", owner: "Sam Okafor", stage: "idea", date: null },
  { id: id("bl"), title: "API rate-limit changes FAQ", channel: "blog", owner: "Dana Whitfield", stage: "writing", date: null },
  { id: id("bl"), title: "Weekly digest #51 draft", channel: "newsletter", owner: "Alex Turner", stage: "writing", date: null },
  { id: id("bl"), title: "Feature teaser: smart scheduling", channel: "video", owner: "Priya Nair", stage: "writing", date: null },
  { id: id("bl"), title: "Security incident postmortem", channel: "blog", owner: "Dana Whitfield", stage: "review", date: null },
  { id: id("bl"), title: "Q4 customer stories roundup", channel: "social", owner: "Sam Okafor", stage: "review", date: null },
];

export function makeDraftId(n: number): string {
  return `nd-${pad(n)}`;
}

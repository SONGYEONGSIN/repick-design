/**
 * Tideline — the shared delivery calendar & board for creative-studio ops teams.
 *
 * All data below is deterministic: a seeded integer LCG (no `Math.random`, no `Date.now()`, no
 * argument-less `new Date()`) keyed off the day-of-month, so the same route always renders the same
 * schedule. Every `new Date(y, m, d)` call below passes explicit arguments — that is not the banned
 * pattern, it never reads the real wall clock. `ANCHOR_DATE` is the single fixed "today" the whole
 * page reasons from; nothing here ever asks the browser what day it actually is.
 *
 * Reconciliation: deliverables are generated first; every rollup (weekday totals, status totals,
 * discipline totals, assignee load) is *derived* by filtering/summing that one list, so subtotals
 * always add back up to the total shown elsewhere on the page.
 */

export type Discipline = "design" | "dev" | "copy" | "video" | "strategy";
export type Status = "backlog" | "inProgress" | "review" | "shipped";

export interface Client {
  id: string;
  name: string;
}

export interface Assignee {
  id: string;
  name: string;
  initials: string;
  discipline: Discipline;
}

export interface Deliverable {
  id: string;
  title: string;
  clientId: string;
  discipline: Discipline;
  status: Status;
  dueDate: string; // "2026-12-11"
  assigneeId: string;
  estHours: number;
}

export const ANCHOR_DATE = "2026-12-11";
const ANCHOR_YEAR = 2026;
const ANCHOR_MONTH0 = 11; // December, 0-based
const ANCHOR_DAY = 11;

export const MONTH_LABEL = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(
  new Date(ANCHOR_YEAR, ANCHOR_MONTH0, 1)
);

// ---------------------------------------------------------------------------------------
// Fixed reference data
// ---------------------------------------------------------------------------------------

export const CLIENTS: Client[] = [
  { id: "lumen", name: "Lumen Robotics" },
  { id: "northwind", name: "Northwind Outfitters" },
  { id: "cobalt", name: "Cobalt Finance" },
  { id: "haven", name: "Haven & Co." },
  { id: "pulsewave", name: "Pulsewave Media" },
  { id: "arcadia", name: "Arcadia Health" },
];

export function clientName(clientId: string): string {
  return CLIENTS.find((c) => c.id === clientId)?.name ?? "Unknown client";
}

export const DISCIPLINE_ORDER: Discipline[] = ["design", "dev", "copy", "video", "strategy"];

export const DISCIPLINE_META: Record<Discipline, { label: string; dotClass: string }> = {
  design: { label: "Design", dotClass: "bg-violet-400" },
  dev: { label: "Dev", dotClass: "bg-blue-400" },
  copy: { label: "Copy", dotClass: "bg-amber-400" },
  video: { label: "Video", dotClass: "bg-rose-400" },
  strategy: { label: "Strategy", dotClass: "bg-lime-400" },
};

export const STATUS_ORDER: Status[] = ["backlog", "inProgress", "review", "shipped"];

export const STATUS_META: Record<Status, { label: string; badgeClass: string }> = {
  backlog: { label: "Backlog", badgeClass: "border-white/10 bg-white/5 text-zinc-300" },
  inProgress: { label: "In progress", badgeClass: "border-sky-500/25 bg-sky-500/10 text-sky-300" },
  review: { label: "Review", badgeClass: "border-amber-500/25 bg-amber-500/10 text-amber-300" },
  shipped: { label: "Shipped", badgeClass: "border-teal-500/25 bg-teal-500/10 text-teal-300" },
};

export const ASSIGNEES: Assignee[] = [
  { id: "priya", name: "Priya Shah", initials: "PS", discipline: "design" },
  { id: "marcus", name: "Marcus Webb", initials: "MW", discipline: "dev" },
  { id: "elena", name: "Elena Cho", initials: "EC", discipline: "copy" },
  { id: "noah", name: "Noah Kim", initials: "NK", discipline: "video" },
  { id: "sofia", name: "Sofia Reyes", initials: "SR", discipline: "strategy" },
];

export function assigneeFor(discipline: Discipline): Assignee {
  // Non-null by construction: ASSIGNEES has exactly one row per DISCIPLINE_ORDER entry.
  return ASSIGNEES.find((a) => a.discipline === discipline) as Assignee;
}

export function assigneeById(id: string): Assignee | undefined {
  return ASSIGNEES.find((a) => a.id === id);
}

const TITLES: Record<Discipline, string[]> = {
  design: [
    "Homepage hero redesign",
    "Icon set refresh",
    "Onboarding flow wireframes",
    "Dashboard visual QA",
    "Brand color audit",
    "Mobile nav restyle",
  ],
  dev: [
    "API rate-limit fix",
    "Checkout flow refactor",
    "Auth session bugfix",
    "Webhook retry logic",
    "Search index migration",
    "Mobile build pipeline",
  ],
  copy: [
    "Q4 newsletter draft",
    "Landing page copy pass",
    "Help-center article rewrite",
    "Release notes draft",
    "Onboarding email series",
    "Case study write-up",
  ],
  video: [
    "Product demo cut",
    "Client testimonial edit",
    "Social teaser render",
    "Conference recap edit",
    "Explainer storyboard",
    "Ad variant cutdown",
  ],
  strategy: [
    "Quarterly roadmap review",
    "Client renewal brief",
    "Competitive scan",
    "Pricing workshop prep",
    "Account growth plan",
    "Brand positioning memo",
  ],
};

const HOURS_POOL = [2, 3, 4, 6, 8];

// ---------------------------------------------------------------------------------------
// Deterministic RNG (integer LCG — stable across server/client, no float-transcendental risk)
// ---------------------------------------------------------------------------------------

function makeRng(seed: number) {
  let s = (((seed % 233280) + 233280) % 233280) || 1;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function toISO(y: number, m0: number, d: number): string {
  return `${y}-${pad2(m0 + 1)}-${pad2(d)}`;
}

function statusForDiff(diffDays: number, roll: number): Status {
  if (diffDays < -2) return roll < 0.85 ? "shipped" : "review";
  if (diffDays < 0) return roll < 0.6 ? "shipped" : "review";
  if (diffDays === 0) return roll < 0.5 ? "review" : "inProgress";
  if (diffDays <= 4) return roll < 0.55 ? "inProgress" : "review";
  return roll < 0.6 ? "backlog" : "inProgress";
}

const DAYS_IN_MONTH = new Date(ANCHOR_YEAR, ANCHOR_MONTH0 + 1, 0).getDate();

function buildBaseItems(): Deliverable[] {
  const items: Deliverable[] = [];
  for (let d = 1; d <= DAYS_IN_MONTH; d++) {
    const date = toISO(ANCHOR_YEAR, ANCHOR_MONTH0, d);
    const rng = makeRng(d * 7919 + 13);
    const countRoll = rng();
    const count = countRoll < 0.22 ? 0 : countRoll < 0.78 ? 1 : 2;
    for (let i = 0; i < count; i++) {
      const discipline = DISCIPLINE_ORDER[Math.floor(rng() * DISCIPLINE_ORDER.length)];
      const titles = TITLES[discipline];
      const title = titles[Math.floor(rng() * titles.length)];
      const client = CLIENTS[Math.floor(rng() * CLIENTS.length)];
      const estHours = HOURS_POOL[Math.floor(rng() * HOURS_POOL.length)];
      const diffDays = d - ANCHOR_DAY;
      const status = statusForDiff(diffDays, rng());
      items.push({
        id: `${date}-${i}`,
        title,
        clientId: client.id,
        discipline,
        status,
        dueDate: date,
        assigneeId: assigneeFor(discipline).id,
        estHours,
      });
    }
  }
  return items;
}

export const BASE_ITEMS: Deliverable[] = buildBaseItems();

/** Added to the schedule only while the topbar's "New deliverable" draft toggle is on. */
export const DRAFT_ITEM: Deliverable = {
  id: "draft-1",
  title: "New brand sprint kickoff",
  clientId: CLIENTS[0].id,
  discipline: "strategy",
  status: "backlog",
  dueDate: toISO(ANCHOR_YEAR, ANCHOR_MONTH0, 22),
  assigneeId: assigneeFor("strategy").id,
  estHours: 4,
};

// ---------------------------------------------------------------------------------------
// Month grid (Mon-first, 5 or 6 full weeks, padded with null cells outside December)
// ---------------------------------------------------------------------------------------

export interface MonthGridCell {
  date: string | null;
  day: number | null;
}

const FIRST_WEEKDAY_MON0 = (new Date(ANCHOR_YEAR, ANCHOR_MONTH0, 1).getDay() + 6) % 7;

export const MONTH_GRID: MonthGridCell[] = (() => {
  const cells: MonthGridCell[] = [];
  for (let i = 0; i < FIRST_WEEKDAY_MON0; i++) cells.push({ date: null, day: null });
  for (let d = 1; d <= DAYS_IN_MONTH; d++) cells.push({ date: toISO(ANCHOR_YEAR, ANCHOR_MONTH0, d), day: d });
  while (cells.length % 7 !== 0) cells.push({ date: null, day: null });
  return cells;
})();

export const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function weekdayOfDate(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return (new Date(y, m - 1, d).getDay() + 6) % 7; // 0=Mon..6=Sun
}

/** Trailing 7 calendar days ending at the anchor date, oldest first — all within December, so no
 *  month-boundary arithmetic is needed. */
export const TRAILING_WEEK_DATES: string[] = Array.from({ length: 7 }, (_, i) =>
  toISO(ANCHOR_YEAR, ANCHOR_MONTH0, ANCHOR_DAY - 6 + i)
);

// ---------------------------------------------------------------------------------------
// Pure derivations — every caller passes in whichever item list is currently in scope
// (base, base+draft, or filtered), so these never go stale relative to page state.
// ---------------------------------------------------------------------------------------

export function itemsForDate(items: Deliverable[], date: string): Deliverable[] {
  return items.filter((it) => it.dueDate === date);
}

export function itemsForStatus(items: Deliverable[], status: Status): Deliverable[] {
  return items.filter((it) => it.status === status);
}

/** Counts by weekday (index 0=Mon..6=Sun) — sums to `items.length`. */
export function weekdayTotals(items: Deliverable[]): number[] {
  const totals = [0, 0, 0, 0, 0, 0, 0];
  for (const it of items) totals[weekdayOfDate(it.dueDate)]++;
  return totals;
}

/** Counts by status — sums to `items.length`. */
export function statusTotals(items: Deliverable[]): Record<Status, number> {
  const totals: Record<Status, number> = { backlog: 0, inProgress: 0, review: 0, shipped: 0 };
  for (const it of items) totals[it.status]++;
  return totals;
}

/** Counts by discipline — sums to `items.length`. */
export function disciplineTotals(items: Deliverable[]): Record<Discipline, number> {
  const totals: Record<Discipline, number> = { design: 0, dev: 0, copy: 0, video: 0, strategy: 0 };
  for (const it of items) totals[it.discipline]++;
  return totals;
}

/** Hours assigned to one assignee across the trailing week, oldest-first, plus the week's total. */
export function assigneeWeeklyLoad(items: Deliverable[], assigneeId: string): { series: number[]; total: number } {
  const series = TRAILING_WEEK_DATES.map((date) =>
    items.filter((it) => it.assigneeId === assigneeId && it.dueDate === date).reduce((sum, it) => sum + it.estHours, 0)
  );
  return { series, total: series.reduce((a, b) => a + b, 0) };
}

// ---------------------------------------------------------------------------------------
// Formatters
// ---------------------------------------------------------------------------------------

const dateLongFmt = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });
const dateShortFmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });
const hoursFmt = new Intl.NumberFormat("en-US", { style: "unit", unit: "hour", unitDisplay: "short" });

function parseISO(date: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function fmtDateLong(date: string): string {
  return dateLongFmt.format(parseISO(date));
}

export function fmtDateShort(date: string): string {
  return dateShortFmt.format(parseISO(date));
}

export function fmtHours(v: number): string {
  return hoursFmt.format(v);
}

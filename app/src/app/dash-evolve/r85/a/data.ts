// Deterministic domain data for Benchlight — repick's processing-ops capacity console.
// Fixed month: October 2026. No Date.now()/new Date()/Math.random anywhere in this file —
// weekday indices and the leading out-of-month cells below are hardcoded lookup values,
// and every per-day number is a literal written by hand (or derived from literals via plain
// arithmetic), so the calendar renders identically on every machine and every run.

export type Stage = "intake" | "auth" | "grading" | "photo";

export const STAGES: Stage[] = ["intake", "auth", "grading", "photo"];

export const STAGE_META: Record<Stage, { label: string; short: string }> = {
  intake: { label: "Intake", short: "IN" },
  auth: { label: "Authentication", short: "AU" },
  grading: { label: "Grading", short: "GR" },
  photo: { label: "Photography", short: "PH" },
};

export type Status = "under" | "balanced" | "over" | "closed";

export const STATUS_META: Record<Status, { label: string }> = {
  under: { label: "Understaffed" },
  balanced: { label: "On target" },
  over: { label: "Overstaffed" },
  closed: { label: "Low-volume day" },
};

/** scheduled/target thresholds shared by both the whole-day badge and the per-stage badge. */
export function computeStatus(scheduled: number, target: number): Status {
  if (target === 0) return scheduled === 0 ? "closed" : "over";
  const ratio = scheduled / target;
  if (ratio < 0.9) return "under";
  if (ratio > 1.15) return "over";
  return "balanced";
}

export interface DayPlan {
  /** 1-31, October 2026 */
  date: number;
  /** 0 = Sun .. 6 = Sat, hardcoded per date below, never computed from a live Date */
  weekday: number;
  scheduled: Record<Stage, number>;
  target: Record<Stage, number>;
  note: string;
}

const WEEKDAY_TARGET: Record<Stage, number> = { intake: 4, auth: 3, grading: 5, photo: 4 };
const SATURDAY_TARGET: Record<Stage, number> = { intake: 2, auth: 2, grading: 3, photo: 2 };
const SUNDAY_TARGET: Record<Stage, number> = { intake: 1, auth: 0, grading: 1, photo: 1 };

function targetFor(weekday: number): Record<Stage, number> {
  if (weekday === 0) return SUNDAY_TARGET;
  if (weekday === 6) return SATURDAY_TARGET;
  return WEEKDAY_TARGET;
}

// date, weekday, [intake, auth, grading, photo] scheduled, note
const RAW: Array<[number, number, [number, number, number, number], string]> = [
  [1, 4, [4, 3, 4, 4], "Grading bench one short after a late swap."],
  [2, 5, [4, 3, 5, 3], "Photo booth B offline for cleaning in the afternoon."],
  [3, 6, [2, 2, 3, 1], "Weekend skeleton crew; photo covered by one grader."],
  [4, 0, [1, 0, 1, 0], "Sunday low-volume slot; no authentication shift booked."],
  [5, 1, [4, 3, 5, 4], "Full bench, standard Monday staffing."],
  [6, 2, [5, 3, 5, 5], "Extra intake + photo hand brought in ahead of Fall Drop."],
  [7, 3, [4, 2, 4, 4], "One authenticator on approved PTO."],
  [8, 4, [4, 3, 5, 4], "Full bench, standard Thursday staffing."],
  [9, 5, [4, 3, 6, 5], "Grading pulled an extra pair to clear Monday's backlog."],
  [10, 6, [2, 2, 2, 2], "Weekend crew down one grader."],
  [11, 0, [1, 0, 1, 1], "Sunday low-volume slot, fully covered."],
  [12, 1, [6, 4, 7, 3], "Fall Drop surge week opens — intake and grading staffed up, photo lagging."],
  [13, 2, [6, 4, 6, 3], "Fall Drop day 2 — photo booth still short against the intake volume."],
  [14, 3, [5, 4, 6, 3], "Fall Drop day 3 — one photo hand out sick, backlog building."],
  [15, 4, [5, 3, 5, 2], "Fall Drop day 4 — photography down to two against a target of four."],
  [16, 5, [4, 3, 5, 2], "Fall Drop day 5 — photo queue now the binding constraint for the week."],
  [17, 6, [3, 2, 3, 2], "Weekend catch-up shift added to work the photo backlog."],
  [18, 0, [1, 1, 1, 1], "Sunday low-volume slot; extra authenticator kept on for backlog."],
  [19, 1, [4, 3, 5, 4], "Bench back to standard levels, backlog cleared over the weekend."],
  [20, 2, [4, 3, 5, 4], "Full bench, standard Tuesday staffing."],
  [21, 3, [4, 3, 5, 4], "Full bench, standard Wednesday staffing."],
  [22, 4, [4, 3, 5, 4], "Full bench, standard Thursday staffing."],
  [23, 5, [3, 3, 4, 4], "Two intake clerks out with the same seasonal flu."],
  [24, 6, [2, 2, 3, 2], "Weekend crew at full strength."],
  [25, 0, [1, 0, 1, 1], "Sunday low-volume slot, fully covered."],
  [26, 1, [2, 1, 2, 2], "Company all-hands offsite — bench held to a minimal on-call crew."],
  [27, 2, [4, 3, 5, 4], "Bench back to full strength the day after the offsite."],
  [28, 3, [4, 3, 6, 4], "Grading added a floater to absorb the post-offsite queue."],
  [29, 4, [5, 3, 5, 5], "Month-end push begins; intake and photo both staffed above target."],
  [30, 5, [5, 4, 6, 5], "Month-end push continues — heaviest staffed day of the month."],
  [31, 6, [2, 2, 2, 1], "Half-day Saturday ahead of the team's Halloween event."],
];

export const DAYS: DayPlan[] = RAW.map(([date, weekday, counts, note]) => {
  const target = targetFor(weekday);
  const scheduled: Record<Stage, number> = {
    intake: counts[0],
    auth: counts[1],
    grading: counts[2],
    photo: counts[3],
  };
  return { date, weekday, scheduled, target, note };
});

export function dayTotal(d: DayPlan, scope: Stage | "all" = "all"): { scheduled: number; target: number } {
  if (scope !== "all") return { scheduled: d.scheduled[scope], target: d.target[scope] };
  let scheduled = 0;
  let target = 0;
  for (const s of STAGES) {
    scheduled += d.scheduled[s];
    target += d.target[s];
  }
  return { scheduled, target };
}

export function findDay(date: number): DayPlan | undefined {
  return DAYS.find((d) => d.date === date);
}

/** Leading October-grid cells that actually belong to September 2026 (Sun 27 .. Wed 30). */
export const LEADING_PAD = [27, 28, 29, 30];

export const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// ---- Weeks, for the stat-strip sparkline -----------------------------------------------

export interface WeekSummary {
  label: string;
  range: string;
  scheduled: number;
  target: number;
}

function sumRange(from: number, to: number): { scheduled: number; target: number } {
  let scheduled = 0;
  let target = 0;
  for (const d of DAYS) {
    if (d.date >= from && d.date <= to) {
      const t = dayTotal(d);
      scheduled += t.scheduled;
      target += t.target;
    }
  }
  return { scheduled, target };
}

export const WEEKS: WeekSummary[] = [
  { label: "W1", range: "Sep 27 – Oct 3", ...sumRange(1, 3) },
  { label: "W2", range: "Oct 4 – Oct 10", ...sumRange(4, 10) },
  { label: "W3", range: "Oct 11 – Oct 17", ...sumRange(11, 17) },
  { label: "W4", range: "Oct 18 – Oct 24", ...sumRange(18, 24) },
  { label: "W5", range: "Oct 25 – Oct 31", ...sumRange(25, 31) },
];

// ---- Staff directory + deterministic roster assignment ---------------------------------

const STAFF_POOL: Record<Stage, string[]> = {
  intake: ["Mina Cho", "Derek Osei", "Priya Nair", "Jonas Vik", "Camille Durand", "Theo Park"],
  auth: ["Elena Ruiz", "Marcus Webb", "Sana Al-Farsi", "Noah Lindqvist", "Ivy Tran"],
  grading: [
    "Grace Odom",
    "Felix Baptiste",
    "Rina Sato",
    "Omar Haddad",
    "Lucas Ferreira",
    "Dana Whitfield",
    "Yusuf Demir",
  ],
  photo: ["Ava Lindstrom", "Caleb Monroe", "Simone Keller", "Priyanka Sen", "Hugo Ferreira", "Naledi Mokoena"],
};

export interface RosterRow {
  name: string;
  stage: Stage;
  shift: "Morning" | "Afternoon" | "Full day";
  hours: number;
}

const SHIFT_BY_SLOT: Array<{ shift: RosterRow["shift"]; hours: number }> = [
  { shift: "Morning", hours: 4 },
  { shift: "Afternoon", hours: 4 },
  { shift: "Full day", hours: 8 },
];

/** Deterministic, rotating pick from a fixed pool — plain modulo arithmetic, no randomness. */
export function rosterForDay(d: DayPlan): RosterRow[] {
  const rows: RosterRow[] = [];
  for (const stage of STAGES) {
    const pool = STAFF_POOL[stage];
    const count = d.scheduled[stage];
    const start = d.date % pool.length;
    for (let i = 0; i < count; i++) {
      const name = pool[(start + i) % pool.length];
      const slot = SHIFT_BY_SLOT[(d.date + i) % SHIFT_BY_SLOT.length];
      rows.push({ name, stage, shift: slot.shift, hours: slot.hours });
    }
  }
  return rows;
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// ---- Month-level rollups for the stat strip ---------------------------------------------

export const MONTH_TOTALS = DAYS.reduce(
  (acc, d) => {
    const t = dayTotal(d);
    acc.scheduled += t.scheduled;
    acc.target += t.target;
    const status = computeStatus(t.scheduled, t.target);
    if (status === "under") acc.underDays += 1;
    if (status === "over") acc.overDays += 1;
    return acc;
  },
  { scheduled: 0, target: 0, underDays: 0, overDays: 0 },
);

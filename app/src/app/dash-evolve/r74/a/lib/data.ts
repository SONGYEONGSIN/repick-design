// All data below is a deterministic literal, or derived from literals by
// plain arithmetic (buildWeekly/pacingOf). No Math.random, no Date.now, no
// `new Date()` — the "current week" marker is a fixed constant (TODAY_WEEK),
// not a reading of the real clock, so the page renders identically on every
// load and on the server and the client.
import { pacingOf, round1 } from "./format";

export type ChannelId = "paid-social" | "search" | "programmatic" | "ctv" | "influencer" | "owned";
export type FlightStatus = "live" | "scheduled" | "ended";
export type Granularity = "week" | "month";

export interface ChannelDef {
  id: ChannelId;
  label: string;
}

export const CHANNELS: ChannelDef[] = [
  { id: "paid-social", label: "Paid Social" },
  { id: "search", label: "Search" },
  { id: "programmatic", label: "Programmatic" },
  { id: "ctv", label: "Connected TV" },
  { id: "influencer", label: "Influencer" },
  { id: "owned", label: "Owned & Lifecycle" },
];

export interface WeekDef {
  index: number; // 1-12
  label: string; // short date label
}

export const WEEKS: WeekDef[] = [
  { index: 1, label: "1/5" },
  { index: 2, label: "1/12" },
  { index: 3, label: "1/19" },
  { index: 4, label: "1/26" },
  { index: 5, label: "2/2" },
  { index: 6, label: "2/9" },
  { index: 7, label: "2/16" },
  { index: 8, label: "2/23" },
  { index: 9, label: "3/2" },
  { index: 10, label: "3/9" },
  { index: 11, label: "3/16" },
  { index: 12, label: "3/23" },
];

export interface MonthDef {
  index: number; // 1-3
  label: string;
  startWeek: number;
  endWeek: number;
}

export const MONTHS: MonthDef[] = [
  { index: 1, label: "Jan", startWeek: 1, endWeek: 4 },
  { index: 2, label: "Feb", startWeek: 5, endWeek: 8 },
  { index: 3, label: "Mar", startWeek: 9, endWeek: 12 },
];

// The flighting calendar's "today" — a fixed point in the 12-week quarter,
// not a read of the real clock. Week 6 (2/9) sits inside several flights'
// active ranges, which is what makes some rows "live" and others
// "scheduled"/"ended" below.
export const TODAY_WEEK = 6;

export function monthOfWeek(week: number): number {
  return Math.ceil(week / 4);
}

export interface WeeklyPoint {
  week: number;
  amount: number;
}

// Splits `spent` evenly across the flight's weeks, folding the rounding
// remainder into the final week so the parts always sum back to the total —
// pure arithmetic, deterministic for a given (start, end, spent) triple.
function buildWeekly(weekStart: number, weekEnd: number, spent: number): WeeklyPoint[] {
  const weeks = weekEnd - weekStart + 1;
  const base = Math.floor(spent / weeks);
  const remainder = spent - base * weeks;
  const points: WeeklyPoint[] = [];
  for (let i = 0; i < weeks; i++) {
    points.push({ week: weekStart + i, amount: i === weeks - 1 ? base + remainder : base });
  }
  return points;
}

export interface FlightSeed {
  id: string;
  name: string;
  channel: ChannelId;
  owner: string;
  weekStart: number;
  weekEnd: number;
  budget: number;
  spent: number;
  milestone: string;
}

export interface Flight extends FlightSeed {
  status: FlightStatus;
  pacing: number;
  weekly: WeeklyPoint[];
}

function statusOf(weekStart: number, weekEnd: number): FlightStatus {
  if (weekEnd < TODAY_WEEK) return "ended";
  if (weekStart > TODAY_WEEK) return "scheduled";
  return "live";
}

function hydrate(seed: FlightSeed): Flight {
  return {
    ...seed,
    status: statusOf(seed.weekStart, seed.weekEnd),
    pacing: pacingOf(seed.spent, seed.budget),
    weekly: buildWeekly(seed.weekStart, seed.weekEnd, seed.spent),
  };
}

const FLIGHT_SEEDS: FlightSeed[] = [
  {
    id: "f1",
    name: "New Year Push",
    channel: "paid-social",
    owner: "Mina Cho",
    weekStart: 1,
    weekEnd: 4,
    budget: 180_000,
    spent: 192_400,
    milestone: "Wrap report sent 2/2",
  },
  {
    id: "f2",
    name: "Spring Teaser",
    channel: "paid-social",
    owner: "Mina Cho",
    weekStart: 6,
    weekEnd: 10,
    budget: 220_000,
    spent: 158_000,
    milestone: "Creative refresh ships 2/16",
  },
  {
    id: "f3",
    name: "Brand Always-On",
    channel: "search",
    owner: "Theo Park",
    weekStart: 1,
    weekEnd: 12,
    budget: 360_000,
    spent: 201_000,
    milestone: "Mid-quarter bid review 3/2",
  },
  {
    id: "f4",
    name: "Retarget Wave 1",
    channel: "programmatic",
    owner: "Priya Nair",
    weekStart: 2,
    weekEnd: 5,
    budget: 95_000,
    spent: 97_850,
    milestone: "Post-mortem due 2/12",
  },
  {
    id: "f5",
    name: "Retarget Wave 2",
    channel: "programmatic",
    owner: "Priya Nair",
    weekStart: 8,
    weekEnd: 12,
    budget: 140_000,
    spent: 8_200,
    milestone: "Creative kickoff 2/23",
  },
  {
    id: "f6",
    name: "Flagship Launch",
    channel: "ctv",
    owner: "Sam Dietrich",
    weekStart: 5,
    weekEnd: 9,
    budget: 410_000,
    spent: 288_500,
    milestone: "National cutdown airs 3/2",
  },
  {
    id: "f7",
    name: "Creator Cohort A",
    channel: "influencer",
    owner: "Wren Okafor",
    weekStart: 3,
    weekEnd: 6,
    budget: 75_000,
    spent: 79_900,
    milestone: "Final deliverables due 2/16",
  },
  {
    id: "f8",
    name: "Creator Cohort B",
    channel: "influencer",
    owner: "Wren Okafor",
    weekStart: 9,
    weekEnd: 12,
    budget: 90_000,
    spent: 0,
    milestone: "Contracts signed by 2/23",
  },
  {
    id: "f9",
    name: "Lifecycle Refresh",
    channel: "owned",
    owner: "Jules Ade",
    weekStart: 1,
    weekEnd: 12,
    budget: 40_000,
    spent: 24_600,
    milestone: "Winback segment ships 3/9",
  },
];

export const FLIGHTS: Flight[] = FLIGHT_SEEDS.map(hydrate);

const DRAFT_SEED: FlightSeed = {
  id: "f-draft",
  name: "Q2 Preview",
  channel: "programmatic",
  owner: "Mina Cho",
  weekStart: 11,
  weekEnd: 12,
  budget: 50_000,
  spent: 0,
  milestone: "Creative kickoff 3/16",
};

export const DRAFT_FLIGHT: Flight = hydrate(DRAFT_SEED);

export const TOTAL_BUDGET = FLIGHTS.reduce((sum, f) => sum + f.budget, 0);
export const TOTAL_SPENT = FLIGHTS.reduce((sum, f) => sum + f.spent, 0);
export const OVERALL_PACING = round1((TOTAL_SPENT / TOTAL_BUDGET) * 100);
export const LIVE_COUNT = FLIGHTS.filter((f) => f.status === "live").length;
export const AT_RISK_COUNT = FLIGHTS.filter((f) => f.pacing > 100).length;

export interface NotificationSeed {
  id: string;
  text: string;
  time: string;
  read: boolean;
}

export const NOTIFICATIONS: NotificationSeed[] = [
  { id: "n1", text: "Retarget Wave 1 closed 3.0% over budget", time: "1h ago", read: false },
  { id: "n2", text: "Flagship Launch crossed 70% pacing", time: "3h ago", read: false },
  { id: "n3", text: "Creator Cohort B contracts still unsigned", time: "Yesterday", read: false },
  { id: "n4", text: "Brand Always-On bid review scheduled for 3/2", time: "2 days ago", read: true },
];

export const WORKSPACES: string[] = ["Northwind Media — Global", "Northwind Media — EU", "Northwind Media — APAC"];

export const CURRENT_USER = { name: "Alix Moreno", role: "Flighting Lead", initials: "AM" };

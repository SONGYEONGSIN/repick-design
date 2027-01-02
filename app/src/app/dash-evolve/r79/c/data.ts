import { BarChart3, Building2, CalendarClock, Receipt, Radio, Users, Wrench, type LucideIcon } from "lucide-react";
import type { JobStatus, Priority } from "./tokens";

// ---------------------------------------------------------------------------
// Fixed reference "today" — Wednesday, December 16, 2026. Every date/time label
// on this route is built from this one literal, never from `new Date()` /
// `Date.now()`, so the page renders identically regardless of when it's opened.
// ---------------------------------------------------------------------------
export const REF_YEAR = 2026;
export const REF_MONTH = 11; // December (0-indexed)
export const REF_DAY = 16;

export const BRAND = { name: "Crewdeck", Icon: Radio };

export const CURRENT_USER = {
  name: "Jordan Hale",
  role: "Dispatch lead",
  email: "jordan.hale@crewdeck.io",
  avatarId: "1519244703995-f4e0f30006d5",
};

export const WORKSPACES = [
  { id: "northside", name: "Northside branch", plan: "6 technicians" },
  { id: "eastview", name: "Eastview branch", plan: "4 technicians" },
  { id: "lakefront", name: "Lakefront branch", plan: "5 technicians" },
];

export type NavItem = { id: string; label: string; Icon: LucideIcon; active?: boolean; disabled?: boolean };
export const NAV_SECTIONS: { id: string; title: string; items: NavItem[] }[] = [
  {
    id: "operations",
    title: "Operations",
    items: [
      { id: "dispatch", label: "Dispatch", Icon: CalendarClock, active: true },
      { id: "jobs", label: "Jobs", Icon: Wrench },
      { id: "technicians", label: "Technicians", Icon: Users },
      { id: "customers", label: "Customers", Icon: Building2 },
    ],
  },
  {
    id: "insight",
    title: "Insight",
    items: [
      { id: "reports", label: "Reports", Icon: BarChart3, disabled: true },
      { id: "invoicing", label: "Invoicing", Icon: Receipt, disabled: true },
    ],
  },
];

// ---------------------------------------------------------------------------
// Technicians — the schedule grid's columns, the roster list and the
// utilization chart all read this one array, so a tech's job count or
// utilization can never drift from the jobs actually assigned to them below.
// ---------------------------------------------------------------------------
export type Skill = "HVAC" | "Plumbing" | "Electrical";

export interface Technician {
  id: string;
  name: string;
  initials: string;
  skill: Skill;
  avatarId: string;
  shiftStartMin: number;
  shiftEndMin: number;
}

export const TECHNICIANS: Technician[] = [
  { id: "marcus", name: "Marcus Ibe", initials: "MI", skill: "HVAC", avatarId: "1552664730-d307ca884978", shiftStartMin: 420, shiftEndMin: 1020 },
  { id: "dana", name: "Dana Ferro", initials: "DF", skill: "Plumbing", avatarId: "1547425260-76bcadfb4f2c", shiftStartMin: 420, shiftEndMin: 1020 },
  { id: "theo", name: "Theo Walsh", initials: "TW", skill: "Electrical", avatarId: "1543076447-215ad9ba6923", shiftStartMin: 420, shiftEndMin: 1020 },
  { id: "priya", name: "Priya Sahni", initials: "PS", skill: "HVAC", avatarId: "1494790108377-be9c29b29330", shiftStartMin: 420, shiftEndMin: 1020 },
  { id: "owen", name: "Owen Kade", initials: "OK", skill: "Plumbing", avatarId: "1560243563-062bfc001d68", shiftStartMin: 420, shiftEndMin: 1020 },
  { id: "rosa", name: "Rosa Liang", initials: "RL", skill: "Electrical", avatarId: "1553062407-98eeb64c6a62", shiftStartMin: 420, shiftEndMin: 1020 },
];

export function techById(id: string | null): Technician | undefined {
  return TECHNICIANS.find((t) => t.id === id);
}

// ---------------------------------------------------------------------------
// Jobs — the single source of truth for the schedule grid, the dispatch board,
// the jobs table and every KPI line in the header. Nothing below is a
// hand-typed rollup; every count/sum is folded from this one list.
// ---------------------------------------------------------------------------
export interface Job {
  id: string;
  customer: string;
  address: string;
  service: string;
  technicianId: string | null;
  startMin: number;
  durationMin: number;
  status: JobStatus;
  priority: Priority;
  valueUsd: number;
  note?: string;
}

export const JOBS: Job[] = [
  { id: "j1", customer: "Lena Ortiz", address: "214 Birchwood Ln", service: "Furnace tune-up", technicianId: "marcus", startMin: 480, durationMin: 90, status: "completed", priority: "standard", valueUsd: 180 },
  { id: "j2", customer: "Grant Mercer", address: "88 Sycamore Ct", service: "AC install", technicianId: "marcus", startMin: 630, durationMin: 120, status: "in_progress", priority: "standard", valueUsd: 2400 },
  { id: "j3", customer: "Oak Street Bakery", address: "501 Oak St", service: "HVAC repair", technicianId: "marcus", startMin: 840, durationMin: 75, status: "dispatched", priority: "urgent", valueUsd: 340, note: "No cold air from main unit — walk-in cooler affected." },

  { id: "j4", customer: "Ruth Palmer", address: "12 Elm Ave", service: "Water heater flush", technicianId: "dana", startMin: 450, durationMin: 60, status: "completed", priority: "low", valueUsd: 140 },
  { id: "j5", customer: "Maple Diner", address: "77 Maple Row", service: "Drain cleaning", technicianId: "dana", startMin: 540, durationMin: 90, status: "completed", priority: "standard", valueUsd: 210 },
  { id: "j6", customer: "Harlan Group Offices", address: "940 Industrial Pkwy", service: "Pipe leak repair", technicianId: "dana", startMin: 780, durationMin: 105, status: "en_route", priority: "urgent", valueUsd: 560, note: "Active leak behind breakroom sink, water shut off at main." },

  { id: "j7", customer: "Priscilla Kane", address: "19 Cedar Ct", service: "Panel upgrade", technicianId: "theo", startMin: 510, durationMin: 120, status: "in_progress", priority: "standard", valueUsd: 1850 },
  { id: "j8", customer: "Fenwick Apartments", address: "300 Fenwick Dr", service: "Breaker replacement", technicianId: "theo", startMin: 900, durationMin: 90, status: "dispatched", priority: "standard", valueUsd: 320 },

  { id: "j9", customer: "Dale Whitfield", address: "45 Poplar St", service: "Thermostat install", technicianId: "priya", startMin: 420, durationMin: 60, status: "completed", priority: "low", valueUsd: 160 },
  { id: "j10", customer: "Summit Co-working", address: "600 Summit Ave", service: "AC repair", technicianId: "priya", startMin: 660, durationMin: 90, status: "in_progress", priority: "urgent", valueUsd: 480, note: "Second-floor units blowing warm, tenants on site all day." },
  { id: "j11", customer: "Nora Albrecht", address: "88 Linden Way", service: "Furnace inspection", technicianId: "priya", startMin: 960, durationMin: 60, status: "dispatched", priority: "standard", valueUsd: 150 },

  { id: "j12", customer: "Castle Rock Diner", address: "250 Castle Rock Rd", service: "Water heater repair", technicianId: "owen", startMin: 570, durationMin: 75, status: "completed", priority: "standard", valueUsd: 310 },
  { id: "j13", customer: "Beatrice Nolan", address: "14 Hollow Ct", service: "Drain cleaning", technicianId: "owen", startMin: 750, durationMin: 90, status: "en_route", priority: "standard", valueUsd: 190 },

  { id: "j14", customer: "Lakeview School", address: "12 Lakeview Dr", service: "Panel upgrade", technicianId: "rosa", startMin: 480, durationMin: 90, status: "completed", priority: "standard", valueUsd: 2100 },
  { id: "j15", customer: "Felix Dorn", address: "77 Birch Ct", service: "Outlet repair", technicianId: "rosa", startMin: 690, durationMin: 60, status: "dispatched", priority: "low", valueUsd: 120 },

  { id: "j16", customer: "Ingrid Solano", address: "900 Ridge Ave", service: "AC repair", technicianId: null, startMin: 540, durationMin: 90, status: "unassigned", priority: "urgent", valueUsd: 420, note: "Called in twice — unit tripped breaker on restart." },
  { id: "j17", customer: "Milo Castellan", address: "55 Brookview Ln", service: "Drain cleaning", technicianId: null, startMin: 810, durationMin: 60, status: "unassigned", priority: "standard", valueUsd: 170 },
  { id: "j18", customer: "Quinn Albright", address: "310 Fairview Ter", service: "Breaker replacement", technicianId: null, startMin: 990, durationMin: 75, status: "unassigned", priority: "standard", valueUsd: 260 },
];

export function jobById(id: string | null): Job | undefined {
  return JOBS.find((j) => j.id === id);
}

export function jobsForTech(techId: string): Job[] {
  return JOBS.filter((j) => j.technicianId === techId).sort((a, b) => a.startMin - b.startMin);
}

export function utilizationPct(tech: Technician): number {
  const scheduled = jobsForTech(tech.id).reduce((sum, j) => sum + j.durationMin, 0);
  const shiftLen = tech.shiftEndMin - tech.shiftStartMin;
  return Math.round((scheduled / shiftLen) * 100);
}

export function scheduledMinutes(tech: Technician): number {
  return jobsForTech(tech.id).reduce((sum, j) => sum + j.durationMin, 0);
}

/** The technician's next job that isn't finished yet — used by the roster's
 * "jump to next job" click, independent of the hover-inspector mechanism. */
export function nextActiveJob(techId: string): Job | undefined {
  return jobsForTech(techId).find((j) => j.status !== "completed");
}

export const STATUS_LABEL: Record<JobStatus, string> = {
  unassigned: "Unassigned",
  dispatched: "Dispatched",
  en_route: "En route",
  in_progress: "In progress",
  completed: "Completed",
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  urgent: "Urgent",
  standard: "Standard",
  low: "Low",
};

export const STATUS_COLUMNS: JobStatus[] = ["unassigned", "dispatched", "en_route", "in_progress", "completed"];

// ---------------------------------------------------------------------------
// Derived totals — folded from JOBS, never hand-typed, so the header's counts
// and the jobs table's footer can never drift from the list above.
// ---------------------------------------------------------------------------
export const TOTAL_JOBS = JOBS.length;
export const UNASSIGNED_COUNT = JOBS.filter((j) => j.status === "unassigned").length;
export const URGENT_COUNT = JOBS.filter((j) => j.priority === "urgent").length;
export const COMPLETED_COUNT = JOBS.filter((j) => j.status === "completed").length;
export const TOTAL_VALUE_USD = JOBS.reduce((sum, j) => sum + j.valueUsd, 0);

/** Completed jobs per day for the seven business days before today (Mon Dec 8
 * through Tue Dec 15) — a separate historical series, not folded from JOBS
 * (which only ever holds today's schedule), so it's hand-set but fixed and
 * deterministic like everything else on this route. */
export const COMPLETED_TREND_7D = [14, 16, 13, 17, 15, 18, 16];

// ---------------------------------------------------------------------------
// Time / currency formatting — Intl only, fixed reference date.
// ---------------------------------------------------------------------------
const TIME_FMT = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });
const DATE_FMT = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });

export function timeLabel(minutesFromMidnight: number): string {
  const d = new Date(REF_YEAR, REF_MONTH, REF_DAY, Math.floor(minutesFromMidnight / 60), minutesFromMidnight % 60);
  return TIME_FMT.format(d);
}

export function todayLabel(): string {
  return DATE_FMT.format(new Date(REF_YEAR, REF_MONTH, REF_DAY));
}

export function formatUSD(n: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

export function durationLabel(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

// ---------------------------------------------------------------------------
// Command palette search index — jobs and technicians, folded from the same
// source lists above.
// ---------------------------------------------------------------------------
export type SearchEntry = { id: string; kind: "job" | "technician"; title: string; meta: string };

export const SEARCH_ENTRIES: SearchEntry[] = [
  ...TECHNICIANS.map((t) => ({ id: t.id, kind: "technician" as const, title: t.name, meta: `${t.skill} · ${jobsForTech(t.id).length} jobs today` })),
  ...JOBS.map((j) => ({ id: j.id, kind: "job" as const, title: `${j.customer} — ${j.service}`, meta: `${timeLabel(j.startMin)} · ${STATUS_LABEL[j.status]}` })),
];

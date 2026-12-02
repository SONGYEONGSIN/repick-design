// Every aggregate shown anywhere in the UI (rail counts, header tallies, drill-down totals) is
// computed here from the same `cases` array the feed and detail panel render from. Nothing is a
// separately-authored placeholder number.
import {
  CASES,
  CaseItem,
  Category,
  NOW,
  Severity,
  Status,
  TEAM_CAPACITY,
  isActive,
  isBreached,
} from "./data";
import { dateKeyUTC } from "./format";

export type PeriodWindow = "24h" | "7d" | "30d";

const PERIOD_HOURS: Record<PeriodWindow, number> = { "24h": 24, "7d": 24 * 7, "30d": 24 * 30 };

export function withinPeriod(cases: CaseItem[], period: PeriodWindow): CaseItem[] {
  const cutoff = NOW.getTime() - PERIOD_HOURS[period] * 3_600_000;
  return cases.filter((c) => new Date(c.createdAt).getTime() >= cutoff);
}

export function countBy<T extends string>(cases: CaseItem[], key: (c: CaseItem) => T): Record<T, number> {
  const out = {} as Record<T, number>;
  for (const c of cases) {
    const k = key(c);
    out[k] = (out[k] ?? 0) + 1;
  }
  return out;
}

export function countsByCategory(cases: CaseItem[]): Record<Category, number> {
  return countBy(cases, (c) => c.category);
}

export function countsBySeverity(cases: CaseItem[]): Record<Severity, number> {
  return countBy(cases, (c) => c.severity);
}

export function countsByStatus(cases: CaseItem[]): Record<Status, number> {
  return countBy(cases, (c) => c.status);
}

export function activeCases(cases: CaseItem[]): CaseItem[] {
  return cases.filter(isActive);
}

export function breachedCases(cases: CaseItem[]): CaseItem[] {
  return cases.filter(isBreached);
}

export function breachRate(cases: CaseItem[]): number {
  const active = activeCases(cases);
  if (active.length === 0) return 0;
  return (breachedCases(cases).length / active.length) * 100;
}

export function unassignedActiveCases(cases: CaseItem[]): CaseItem[] {
  return activeCases(cases).filter((c) => c.assignee === null);
}

export function capacityLoadPct(cases: CaseItem[]): number {
  return (activeCases(cases).length / TEAM_CAPACITY) * 100;
}

// Daily volume for the last 7 days (inclusive of today), keyed by UTC date, derived from the same
// CASES array used everywhere else — used for the left-rail trend sparkline.
export function dailyVolume(cases: CaseItem[], days = 7): { key: string; label: string; count: number }[] {
  const buckets: { key: string; label: string; count: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(NOW.getTime() - i * 86_400_000);
    const key = dateKeyUTC(d.toISOString());
    const label = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "short" }).format(d);
    buckets.push({ key, label, count: 0 });
  }
  for (const c of cases) {
    const key = dateKeyUTC(c.createdAt);
    const bucket = buckets.find((b) => b.key === key);
    if (bucket) bucket.count += 1;
  }
  return buckets;
}

export function casesForCustomer(customerId: string): CaseItem[] {
  return CASES.filter((c) => c.customerId === customerId);
}

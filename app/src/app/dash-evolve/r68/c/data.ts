/**
 * Deterministic dummy data for Tarn — an SRE / platform-reliability console.
 *
 * No `Math.random`, `Date.now`, or `new Date()` anywhere. Every per-service daily series
 * (`uptimeDaily`, `latencyDaily`, `deploysDaily`, `incidentsDaily`) is a pure function of the day
 * index `i` (a sine wave for the continuous metrics, a fixed-cycle modulo for the integer-flag
 * ones), so server and client always compute byte-identical arrays — nothing here can
 * hydrate-mismatch. `DAY_COUNT` is 180 (about six months) so every reporting window (7D/30D/90D)
 * always has a full equal-length *previous* window to compare against for its trend arrow.
 *
 * The composite hero numbers are never a second, separately authored figure: `compositeUptimeDaily`
 * and `compositeLatencyDaily` are the per-service arrays folded through each service's own
 * `trafficShare` (which sums to 1 across all eight services), so the hero card's "today" value and
 * every inline stat's windowed sum/average is always a real reduction over the same underlying
 * per-service series the SLO grid and the service directory table render.
 */

import { BellRing, CreditCard, Film, Globe, Lock, RefreshCw, Search, ShoppingCart, type LucideIcon } from "lucide-react";

export type ServiceStatus = "healthy" | "degraded" | "critical";
export type PeriodKey = "7d" | "30d" | "90d";
export type IncidentSeverity = "sev1" | "sev2" | "sev3";
export type IncidentStatus = "investigating" | "monitoring" | "resolved";

const DAY_COUNT = 180;

/** Pure, deterministic wave: identical inputs always produce the identical number, on every
 *  render, server or client. */
function wave(i: number, base: number, amp: number, freq: number, phase: number): number {
  return base + amp * Math.sin(i * freq + phase);
}

function round(n: number, decimals: number): number {
  const f = 10 ** decimals;
  return Math.round(n * f) / f;
}

const DAY_INDEX = Array.from({ length: DAY_COUNT }, (_, i) => i);

interface ServiceDef {
  id: string;
  name: string;
  icon: LucideIcon;
  owner: string;
  role: string;
  photoId: string;
  target: number;
  share: number;
  uptimeBase: number;
  uptimeAmp: number;
  uptimeFreq: number;
  uptimePhase: number;
  latencyBase: number;
  latencyAmp: number;
  latencyFreq: number;
  latencyPhase: number;
  deployCycle: number;
  deployOffset: number;
  incidentCycle: number;
  incidentOffset: number;
}

const SERVICE_DEFS: ServiceDef[] = [
  { id: "api-gateway", name: "API Gateway", icon: Globe, owner: "Priya Shah", role: "Platform", photoId: "1500648767791-00dcc994a43e", target: 99.95, share: 0.22, uptimeBase: 99.975, uptimeAmp: 0.05, uptimeFreq: 0.9, uptimePhase: 0.2, latencyBase: 82, latencyAmp: 14, latencyFreq: 0.8, latencyPhase: 0.5, deployCycle: 4, deployOffset: 0, incidentCycle: 23, incidentOffset: 3 },
  { id: "auth-service", name: "Auth Service", icon: Lock, owner: "Devon Price", role: "Identity", photoId: "1522075469751-3a6694fb2f61", target: 99.99, share: 0.18, uptimeBase: 99.994, uptimeAmp: 0.02, uptimeFreq: 0.7, uptimePhase: 1.0, latencyBase: 54, latencyAmp: 9, latencyFreq: 0.95, latencyPhase: 0.1, deployCycle: 5, deployOffset: 1, incidentCycle: 31, incidentOffset: 7 },
  { id: "billing-service", name: "Billing Service", icon: CreditCard, owner: "Ravi Kapoor", role: "Payments", photoId: "1472099645785-5658abf4ff4e", target: 99.95, share: 0.15, uptimeBase: 99.956, uptimeAmp: 0.09, uptimeFreq: 1.1, uptimePhase: 2.0, latencyBase: 120, latencyAmp: 22, latencyFreq: 0.6, latencyPhase: 0.9, deployCycle: 6, deployOffset: 2, incidentCycle: 17, incidentOffset: 2 },
  { id: "search-index", name: "Search Index", icon: Search, owner: "Nora Fenwick", role: "Discovery", photoId: "1520813792240-56fc4a3765a7", target: 99.9, share: 0.12, uptimeBase: 99.918, uptimeAmp: 0.12, uptimeFreq: 0.5, uptimePhase: 0.4, latencyBase: 145, latencyAmp: 30, latencyFreq: 0.5, latencyPhase: 1.3, deployCycle: 7, deployOffset: 3, incidentCycle: 13, incidentOffset: 5 },
  { id: "checkout-flow", name: "Checkout Flow", icon: ShoppingCart, owner: "Maya Castellanos", role: "Commerce", photoId: "1494790108377-be9c29b29330", target: 99.95, share: 0.1, uptimeBase: 99.962, uptimeAmp: 0.07, uptimeFreq: 1.3, uptimePhase: 0.7, latencyBase: 96, latencyAmp: 18, latencyFreq: 0.75, latencyPhase: 0.2, deployCycle: 4, deployOffset: 2, incidentCycle: 19, incidentOffset: 0 },
  { id: "notification-worker", name: "Notification Worker", icon: BellRing, owner: "Owen Marsh", role: "Messaging", photoId: "1506794778202-cad84cf45f1d", target: 99.9, share: 0.09, uptimeBase: 99.931, uptimeAmp: 0.15, uptimeFreq: 0.45, uptimePhase: 1.6, latencyBase: 65, latencyAmp: 12, latencyFreq: 1.0, latencyPhase: 0.6, deployCycle: 5, deployOffset: 4, incidentCycle: 19, incidentOffset: 9 },
  { id: "media-pipeline", name: "Media Pipeline", icon: Film, owner: "Ingrid Solberg", role: "Content", photoId: "1534308143481-c55f00be8bd7", target: 99.9, share: 0.08, uptimeBase: 99.902, uptimeAmp: 0.18, uptimeFreq: 0.4, uptimePhase: 2.3, latencyBase: 210, latencyAmp: 40, latencyFreq: 0.35, latencyPhase: 0.3, deployCycle: 8, deployOffset: 5, incidentCycle: 11, incidentOffset: 1 },
  { id: "realtime-sync", name: "Realtime Sync", icon: RefreshCw, owner: "Liam O'Dowd", role: "Platform", photoId: "1544005313-94ddf0286df2", target: 99.95, share: 0.06, uptimeBase: 99.947, uptimeAmp: 0.1, uptimeFreq: 1.2, uptimePhase: 0.1, latencyBase: 38, latencyAmp: 7, latencyFreq: 1.1, latencyPhase: 0.9, deployCycle: 6, deployOffset: 1, incidentCycle: 29, incidentOffset: 4 },
];

export const SERVICE_ORDER: string[] = SERVICE_DEFS.map((s) => s.id);

export interface Service {
  id: string;
  name: string;
  icon: LucideIcon;
  owner: string;
  role: string;
  photoId: string;
  target: number;
  share: number;
  uptimeDaily: number[];
  latencyDaily: number[];
  deploysDaily: number[];
  incidentsDaily: number[];
  status: ServiceStatus;
}

function deriveStatus(current: number, target: number): ServiceStatus {
  if (current >= target) return "healthy";
  if (current >= target - 0.15) return "degraded";
  return "critical";
}

export const SERVICES: Service[] = SERVICE_DEFS.map((def) => {
  const uptimeDaily = DAY_INDEX.map((i) => Math.min(100, round(wave(i, def.uptimeBase, def.uptimeAmp, def.uptimeFreq, def.uptimePhase), 3)));
  const latencyDaily = DAY_INDEX.map((i) => Math.round(wave(i, def.latencyBase, def.latencyAmp, def.latencyFreq, def.latencyPhase)));
  const deploysDaily = DAY_INDEX.map((i) => ((i + def.deployOffset) % def.deployCycle === 0 ? 1 : 0));
  const incidentsDaily = DAY_INDEX.map((i) => ((i + def.incidentOffset) % def.incidentCycle === 0 ? 1 : 0));
  const current = uptimeDaily[DAY_COUNT - 1];
  return {
    id: def.id,
    name: def.name,
    icon: def.icon,
    owner: def.owner,
    role: def.role,
    photoId: def.photoId,
    target: def.target,
    share: def.share,
    uptimeDaily,
    latencyDaily,
    deploysDaily,
    incidentsDaily,
    status: deriveStatus(current, def.target),
  };
});

export const SERVICE_BY_ID: Record<string, Service> = Object.fromEntries(SERVICES.map((s) => [s.id, s]));

/** Weighted target (by traffic share) — the allowed-downtime baseline every error-budget figure is
 *  measured against. Not itself rendered; it's the denominator for `errorBudgetBurnedPct`. */
const TARGET_COMPOSITE = SERVICES.reduce((sum, s) => sum + s.target * s.share, 0);

export const COMPOSITE_UPTIME_DAILY: number[] = DAY_INDEX.map((i) =>
  round(SERVICES.reduce((sum, s) => sum + s.uptimeDaily[i] * s.share, 0), 3),
);

export const COMPOSITE_LATENCY_DAILY: number[] = DAY_INDEX.map((i) =>
  Math.round(SERVICES.reduce((sum, s) => sum + s.latencyDaily[i] * s.share, 0)),
);

export const TOTAL_INCIDENTS_DAILY: number[] = DAY_INDEX.map((i) => SERVICES.reduce((sum, s) => sum + s.incidentsDaily[i], 0));
export const TOTAL_DEPLOYS_DAILY: number[] = DAY_INDEX.map((i) => SERVICES.reduce((sum, s) => sum + s.deploysDaily[i], 0));

export const CURRENT_COMPOSITE_UPTIME = COMPOSITE_UPTIME_DAILY[DAY_COUNT - 1];

export const PERIOD_OPTIONS: { value: PeriodKey; label: string; days: number }[] = [
  { value: "7d", label: "7D", days: 7 },
  { value: "30d", label: "30D", days: 30 },
  { value: "90d", label: "90D", days: 90 },
];

function windowSum(arr: number[], n: number): number {
  return arr.slice(-n).reduce((sum, v) => sum + v, 0);
}

function windowAvg(arr: number[], n: number): number {
  const slice = arr.slice(-n);
  return slice.length === 0 ? 0 : slice.reduce((sum, v) => sum + v, 0) / slice.length;
}

/** The equal-length window immediately *before* the current one, clamped to whatever history is
 *  actually available (meaningful here because `DAY_COUNT` always covers at least two 90-day
 *  windows). */
function prevWindowSum(arr: number[], n: number): number {
  const len = Math.min(n, DAY_COUNT - n);
  if (len <= 0) return 0;
  return arr.slice(DAY_COUNT - n - len, DAY_COUNT - n).reduce((sum, v) => sum + v, 0);
}

function prevWindowAvg(arr: number[], n: number): number {
  const len = Math.min(n, DAY_COUNT - n);
  if (len <= 0) return 0;
  const slice = arr.slice(DAY_COUNT - n - len, DAY_COUNT - n);
  return slice.length === 0 ? 0 : slice.reduce((sum, v) => sum + v, 0) / slice.length;
}

function errorBudgetBurnedPct(avgUptime: number): number {
  const allowedFraction = (100 - TARGET_COMPOSITE) / 100;
  const actualDowntimeFraction = Math.max(0, 1 - avgUptime / 100);
  return round((actualDowntimeFraction / allowedFraction) * 100, 1);
}

export interface PeriodMetrics {
  current: number;
  deltaBps: number;
  uptimeSeries: number[];
  burnedPct: number;
  burnedPrevPct: number;
  burnSeries: number[];
  incidentsOpened: number;
  incidentsPrev: number;
  incidentSeries: number[];
  deploysShipped: number;
  deploysPrev: number;
  deploySeries: number[];
  avgLatency: number;
  avgLatencyPrev: number;
  latencySeries: number[];
}

/** Everything the hero card and its four inline stat tiles render, for one reporting window. The
 *  current composite uptime figure is deliberately NOT part of this function's window math — it is
 *  always `COMPOSITE_UPTIME_DAILY`'s last point, "today," regardless of which window is selected;
 *  only the delta, the sparkline and the four inline tiles change with the window. */
export function periodMetrics(days: number): PeriodMetrics {
  const current = CURRENT_COMPOSITE_UPTIME;
  const windowStartUptime = COMPOSITE_UPTIME_DAILY[DAY_COUNT - 1 - days];
  const deltaBps = round((current - windowStartUptime) * 100, 1);

  const avgUptime = windowAvg(COMPOSITE_UPTIME_DAILY, days);
  const prevAvgUptime = prevWindowAvg(COMPOSITE_UPTIME_DAILY, days);

  return {
    current,
    deltaBps,
    uptimeSeries: COMPOSITE_UPTIME_DAILY.slice(-(days + 1)),
    burnedPct: errorBudgetBurnedPct(avgUptime),
    burnedPrevPct: errorBudgetBurnedPct(prevAvgUptime),
    burnSeries: COMPOSITE_UPTIME_DAILY.slice(-days).map((v) => errorBudgetBurnedPct(v)),
    incidentsOpened: windowSum(TOTAL_INCIDENTS_DAILY, days),
    incidentsPrev: prevWindowSum(TOTAL_INCIDENTS_DAILY, days),
    incidentSeries: TOTAL_INCIDENTS_DAILY.slice(-days),
    deploysShipped: windowSum(TOTAL_DEPLOYS_DAILY, days),
    deploysPrev: prevWindowSum(TOTAL_DEPLOYS_DAILY, days),
    deploySeries: TOTAL_DEPLOYS_DAILY.slice(-days),
    avgLatency: Math.round(windowAvg(COMPOSITE_LATENCY_DAILY, days)),
    avgLatencyPrev: Math.round(prevWindowAvg(COMPOSITE_LATENCY_DAILY, days)),
    latencySeries: COMPOSITE_LATENCY_DAILY.slice(-days),
  };
}

/** Fixed 14-day lookback for the SLO grid — independent of whatever period the hero toggle is set
 *  to (mirrors the hero's "today" figure being independent of the toggle too: a gauge card reports
 *  a steady, always-the-same-window reading, not one that jumps around as someone explores the
 *  hero's reporting period). */
export const SLO_WINDOW_DAYS = 14;

export interface ServiceSlo {
  service: Service;
  current: number;
  deltaBps: number;
  sparkline: number[];
  budgetRemainingPct: number;
}

export function serviceSlo(service: Service): ServiceSlo {
  const current = service.uptimeDaily[DAY_COUNT - 1];
  const windowStart = service.uptimeDaily[DAY_COUNT - 1 - SLO_WINDOW_DAYS];
  const avgUptime = windowAvg(service.uptimeDaily, SLO_WINDOW_DAYS);
  const allowedFraction = (100 - service.target) / 100;
  const actualDowntimeFraction = Math.max(0, 1 - avgUptime / 100);
  const burned = allowedFraction > 0 ? actualDowntimeFraction / allowedFraction : 0;
  const budgetRemainingPct = round(Math.min(100, Math.max(0, 100 * (1 - burned))), 1);
  return {
    service,
    current,
    deltaBps: round((current - windowStart) * 100, 1),
    sparkline: service.uptimeDaily.slice(-SLO_WINDOW_DAYS),
    budgetRemainingPct,
  };
}

export interface Incident {
  id: string;
  serviceId: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  summary: string;
  openedLabel: string;
  durationLabel: string;
}

export const INCIDENTS: Incident[] = [
  { id: "inc-241", serviceId: "api-gateway", severity: "sev2", status: "resolved", summary: "Elevated 502s behind the EU edge pool", openedLabel: "2 days ago", durationLabel: "34 min" },
  { id: "inc-238", serviceId: "api-gateway", severity: "sev3", status: "resolved", summary: "Rate-limit header mismatch on partner routes", openedLabel: "9 days ago", durationLabel: "12 min" },
  { id: "inc-240", serviceId: "billing-service", severity: "sev1", status: "resolved", summary: "Invoice webhook queue backed up after a schema migration", openedLabel: "3 days ago", durationLabel: "58 min" },
  { id: "inc-233", serviceId: "billing-service", severity: "sev3", status: "resolved", summary: "Dunning email batch delayed by a stuck retry", openedLabel: "11 days ago", durationLabel: "21 min" },
  { id: "inc-239", serviceId: "search-index", severity: "sev2", status: "monitoring", summary: "Index shard rebalance causing stale result ranking", openedLabel: "4 days ago", durationLabel: "ongoing" },
  { id: "inc-230", serviceId: "search-index", severity: "sev3", status: "resolved", summary: "Autocomplete latency spike during reindex", openedLabel: "13 days ago", durationLabel: "19 min" },
  { id: "inc-242", serviceId: "checkout-flow", severity: "sev2", status: "investigating", summary: "Cart total mismatch on applied promo codes", openedLabel: "6 hours ago", durationLabel: "ongoing" },
  { id: "inc-236", serviceId: "auth-service", severity: "sev3", status: "resolved", summary: "Session refresh retried twice under load", openedLabel: "7 days ago", durationLabel: "8 min" },
  { id: "inc-235", serviceId: "notification-worker", severity: "sev3", status: "resolved", summary: "Push delivery delayed behind a provider outage", openedLabel: "8 days ago", durationLabel: "41 min" },
  { id: "inc-229", serviceId: "media-pipeline", severity: "sev2", status: "resolved", summary: "Transcode queue starved by an oversized upload batch", openedLabel: "14 days ago", durationLabel: "52 min" },
];

export const SEVERITY_LABEL: Record<IncidentSeverity, string> = { sev1: "Sev 1", sev2: "Sev 2", sev3: "Sev 3" };
export const INCIDENT_STATUS_LABEL: Record<IncidentStatus, string> = { investigating: "Investigating", monitoring: "Monitoring", resolved: "Resolved" };

export function fmtPct3(n: number): string {
  return `${n.toFixed(3)}%`;
}

export function fmtPct1(n: number): string {
  return `${n.toFixed(1)}%`;
}

export function fmtSignedBps(n: number): string {
  const sign = n >= 0 ? "+" : "−";
  return `${sign}${Math.abs(n).toFixed(1)} bps`;
}

export function fmtMs(n: number): string {
  return `${new Intl.NumberFormat("en-US").format(Math.round(n))} ms`;
}

export function fmtInt(n: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(n));
}

export function fmtSignedInt(n: number): string {
  const sign = n >= 0 ? "+" : "−";
  return `${sign}${fmtInt(Math.abs(n))}`;
}

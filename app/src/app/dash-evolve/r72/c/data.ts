/**
 * Baseload — dummy data (r72 / candidate c).
 *
 * Every number below is either a hardcoded constant or computed from one with a pure function
 * (unitRate, committedSpend, utilizedUnits, utilizedSpend, poolStatus, buildSeries). No
 * Math.random, no Date.now, no `new Date()`. buildSeries uses Math.sin over fixed integer
 * inputs, which is deterministic — same output every render, every machine.
 *
 * Reconciliation: any total shown on the page (committed spend, pool counts by status) is
 * produced by reducing/filtering this same POOLS array at render time, never a separately
 * hardcoded figure, so subtotals always equal totals by construction.
 */

export type PoolStatus = "active" | "at_risk" | "idle";
export type ResourceType = "GPU A100" | "GPU H100" | "CPU General" | "Memory Optimized";

export interface CapacityPool {
  id: string;
  name: string;
  region: string;
  resourceType: ResourceType;
  committedUnits: number;
  /** Current utilization, percent of committed capacity, one decimal. This is also always the
   * last point of that pool's series — the chart's default (unhovered) reading and this figure
   * never disagree. */
  utilizationPct: number;
  ownerTeam: string;
  renewalDate: string;
  term: string;
  seriesSeed: number;
  seriesAmp: number;
}

export const RATE_PER_UNIT: Record<ResourceType, number> = {
  "GPU A100": 185,
  "GPU H100": 310,
  "CPU General": 42,
  "Memory Optimized": 58,
};

export const POOLS: CapacityPool[] = [
  { id: "a1", name: "US-East GPU Pool A1", region: "us-east-1", resourceType: "GPU A100", committedUnits: 480, utilizationPct: 86.0, ownerTeam: "ML Platform", renewalDate: "Feb 1, 2027", term: "12-month", seriesSeed: 3, seriesAmp: 10 },
  { id: "a2", name: "US-East GPU Pool A2", region: "us-east-1", resourceType: "GPU H100", committedUnits: 240, utilizationPct: 97.0, ownerTeam: "ML Platform", renewalDate: "Dec 20, 2026", term: "6-month", seriesSeed: 14, seriesAmp: 4 },
  { id: "b1", name: "US-West CPU Pool B1", region: "us-west-2", resourceType: "CPU General", committedUnits: 620, utilizationPct: 71.0, ownerTeam: "Core Services", renewalDate: "Apr 15, 2027", term: "12-month", seriesSeed: 25, seriesAmp: 12 },
  { id: "b2", name: "US-West Memory Pool B2", region: "us-west-2", resourceType: "Memory Optimized", committedUnits: 180, utilizationPct: 18.0, ownerTeam: "Core Services", renewalDate: "Jan 10, 2027", term: "12-month", seriesSeed: 36, seriesAmp: 9 },
  { id: "c1", name: "EU-West GPU Pool C1", region: "eu-west-1", resourceType: "GPU A100", committedUnits: 540, utilizationPct: 79.0, ownerTeam: "ML Platform", renewalDate: "Mar 8, 2027", term: "12-month", seriesSeed: 47, seriesAmp: 11 },
  { id: "c2", name: "EU-West CPU Pool C2", region: "eu-west-1", resourceType: "CPU General", committedUnits: 300, utilizationPct: 94.0, ownerTeam: "Data Platform", renewalDate: "Dec 29, 2026", term: "6-month", seriesSeed: 58, seriesAmp: 5 },
  { id: "d1", name: "EU-Central Memory Pool D1", region: "eu-central-1", resourceType: "Memory Optimized", committedUnits: 260, utilizationPct: 54.0, ownerTeam: "Data Platform", renewalDate: "May 1, 2027", term: "12-month", seriesSeed: 69, seriesAmp: 14 },
  { id: "e1", name: "AP-Southeast GPU Pool E1", region: "ap-southeast-1", resourceType: "GPU H100", committedUnits: 410, utilizationPct: 88.0, ownerTeam: "ML Platform", renewalDate: "Feb 22, 2027", term: "12-month", seriesSeed: 80, seriesAmp: 8 },
  { id: "e2", name: "AP-Southeast CPU Pool E2", region: "ap-southeast-1", resourceType: "CPU General", committedUnits: 150, utilizationPct: 22.0, ownerTeam: "Core Services", renewalDate: "Jan 30, 2027", term: "6-month", seriesSeed: 91, seriesAmp: 10 },
  { id: "f1", name: "AP-Northeast GPU Pool F1", region: "ap-northeast-1", resourceType: "GPU A100", committedUnits: 220, utilizationPct: 91.0, ownerTeam: "ML Platform", renewalDate: "Dec 18, 2026", term: "6-month", seriesSeed: 102, seriesAmp: 6 },
  { id: "a3", name: "US-East Memory Pool A3", region: "us-east-1", resourceType: "Memory Optimized", committedUnits: 190, utilizationPct: 63.0, ownerTeam: "Core Services", renewalDate: "Jun 5, 2027", term: "12-month", seriesSeed: 113, seriesAmp: 13 },
  { id: "g1", name: "SA-East CPU Pool G1", region: "sa-east-1", resourceType: "CPU General", committedUnits: 340, utilizationPct: 69.0, ownerTeam: "Data Platform", renewalDate: "Mar 27, 2027", term: "12-month", seriesSeed: 124, seriesAmp: 9 },
];

export function unitRate(pool: CapacityPool): number {
  return RATE_PER_UNIT[pool.resourceType];
}

export function committedSpend(pool: CapacityPool): number {
  return pool.committedUnits * unitRate(pool);
}

export function utilizedUnits(pool: CapacityPool): number {
  return Math.round((pool.committedUnits * pool.utilizationPct) / 100);
}

export function utilizedSpend(pool: CapacityPool): number {
  return Math.round((committedSpend(pool) * pool.utilizationPct) / 100);
}

export function poolStatus(pool: CapacityPool): PoolStatus {
  if (pool.utilizationPct >= 90) return "at_risk";
  if (pool.utilizationPct <= 25) return "idle";
  return "active";
}

export const STATUS_LABEL: Record<PoolStatus, string> = {
  active: "Active",
  at_risk: "At risk",
  idle: "Idle",
};

/** 90-day utilization series, deterministic: a fixed sum of two sine waves over the pool's own
 * seed/amp constants, then shifted so the last day lands exactly on utilizationPct. Values are
 * allowed a little above 100 (bursty overage above the committed baseline) and clamped at the
 * floor so a pool never reads a negative utilization. */
export function buildSeries(pool: CapacityPool): number[] {
  const days = 90;
  const { seriesSeed: seed, seriesAmp: amp } = pool;
  const raw: number[] = [];
  for (let i = 0; i < days; i++) {
    const wave = Math.sin((i + seed) * 0.18) * amp + Math.sin((i * 0.47 + seed) * 0.31) * amp * 0.35;
    raw.push(wave);
  }
  const lastRaw = raw[days - 1];
  return raw.map((v) => {
    const shifted = pool.utilizationPct + (v - lastRaw);
    const clamped = Math.max(2, Math.min(108, shifted));
    return Math.round(clamped * 10) / 10;
  });
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function formatUSD(n: number): string {
  return usd.format(n);
}

export function formatPct(n: number, decimals = 1): string {
  return `${n.toFixed(decimals)}%`;
}

export type EventType = "transfer" | "overage" | "renewal" | "alert";

export interface ActivityEvent {
  id: string;
  poolId: string;
  poolName: string;
  type: EventType;
  title: string;
  detail: string;
  timestamp: string;
}

/** Desk-wide activity feed. Deliberately not derived from, or filtered by, the rail's current
 * selection — see ActivityFeed.tsx. */
export const EVENTS: ActivityEvent[] = [
  { id: "ev1", poolId: "a2", poolName: "US-East GPU Pool A2", type: "overage", title: "Overage burst", detail: "Utilization crossed 104% of committed for 40 minutes.", timestamp: "Dec 5 · 09:12" },
  { id: "ev2", poolId: "c2", poolName: "EU-West CPU Pool C2", type: "renewal", title: "Renewal due in 24 days", detail: "6-month term expires Dec 29; auto-renew is off.", timestamp: "Dec 5 · 08:40" },
  { id: "ev3", poolId: "f1", poolName: "AP-Northeast GPU Pool F1", type: "alert", title: "Sustained high utilization", detail: "Above 90% for 6 consecutive days.", timestamp: "Dec 5 · 07:55" },
  { id: "ev4", poolId: "b2", poolName: "US-West Memory Pool B2", type: "transfer", title: "120 units transferred out", detail: "Moved to US-West Memory Pool, reassigned to Core Services.", timestamp: "Dec 4 · 22:48" },
  { id: "ev5", poolId: "e2", poolName: "AP-Southeast CPU Pool E2", type: "alert", title: "Idle capacity flagged", detail: "Below 25% utilization for 11 straight days.", timestamp: "Dec 4 · 19:20" },
  { id: "ev6", poolId: "a1", poolName: "US-East GPU Pool A1", type: "transfer", title: "60 units transferred in", detail: "Received from AP-Northeast GPU Pool F1 to cover peak load.", timestamp: "Dec 4 · 16:05" },
  { id: "ev7", poolId: "d1", poolName: "EU-Central Memory Pool D1", type: "renewal", title: "Renewal confirmed", detail: "12-month term extended to May 1, 2027 at the same rate.", timestamp: "Dec 4 · 11:30" },
  { id: "ev8", poolId: "c1", poolName: "EU-West GPU Pool C1", type: "overage", title: "Overage burst", detail: "Utilization crossed 102% of committed for 15 minutes.", timestamp: "Dec 3 · 23:58" },
  { id: "ev9", poolId: "g1", poolName: "SA-East CPU Pool G1", type: "transfer", title: "40 units transferred out", detail: "Reassigned to US-West CPU Pool B1 ahead of a batch job.", timestamp: "Dec 3 · 20:14" },
  { id: "ev10", poolId: "e1", poolName: "AP-Southeast GPU Pool E1", type: "alert", title: "Utilization trending up", detail: "Up 9 points week over week; forecast to clear 90% within 5 days.", timestamp: "Dec 3 · 14:02" },
  { id: "ev11", poolId: "a2", poolName: "US-East GPU Pool A2", type: "renewal", title: "Renewal due in 15 days", detail: "6-month term expires Dec 20; renewal quote attached.", timestamp: "Dec 3 · 09:47" },
  { id: "ev12", poolId: "b1", poolName: "US-West CPU Pool B1", type: "transfer", title: "80 units transferred in", detail: "Received from SA-East CPU Pool G1.", timestamp: "Dec 2 · 21:33" },
  { id: "ev13", poolId: "f1", poolName: "AP-Northeast GPU Pool F1", type: "renewal", title: "Renewal due in 13 days", detail: "6-month term expires Dec 18; owner notified.", timestamp: "Dec 2 · 17:09" },
  { id: "ev14", poolId: "a3", poolName: "US-East Memory Pool A3", type: "transfer", title: "25 units transferred out", detail: "Reassigned to US-West Memory Pool B2.", timestamp: "Dec 2 · 10:52" },
  { id: "ev15", poolId: "c2", poolName: "EU-West CPU Pool C2", type: "overage", title: "Overage burst", detail: "Utilization crossed 101% of committed for 25 minutes.", timestamp: "Dec 1 · 23:16" },
  { id: "ev16", poolId: "e2", poolName: "AP-Southeast CPU Pool E2", type: "alert", title: "Idle capacity flagged", detail: "Below 25% utilization for 4 straight days.", timestamp: "Dec 1 · 08:30" },
];

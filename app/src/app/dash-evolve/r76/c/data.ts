/**
 * Deterministic data + value generators for the Keel status terminal.
 *
 * Hard rule: no Math.random / Date.now / bare `new Date()` anywhere in this module. Every grid
 * value is derived from fixed literals run through a seeded sine-hash ("wobble"), so the same
 * (service, region, range) triple always produces the same number. Two cells are additionally
 * forced into "maintenance" and two into "critical" by a fixed lookup table — representing a
 * scheduled window and a live incident respectively — because the natural multiplier range
 * (region factor x range factor, ~1.0-1.75x) never reaches the 2.4x critical ratio on its own,
 * and maintenance is a scheduling fact, not a latency reading.
 */

export type ServiceGroup = "Core" | "Data" | "Edge";
export type CellStatus = "healthy" | "degraded" | "critical" | "maintenance";
export type TimeRangeKey = "live" | "1h" | "24h" | "7d";
export type AlertSeverity = "critical" | "warning" | "info";

export interface ServiceDef {
  id: string;
  name: string;
  group: ServiceGroup;
  baseLatencyMs: number;
  uptime30d: number;
}

export interface RegionDef {
  id: string;
  name: string;
  code: string;
  factor: number;
}

export interface TimeRangeDef {
  key: TimeRangeKey;
  label: string;
  fullLabel: string;
  factor: number;
}

export const SERVICES: ServiceDef[] = [
  { id: "api-gateway", name: "API Gateway", group: "Core", baseLatencyMs: 38, uptime30d: 99.98 },
  { id: "auth-service", name: "Auth Service", group: "Core", baseLatencyMs: 44, uptime30d: 99.97 },
  { id: "payments-core", name: "Payments Core", group: "Core", baseLatencyMs: 61, uptime30d: 99.92 },
  { id: "checkout-api", name: "Checkout API", group: "Core", baseLatencyMs: 47, uptime30d: 99.95 },
  { id: "search-index", name: "Search Index", group: "Data", baseLatencyMs: 74, uptime30d: 99.89 },
  { id: "analytics-pipeline", name: "Analytics Pipeline", group: "Data", baseLatencyMs: 96, uptime30d: 99.81 },
  { id: "billing-ledger", name: "Billing Ledger", group: "Data", baseLatencyMs: 58, uptime30d: 99.9 },
  { id: "notifications", name: "Notifications", group: "Edge", baseLatencyMs: 33, uptime30d: 99.96 },
  { id: "cdn-edge", name: "CDN Edge", group: "Edge", baseLatencyMs: 22, uptime30d: 99.99 },
];

export const REGIONS: RegionDef[] = [
  { id: "use1", name: "US East", code: "us-east-1", factor: 1.0 },
  { id: "usw2", name: "US West", code: "us-west-2", factor: 1.08 },
  { id: "euw1", name: "EU West", code: "eu-west-1", factor: 1.22 },
  { id: "euc1", name: "EU Central", code: "eu-central-1", factor: 1.26 },
  { id: "apse1", name: "AP Southeast", code: "ap-southeast-1", factor: 1.55 },
  { id: "apne1", name: "AP Northeast", code: "ap-northeast-1", factor: 1.48 },
];

export const TIME_RANGES: TimeRangeDef[] = [
  { key: "live", label: "Live", fullLabel: "Live", factor: 1.0 },
  { key: "1h", label: "1h", fullLabel: "Past hour", factor: 1.04 },
  { key: "24h", label: "24h", fullLabel: "Past 24 hours", factor: 0.95 },
  { key: "7d", label: "7d", fullLabel: "Past 7 days", factor: 1.12 },
];

/** Fixed scheduled-maintenance windows: service|region pairs, always maintenance, every range. */
const MAINTENANCE_CELLS = new Set<string>(["analytics-pipeline|euc1", "cdn-edge|apne1"]);

/** Fixed live-incident overrides: service|region pairs forced to critical with a bumped reading. */
const FORCED_CRITICAL: Record<string, number> = {
  "payments-core|apse1": 2.61,
  "search-index|apne1": 2.6,
};

/** Seeded pseudo-noise in [-1, 1]. Deterministic: same inputs always produce the same output. */
function wobble(a: number, b: number, c: number): number {
  return Math.sin(a * 12.9898 + b * 78.233 + c * 37.719);
}

export interface GridCellData {
  serviceIndex: number;
  regionIndex: number;
  serviceId: string;
  regionId: string;
  latencyMs: number;
  status: CellStatus;
}

export function computeCell(serviceIndex: number, regionIndex: number, rangeIndex: number): GridCellData {
  const service = SERVICES[serviceIndex];
  const region = REGIONS[regionIndex];
  const range = TIME_RANGES[rangeIndex];
  const key = `${service.id}|${region.id}`;

  if (MAINTENANCE_CELLS.has(key)) {
    return {
      serviceIndex,
      regionIndex,
      serviceId: service.id,
      regionId: region.id,
      latencyMs: 0,
      status: "maintenance",
    };
  }

  if (key in FORCED_CRITICAL) {
    const latencyMs = Math.round(service.baseLatencyMs * FORCED_CRITICAL[key]);
    return { serviceIndex, regionIndex, serviceId: service.id, regionId: region.id, latencyMs, status: "critical" };
  }

  const noise = wobble(serviceIndex + 1, regionIndex + 1, rangeIndex + 1) * 9;
  const raw = service.baseLatencyMs * region.factor * range.factor + noise;
  const latencyMs = Math.max(8, Math.round(raw));

  let status: CellStatus = "healthy";
  if (latencyMs > service.baseLatencyMs * 2.4) status = "critical";
  else if (latencyMs > service.baseLatencyMs * 1.6) status = "degraded";

  return { serviceIndex, regionIndex, serviceId: service.id, regionId: region.id, latencyMs, status };
}

export interface GridSnapshot {
  cells: GridCellData[][];
  avgLatency: number;
  degradedCount: number;
  criticalCount: number;
  maintenanceCount: number;
  healthyCount: number;
  totalCount: number;
}

export function buildGrid(rangeIndex: number): GridSnapshot {
  const cells: GridCellData[][] = SERVICES.map((_, si) => REGIONS.map((_, ri) => computeCell(si, ri, rangeIndex)));

  let sum = 0;
  let measured = 0;
  let degraded = 0;
  let critical = 0;
  let maintenance = 0;
  let healthy = 0;

  for (const row of cells) {
    for (const cell of row) {
      if (cell.status === "maintenance") {
        maintenance += 1;
        continue;
      }
      sum += cell.latencyMs;
      measured += 1;
      if (cell.status === "degraded") degraded += 1;
      else if (cell.status === "critical") critical += 1;
      else healthy += 1;
    }
  }

  return {
    cells,
    avgLatency: measured > 0 ? Math.round((sum / measured) * 100) / 100 : 0,
    degradedCount: degraded,
    criticalCount: critical,
    maintenanceCount: maintenance,
    healthyCount: healthy,
    totalCount: SERVICES.length * REGIONS.length,
  };
}

export const FLEET_UPTIME_30D =
  Math.round((SERVICES.reduce((acc, s) => acc + s.uptime30d, 0) / SERVICES.length) * 100) / 100;

export interface AlertItem {
  id: string;
  severity: AlertSeverity;
  title: string;
  detail: string;
  serviceId: string;
  regionId: string;
  timeLabel: string;
  trend: number[];
}

export const ALERTS: AlertItem[] = [
  {
    id: "al-01",
    severity: "critical",
    title: "Payments Core latency breach",
    detail: "p99 crossed the 220ms SLO for six consecutive probes.",
    serviceId: "payments-core",
    regionId: "apse1",
    timeLabel: "2m ago",
    trend: [0.31, 0.38, 0.44, 0.52, 0.61, 0.74, 0.69, 0.86],
  },
  {
    id: "al-02",
    severity: "critical",
    title: "Search Index timeout spike",
    detail: "Query timeouts up 4x against the regional replica.",
    serviceId: "search-index",
    regionId: "apne1",
    timeLabel: "9m ago",
    trend: [0.22, 0.27, 0.41, 0.39, 0.58, 0.71, 0.77, 0.83],
  },
  {
    id: "al-03",
    severity: "warning",
    title: "Billing Ledger queue backlog",
    detail: "Write queue depth trending up for the past 3 checks.",
    serviceId: "billing-ledger",
    regionId: "euc1",
    timeLabel: "24m ago",
    trend: [0.18, 0.24, 0.21, 0.33, 0.37, 0.4, 0.46, 0.51],
  },
  {
    id: "al-04",
    severity: "warning",
    title: "Checkout API elevated retries",
    detail: "Retry rate above baseline on the EU West path.",
    serviceId: "checkout-api",
    regionId: "euw1",
    timeLabel: "41m ago",
    trend: [0.29, 0.31, 0.28, 0.35, 0.42, 0.39, 0.44, 0.47],
  },
  {
    id: "al-05",
    severity: "info",
    title: "Analytics Pipeline maintenance window",
    detail: "Scheduled compaction, read traffic unaffected.",
    serviceId: "analytics-pipeline",
    regionId: "euc1",
    timeLabel: "1h ago",
    trend: [0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4, 0.4],
  },
  {
    id: "al-06",
    severity: "info",
    title: "CDN Edge node rotation",
    detail: "Scheduled POP rotation, no customer-facing impact.",
    serviceId: "cdn-edge",
    regionId: "apne1",
    timeLabel: "3h ago",
    trend: [0.35, 0.35, 0.36, 0.35, 0.34, 0.35, 0.35, 0.35],
  },
];

export function serviceById(id: string): ServiceDef | undefined {
  return SERVICES.find((s) => s.id === id);
}

export function regionById(id: string): RegionDef | undefined {
  return REGIONS.find((r) => r.id === id);
}

export function indexOfService(id: string): number {
  return SERVICES.findIndex((s) => s.id === id);
}

export function indexOfRegion(id: string): number {
  return REGIONS.findIndex((r) => r.id === id);
}

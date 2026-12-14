import { clamp, pad2 } from "./lib";

export type Metric = "cpu" | "memory" | "disk";
export type TimeRange = "today" | "week";

export interface Cluster {
  id: string;
  label: string;
  region: string;
  /** Relative traffic weight — busier clusters run hotter at the same hour. */
  weight: number;
  /** Fixed per-cluster quirk added after scaling (can be negative). */
  offset: number;
}

export interface Column {
  id: string;
  label: string;
  /** Shown in the grid header; the hourly axis only prints every 3rd hour to
   * stay legible at 24 columns — every column still carries a full `label`
   * for cell tooltips, aria-labels and the table view. */
  shortLabel: string;
}

export interface FlatRow {
  id: string;
  clusterId: string;
  clusterLabel: string;
  region: string;
  columnId: string;
  columnLabel: string;
  value: number;
}

/* ───────────────────────── fixed reference data ─────────────────────────
   Everything below is a plain literal or a plain arithmetic formula over
   literals — no Math.random, no Date.now, no bare `new Date()`. */

export const CLUSTERS: Cluster[] = [
  { id: "use1", label: "use1-prod", region: "US East (N. Virginia)", weight: 1.08, offset: 4 },
  { id: "usw2", label: "usw2-prod", region: "US West (Oregon)", weight: 0.9, offset: 0 },
  { id: "euw1", label: "euw1-prod", region: "EU West (Ireland)", weight: 1.0, offset: 1 },
  { id: "euc1", label: "euc1-prod", region: "EU Central (Frankfurt)", weight: 0.84, offset: -2 },
  { id: "apse1", label: "apse1-prod", region: "AP Southeast (Singapore)", weight: 0.95, offset: 0 },
  { id: "apne1", label: "apne1-prod", region: "AP Northeast (Tokyo)", weight: 1.04, offset: 2 },
  { id: "sae1", label: "sae1-prod", region: "SA East (São Paulo)", weight: 0.7, offset: -3 },
];

export const HOUR_COLUMNS: Column[] = Array.from({ length: 24 }, (_, h) => ({
  id: String(h),
  label: `${pad2(h)}:00`,
  shortLabel: h % 3 === 0 ? pad2(h) : "",
}));

const WEEKDAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const WEEK_COLUMNS: Column[] = WEEKDAY_NAMES.map((name, i) => ({
  id: name.toLowerCase(),
  label: name,
  shortLabel: name,
}));

export function getColumns(timeRange: TimeRange): Column[] {
  return timeRange === "today" ? HOUR_COLUMNS : WEEK_COLUMNS;
}

/** 0–1 shape of a typical business day / week per metric. Hand-authored so
 * each metric has a genuinely different, plausible pattern rather than a
 * single curve rescaled three ways: CPU tracks request traffic, memory
 * accumulates and drains more slowly, disk I/O spikes during the overnight
 * backup window and otherwise sits lower during the day. */
const CPU_HOUR_CURVE = [
  0.16, 0.13, 0.11, 0.1, 0.12, 0.18, 0.3, 0.46, 0.63, 0.77, 0.87, 0.93, 0.97, 0.98, 0.96, 0.92, 0.87, 0.79, 0.68, 0.55,
  0.42, 0.32, 0.25, 0.2,
];
const MEMORY_HOUR_CURVE = [
  0.34, 0.31, 0.29, 0.28, 0.29, 0.33, 0.4, 0.49, 0.58, 0.66, 0.73, 0.78, 0.82, 0.85, 0.87, 0.88, 0.87, 0.84, 0.79,
  0.71, 0.62, 0.53, 0.45, 0.39,
];
const DISK_HOUR_CURVE = [
  0.3, 0.42, 0.74, 0.81, 0.52, 0.28, 0.22, 0.26, 0.34, 0.42, 0.48, 0.52, 0.55, 0.56, 0.55, 0.53, 0.5, 0.46, 0.4, 0.35,
  0.32, 0.3, 0.29, 0.28,
];

const CPU_WEEK_CURVE = [0.88, 0.92, 0.95, 0.93, 0.86, 0.45, 0.33];
const MEMORY_WEEK_CURVE = [0.78, 0.82, 0.85, 0.84, 0.8, 0.52, 0.42];
// Weekend maintenance / archival jobs push disk slightly above weekday daytime levels.
const DISK_WEEK_CURVE = [0.6, 0.55, 0.58, 0.62, 0.57, 0.7, 0.68];

const CURVES: Record<Metric, Record<TimeRange, number[]>> = {
  cpu: { today: CPU_HOUR_CURVE, week: CPU_WEEK_CURVE },
  memory: { today: MEMORY_HOUR_CURVE, week: MEMORY_WEEK_CURVE },
  disk: { today: DISK_HOUR_CURVE, week: DISK_WEEK_CURVE },
};

const METRIC_BASE: Record<Metric, number> = { cpu: 92, memory: 86, disk: 78 };

export const METRIC_LABEL: Record<Metric, string> = { cpu: "CPU", memory: "Memory", disk: "Disk I/O" };
export const METRIC_UNIT: Record<Metric, string> = { cpu: "% vCPU", memory: "% RSS", disk: "% busy" };

/** matrix[clusterIndex][columnIndex] — rounded integer percent, clamped 0–100. */
export function buildMatrix(metric: Metric, timeRange: TimeRange): number[][] {
  const curve = CURVES[metric][timeRange];
  const base = METRIC_BASE[metric];
  return CLUSTERS.map((cluster) => curve.map((c) => clamp(Math.round(base * c * cluster.weight + cluster.offset), 0, 100)));
}

export function flattenRows(metric: Metric, timeRange: TimeRange): FlatRow[] {
  const columns = getColumns(timeRange);
  const matrix = buildMatrix(metric, timeRange);
  const rows: FlatRow[] = [];
  CLUSTERS.forEach((cluster, ri) => {
    columns.forEach((col, ci) => {
      rows.push({
        id: `${cluster.id}__${col.id}`,
        clusterId: cluster.id,
        clusterLabel: cluster.label,
        region: cluster.region,
        columnId: col.id,
        columnLabel: col.label,
        value: matrix[ri][ci],
      });
    });
  });
  return rows;
}

export function getClusterSeries(metric: Metric, timeRange: TimeRange, clusterId: string): number[] {
  const ri = CLUSTERS.findIndex((c) => c.id === clusterId);
  if (ri === -1) return [];
  return buildMatrix(metric, timeRange)[ri];
}

export interface ColumnRankRow {
  clusterId: string;
  clusterLabel: string;
  region: string;
  value: number;
}

export function getColumnRanking(metric: Metric, timeRange: TimeRange, columnId: string): ColumnRankRow[] {
  const columns = getColumns(timeRange);
  const ci = columns.findIndex((c) => c.id === columnId);
  if (ci === -1) return [];
  const matrix = buildMatrix(metric, timeRange);
  return CLUSTERS.map((cluster, ri) => ({
    clusterId: cluster.id,
    clusterLabel: cluster.label,
    region: cluster.region,
    value: matrix[ri][ci],
  })).sort((a, b) => b.value - a.value);
}

/** Per-column average across every cluster — the fleet-wide default series
 * shown in the drill-down panel when nothing is selected yet. */
export function fleetAverageSeries(metric: Metric, timeRange: TimeRange): number[] {
  const matrix = buildMatrix(metric, timeRange);
  const columns = getColumns(timeRange);
  return columns.map((_, ci) => {
    const sum = matrix.reduce((acc, row) => acc + row[ci], 0);
    return Math.round((sum / matrix.length) * 10) / 10;
  });
}

export interface FleetStats {
  avg: number;
  max: number;
  maxClusterLabel: string;
  maxColumnLabel: string;
  overCount: number;
  total: number;
}

/** Every number here is derived from `buildMatrix`, so it always reconciles
 * with whatever the grid/table are currently rendering — never a separate
 * hand-authored figure. */
export function fleetStats(metric: Metric, timeRange: TimeRange, threshold = 75): FleetStats {
  const matrix = buildMatrix(metric, timeRange);
  const columns = getColumns(timeRange);
  let sum = 0;
  let count = 0;
  let max = -Infinity;
  let maxRi = 0;
  let maxCi = 0;
  let overCount = 0;
  matrix.forEach((row, ri) => {
    row.forEach((value, ci) => {
      sum += value;
      count += 1;
      if (value > max) {
        max = value;
        maxRi = ri;
        maxCi = ci;
      }
      if (value >= threshold) overCount += 1;
    });
  });
  return {
    avg: Math.round((sum / count) * 10) / 10,
    max,
    maxClusterLabel: CLUSTERS[maxRi].label,
    maxColumnLabel: columns[maxCi].label,
    overCount,
    total: count,
  };
}

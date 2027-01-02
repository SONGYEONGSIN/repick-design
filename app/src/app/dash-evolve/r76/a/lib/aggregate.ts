import type { LogEvent } from "../data";

export type HourBucket = {
  hour: number;
  total: number;
  errorCount: number;
  warnCount: number;
  infoCount: number;
};

/**
 * Groups a (possibly filtered) event list into the 24 hourly buckets.
 * Bucket totals are derived by summing over the SAME array that produces the headline count,
 * so headline === sum(bucket.total) by construction — never two hand-maintained numbers.
 */
export function bucketByHour(events: LogEvent[]): HourBucket[] {
  const buckets: HourBucket[] = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    total: 0,
    errorCount: 0,
    warnCount: 0,
    infoCount: 0,
  }));
  for (const e of events) {
    const b = buckets[e.hour];
    b.total += 1;
    if (e.level === "error") b.errorCount += 1;
    else if (e.level === "warn") b.warnCount += 1;
    else b.infoCount += 1;
  }
  return buckets;
}

/** Average latency per hour bucket, for the latency sparkline. Empty buckets fall back to 0. */
export function avgLatencyByHour(events: LogEvent[]): number[] {
  const sums = Array.from({ length: 24 }, () => 0);
  const counts = Array.from({ length: 24 }, () => 0);
  for (const e of events) {
    sums[e.hour] += e.latencyMs;
    counts[e.hour] += 1;
  }
  return sums.map((sum, i) => (counts[i] === 0 ? 0 : Math.round(sum / counts[i])));
}

export function errorRatePct(bucket: HourBucket): number {
  if (bucket.total === 0) return 0;
  return Math.round((bucket.errorCount / bucket.total) * 100);
}

export function formatHourLabel(hour: number): string {
  const h = hour % 24;
  return `${h.toString().padStart(2, "0")}:00`;
}

export function formatHourRange(hour: number): string {
  const start = hour % 24;
  const end = (hour + 1) % 24;
  return `${start.toString().padStart(2, "0")}:00–${end.toString().padStart(2, "0")}:00`;
}

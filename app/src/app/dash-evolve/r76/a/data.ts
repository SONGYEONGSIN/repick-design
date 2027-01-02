// Deterministic dummy data for the Tracebase log-search console.
// No Math.random / Date.now / bare `new Date()` anywhere: every field below is produced from a
// fixed base array by plain index arithmetic (modulo cycles), so the data set is 100% reproducible.

export type Level = "info" | "warn" | "error";

export type LogEvent = {
  id: string;
  hour: number; // 0-23, the bucket this event belongs to
  time: string; // fixed-width 24h HH:MM:SS
  service: string;
  serviceInitials: string;
  level: Level;
  status: number;
  latencyMs: number;
  message: string;
  region: string;
};

export const SERVICES = [
  { name: "checkout-api", initials: "CK" },
  { name: "auth-api", initials: "AU" },
  { name: "payments-api", initials: "PA" },
  { name: "search-api", initials: "SE" },
  { name: "notifications-svc", initials: "NO" },
] as const;

export const REGIONS = ["us-east-1", "us-west-2", "eu-west-1"] as const;

const STATUS_CYCLE = [200, 201, 200, 404, 500, 200, 403, 502, 200, 201, 400, 200, 503, 200, 401];

function levelForStatus(status: number): Level {
  if (status >= 500) return "error";
  if (status >= 400) return "warn";
  return "info";
}

const ERROR_MESSAGES = [
  "Upstream timeout after 3 retries",
  "Database connection pool exhausted",
  "Unhandled exception in payment capture",
  "Redis cluster failover triggered",
];
const WARN_MESSAGES = [
  "Invalid API key on request",
  "Rate limit threshold reached",
  "Request payload exceeded size limit",
  "Deprecated endpoint called",
];
const INFO_MESSAGES = [
  "Request completed successfully",
  "Cache hit for session lookup",
  "Webhook delivered to subscriber",
  "Background job completed",
];

function messageFor(level: Level, i: number): string {
  if (level === "error") return ERROR_MESSAGES[i % ERROR_MESSAGES.length];
  if (level === "warn") return WARN_MESSAGES[i % WARN_MESSAGES.length];
  return INFO_MESSAGES[i % INFO_MESSAGES.length];
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

// Base pass: exactly two events per hour (0-23), 48 rows.
const BASE_HOURS: number[] = Array.from({ length: 48 }, (_, i) => i % 24);
// Extra hand-picked rows to shape business-hour peaks (09-11, 13-15, 20-21) into the histogram.
const PEAK_HOURS: number[] = [9, 9, 10, 10, 11, 13, 14, 14, 15, 15, 20, 20, 21];

const ALL_HOURS: number[] = [...BASE_HOURS, ...PEAK_HOURS];

export const LOG_EVENTS: LogEvent[] = ALL_HOURS.map((hour, i) => {
  const status = STATUS_CYCLE[i % STATUS_CYCLE.length];
  const level = levelForStatus(status);
  const service = SERVICES[i % SERVICES.length];
  const region = REGIONS[i % REGIONS.length];
  const latencyMs = 40 + ((i * 53) % 420);
  const minute = (i * 17) % 60;
  const second = (i * 29) % 60;
  return {
    id: `evt-${1000 + i}`,
    hour,
    time: `${pad2(hour)}:${pad2(minute)}:${pad2(second)}`,
    service: service.name,
    serviceInitials: service.initials,
    level,
    status,
    latencyMs,
    message: messageFor(level, i),
    region,
  };
});

export const TOTAL_EVENT_COUNT = LOG_EVENTS.length;

// Sanity: hourly bucket counts always sum exactly to TOTAL_EVENT_COUNT because they are derived
// from the same source array by straight grouping (see lib/aggregate.ts) — never hand-typed twice.

// Gridline — deterministic demo data for the edge network dashboard.
// No Math.random / Date.now / new Date anywhere: every number below is a literal,
// hand-authored value so server and client render byte-identical markup.

export type Period = "24h" | "7d" | "30d";
export type Status = "healthy" | "degraded" | "incident";

export interface RegionMetrics {
  requests: number; // raw request count served in the window
  p95: number; // p95 latency, ms
  uptime: number; // percent, e.g. 99.985
  errorRate: number; // percent
  status: Status;
  trendPct: number; // signed % change vs the prior window
  spark: number[]; // 8-point illustrative trend (relative request volume)
}

export interface Region {
  id: string;
  code: string; // airport-style PoP code
  name: string;
  city: string;
  country: string;
  x: number; // position on the 0..760 map canvas
  y: number; // position on the 0..420 map canvas
  metrics: Record<Period, RegionMetrics>;
}

export const PERIODS: { id: Period; label: string }[] = [
  { id: "24h", label: "24h" },
  { id: "7d", label: "7d" },
  { id: "30d", label: "30d" },
];

export const REGIONS: Region[] = [
  {
    id: "usw2",
    code: "PDX",
    name: "US West",
    city: "The Dalles",
    country: "United States",
    x: 95,
    y: 130,
    metrics: {
      "24h": { requests: 184_320_000, p95: 38, uptime: 99.990, errorRate: 0.012, status: "healthy", trendPct: 2.1, spark: [61, 64, 59, 68, 72, 70, 75, 78] },
      "7d": { requests: 1_252_400_000, p95: 37, uptime: 99.991, errorRate: 0.011, status: "healthy", trendPct: 3.4, spark: [410, 428, 402, 440, 455, 462, 470, 478] },
      "30d": { requests: 5_389_000_000, p95: 37, uptime: 99.992, errorRate: 0.010, status: "healthy", trendPct: 4.8, spark: [1760, 1790, 1820, 1850, 1880, 1910, 1940, 1970] },
    },
  },
  {
    id: "use1",
    code: "IAD",
    name: "US East",
    city: "Ashburn",
    country: "United States",
    x: 176,
    y: 150,
    metrics: {
      "24h": { requests: 241_880_000, p95: 41, uptime: 99.985, errorRate: 0.015, status: "healthy", trendPct: 1.4, spark: [78, 81, 76, 85, 88, 90, 93, 96] },
      "7d": { requests: 1_639_600_000, p95: 40, uptime: 99.987, errorRate: 0.014, status: "healthy", trendPct: 2.0, spark: [540, 552, 538, 565, 572, 580, 588, 596] },
      "30d": { requests: 7_046_000_000, p95: 40, uptime: 99.988, errorRate: 0.013, status: "healthy", trendPct: 3.1, spark: [2320, 2360, 2400, 2440, 2470, 2500, 2530, 2560] },
    },
  },
  {
    id: "sae1",
    code: "GRU",
    name: "South America East",
    city: "São Paulo",
    country: "Brazil",
    x: 228,
    y: 300,
    metrics: {
      "24h": { requests: 62_430_000, p95: 71, uptime: 99.912, errorRate: 0.064, status: "healthy", trendPct: 3.6, spark: [19, 20, 19, 22, 23, 24, 25, 26] },
      "7d": { requests: 421_600_000, p95: 69, uptime: 99.920, errorRate: 0.058, status: "healthy", trendPct: 4.1, spark: [130, 136, 132, 142, 146, 150, 154, 158] },
      "30d": { requests: 1_813_000_000, p95: 68, uptime: 99.928, errorRate: 0.054, status: "healthy", trendPct: 5.3, spark: [560, 575, 590, 605, 618, 630, 642, 655] },
    },
  },
  {
    id: "euw1",
    code: "DUB",
    name: "Europe West",
    city: "Dublin",
    country: "Ireland",
    x: 345,
    y: 100,
    metrics: {
      "24h": { requests: 198_540_000, p95: 44, uptime: 99.978, errorRate: 0.021, status: "healthy", trendPct: 0.8, spark: [64, 67, 63, 70, 73, 75, 78, 80] },
      "7d": { requests: 1_347_200_000, p95: 43, uptime: 99.980, errorRate: 0.019, status: "healthy", trendPct: 1.6, spark: [440, 452, 438, 462, 468, 474, 480, 486] },
      "30d": { requests: 5_795_000_000, p95: 43, uptime: 99.982, errorRate: 0.018, status: "healthy", trendPct: 2.4, spark: [1900, 1930, 1960, 1990, 2010, 2040, 2060, 2090] },
    },
  },
  {
    id: "euc1",
    code: "FRA",
    name: "Europe Central",
    city: "Frankfurt",
    country: "Germany",
    x: 378,
    y: 118,
    metrics: {
      "24h": { requests: 176_210_000, p95: 46, uptime: 99.981, errorRate: 0.018, status: "healthy", trendPct: 1.1, spark: [57, 59, 56, 62, 64, 66, 69, 71] },
      "7d": { requests: 1_196_800_000, p95: 45, uptime: 99.982, errorRate: 0.017, status: "healthy", trendPct: 1.2, spark: [392, 400, 390, 408, 414, 420, 426, 432] },
      "30d": { requests: 5_151_000_000, p95: 45, uptime: 99.983, errorRate: 0.016, status: "healthy", trendPct: 1.9, spark: [1690, 1715, 1740, 1765, 1785, 1805, 1825, 1850] },
    },
  },
  {
    id: "afs1",
    code: "CPT",
    name: "Africa South",
    city: "Cape Town",
    country: "South Africa",
    x: 398,
    y: 330,
    metrics: {
      "24h": { requests: 28_960_000, p95: 98, uptime: 99.401, errorRate: 0.312, status: "degraded", trendPct: -4.2, spark: [11, 10, 9, 10, 8, 7, 8, 7] },
      "7d": { requests: 214_300_000, p95: 79, uptime: 99.710, errorRate: 0.146, status: "degraded", trendPct: 1.8, spark: [58, 54, 50, 52, 55, 58, 61, 63] },
      "30d": { requests: 927_000_000, p95: 72, uptime: 99.845, errorRate: 0.098, status: "healthy", trendPct: 8.6, spark: [240, 255, 268, 280, 292, 300, 308, 315] },
    },
  },
  {
    id: "aps1",
    code: "BOM",
    name: "Asia Pacific South",
    city: "Mumbai",
    country: "India",
    x: 540,
    y: 195,
    metrics: {
      "24h": { requests: 143_780_000, p95: 63, uptime: 99.935, errorRate: 0.048, status: "healthy", trendPct: 5.8, spark: [42, 44, 46, 49, 52, 55, 58, 60] },
      "7d": { requests: 976_400_000, p95: 60, uptime: 99.942, errorRate: 0.042, status: "healthy", trendPct: 6.4, spark: [280, 292, 305, 318, 330, 342, 354, 366] },
      "30d": { requests: 4_208_000_000, p95: 58, uptime: 99.951, errorRate: 0.037, status: "healthy", trendPct: 9.2, spark: [1150, 1210, 1270, 1330, 1390, 1440, 1490, 1540] },
    },
  },
  {
    id: "apse1",
    code: "SIN",
    name: "Asia Pacific Southeast",
    city: "Singapore",
    country: "Singapore",
    x: 598,
    y: 238,
    metrics: {
      "24h": { requests: 211_050_000, p95: 112, uptime: 97.820, errorRate: 1.840, status: "incident", trendPct: -9.3, spark: [78, 76, 70, 60, 52, 48, 55, 62] },
      "7d": { requests: 1_432_900_000, p95: 58, uptime: 99.945, errorRate: 0.041, status: "healthy", trendPct: 1.9, spark: [520, 480, 440, 470, 500, 510, 515, 520] },
      "30d": { requests: 6_179_000_000, p95: 56, uptime: 99.958, errorRate: 0.032, status: "healthy", trendPct: 0.4, spark: [2080, 2050, 2030, 2060, 2090, 2110, 2120, 2140] },
    },
  },
  {
    id: "apne1",
    code: "NRT",
    name: "Asia Pacific Northeast",
    city: "Tokyo",
    country: "Japan",
    x: 662,
    y: 158,
    metrics: {
      "24h": { requests: 168_640_000, p95: 52, uptime: 99.968, errorRate: 0.026, status: "healthy", trendPct: 0.6, spark: [54, 55, 53, 56, 57, 58, 59, 61] },
      "7d": { requests: 1_143_200_000, p95: 51, uptime: 99.969, errorRate: 0.025, status: "healthy", trendPct: 0.9, spark: [365, 370, 368, 375, 378, 382, 386, 390] },
      "30d": { requests: 4_926_000_000, p95: 50, uptime: 99.971, errorRate: 0.023, status: "healthy", trendPct: 1.5, spark: [1600, 1615, 1630, 1645, 1655, 1665, 1675, 1690] },
    },
  },
  {
    id: "aue1",
    code: "SYD",
    name: "Australia East",
    city: "Sydney",
    country: "Australia",
    x: 682,
    y: 318,
    metrics: {
      "24h": { requests: 54_920_000, p95: 67, uptime: 99.902, errorRate: 0.071, status: "healthy", trendPct: 2.9, spark: [17, 18, 17, 19, 20, 21, 22, 23] },
      "7d": { requests: 372_600_000, p95: 66, uptime: 99.905, errorRate: 0.068, status: "healthy", trendPct: 3.2, spark: [115, 118, 116, 122, 125, 128, 131, 134] },
      "30d": { requests: 1_604_000_000, p95: 65, uptime: 99.912, errorRate: 0.062, status: "healthy", trendPct: 4.0, spark: [500, 510, 520, 530, 540, 550, 560, 570] },
    },
  },
];

export interface Pop {
  id: string;
  regionId: string;
  regionCode: string;
  facility: string;
  tier: "Primary" | "Secondary";
  status: Status;
  latencyMs: number;
  capacityPct: number;
  lastIncident: string; // literal fixed date, never computed
}

export const POPS: Pop[] = [
  { id: "pdx-1", regionId: "usw2", regionCode: "PDX", facility: "PDX-1 · The Dalles DC2", tier: "Primary", status: "healthy", latencyMs: 36, capacityPct: 58, lastIncident: "2026-09-02" },
  { id: "pdx-2", regionId: "usw2", regionCode: "PDX", facility: "PDX-2 · The Dalles DC4", tier: "Secondary", status: "healthy", latencyMs: 41, capacityPct: 44, lastIncident: "—" },
  { id: "iad-1", regionId: "use1", regionCode: "IAD", facility: "IAD-1 · Ashburn DC7", tier: "Primary", status: "healthy", latencyMs: 39, capacityPct: 71, lastIncident: "2026-08-14" },
  { id: "iad-2", regionId: "use1", regionCode: "IAD", facility: "IAD-2 · Ashburn DC9", tier: "Secondary", status: "healthy", latencyMs: 44, capacityPct: 52, lastIncident: "—" },
  { id: "gru-1", regionId: "sae1", regionCode: "GRU", facility: "GRU-1 · São Paulo DC1", tier: "Primary", status: "healthy", latencyMs: 68, capacityPct: 63, lastIncident: "2026-10-21" },
  { id: "gru-2", regionId: "sae1", regionCode: "GRU", facility: "GRU-2 · São Paulo DC2", tier: "Secondary", status: "healthy", latencyMs: 75, capacityPct: 39, lastIncident: "—" },
  { id: "dub-1", regionId: "euw1", regionCode: "DUB", facility: "DUB-1 · Dublin DC3", tier: "Primary", status: "healthy", latencyMs: 42, capacityPct: 67, lastIncident: "2026-07-30" },
  { id: "dub-2", regionId: "euw1", regionCode: "DUB", facility: "DUB-2 · Dublin DC5", tier: "Secondary", status: "healthy", latencyMs: 47, capacityPct: 48, lastIncident: "—" },
  { id: "fra-1", regionId: "euc1", regionCode: "FRA", facility: "FRA-1 · Frankfurt DC2", tier: "Primary", status: "healthy", latencyMs: 44, capacityPct: 69, lastIncident: "2026-09-18" },
  { id: "fra-2", regionId: "euc1", regionCode: "FRA", facility: "FRA-2 · Frankfurt DC6", tier: "Secondary", status: "healthy", latencyMs: 49, capacityPct: 41, lastIncident: "—" },
  { id: "cpt-1", regionId: "afs1", regionCode: "CPT", facility: "CPT-1 · Cape Town DC1", tier: "Primary", status: "degraded", latencyMs: 101, capacityPct: 88, lastIncident: "2026-12-09" },
  { id: "cpt-2", regionId: "afs1", regionCode: "CPT", facility: "CPT-2 · Cape Town DC2", tier: "Secondary", status: "healthy", latencyMs: 94, capacityPct: 54, lastIncident: "2026-11-02" },
  { id: "bom-1", regionId: "aps1", regionCode: "BOM", facility: "BOM-1 · Mumbai DC4", tier: "Primary", status: "healthy", latencyMs: 61, capacityPct: 74, lastIncident: "2026-10-05" },
  { id: "bom-2", regionId: "aps1", regionCode: "BOM", facility: "BOM-2 · Mumbai DC6", tier: "Secondary", status: "healthy", latencyMs: 66, capacityPct: 50, lastIncident: "—" },
  { id: "sin-1", regionId: "apse1", regionCode: "SIN", facility: "SIN-1 · Singapore DC1", tier: "Primary", status: "incident", latencyMs: 118, capacityPct: 92, lastIncident: "2026-12-09" },
  { id: "sin-2", regionId: "apse1", regionCode: "SIN", facility: "SIN-2 · Singapore DC3", tier: "Secondary", status: "degraded", latencyMs: 90, capacityPct: 81, lastIncident: "2026-12-09" },
  { id: "nrt-1", regionId: "apne1", regionCode: "NRT", facility: "NRT-1 · Tokyo DC2", tier: "Primary", status: "healthy", latencyMs: 50, capacityPct: 65, lastIncident: "2026-06-11" },
  { id: "nrt-2", regionId: "apne1", regionCode: "NRT", facility: "NRT-2 · Tokyo DC5", tier: "Secondary", status: "healthy", latencyMs: 55, capacityPct: 47, lastIncident: "—" },
  { id: "syd-1", regionId: "aue1", regionCode: "SYD", facility: "SYD-1 · Sydney DC1", tier: "Primary", status: "healthy", latencyMs: 64, capacityPct: 59, lastIncident: "2026-08-27" },
  { id: "syd-2", regionId: "aue1", regionCode: "SYD", facility: "SYD-2 · Sydney DC2", tier: "Secondary", status: "healthy", latencyMs: 71, capacityPct: 36, lastIncident: "—" },
];

export const STATUS_LABEL: Record<Status, string> = {
  healthy: "Healthy",
  degraded: "Degraded",
  incident: "Incident",
};

// Tailwind classes kept together so every surface (badge, dot, ring, map node) agrees
// on the same three-way palette: lime for healthy, amber for degraded, orange/red for incident.
export const STATUS_STYLE: Record<Status, { dot: string; badge: string; text: string; ring: string }> = {
  healthy: { dot: "bg-lime-500", badge: "bg-lime-50 text-lime-800 ring-1 ring-inset ring-lime-200", text: "text-lime-800", ring: "ring-lime-400" },
  degraded: { dot: "bg-amber-500", badge: "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200", text: "text-amber-800", ring: "ring-amber-400" },
  incident: { dot: "bg-red-500", badge: "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200", text: "text-red-700", ring: "ring-red-400" },
};

export function formatCompact(n: number, maximumFractionDigits = 1): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits,
    trailingZeroDisplay: "stripIfInteger",
  }).format(n);
}

export function formatInt(n: number): string {
  return new Intl.NumberFormat("en-US").format(n);
}

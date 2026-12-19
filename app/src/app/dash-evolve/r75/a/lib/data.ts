// Deterministic data model for "Delta" — an A/B experiment readout console.
//
// Every number here is a literal or is derived from one via plain arithmetic / Math.sin / Math.cos
// / Date.UTC (a pure static helper returning a plain number, not a Date instance) — there is no
// clock read and no pseudo-random source anywhere in this file, so the page renders byte-identical
// on the server and in the browser on every load. Every coordinate that lands in an SVG is rounded
// to 2 decimals at the point it is produced.

export type DeviceRow = {
  device: "Desktop" | "Mobile" | "Tablet";
  visitors: number;
  conversions: number;
};

export type DayPoint = {
  day: number; // 1..14
  label: string; // "Day 1".."Day 14"
  visitors: number;
  conversions: number;
  rate: number; // conversions / visitors
  revenuePerVisitor: number; // USD
};

export type Variant = {
  key: "control" | "treatment";
  name: string;
  series: DayPoint[];
  devices: DeviceRow[];
  totalVisitors: number;
  totalConversions: number;
  convRate: number;
  avgRevenuePerVisitor: number;
};

export type ExperimentStatus = "running" | "concluded" | "needs-review";

export type ExperimentMeta = {
  id: string;
  name: string;
  hypothesis: string;
  owner: string;
  ownerInitials: string;
  status: ExperimentStatus;
  runningDays: number;
  lastUpdated: string; // "2026-12-08" fixed ISO literal, formatted without instantiating a Date
};

const round2 = (n: number) => Math.round(n * 100) / 100;
const round4 = (n: number) => Math.round(n * 10000) / 10000;

function buildSeries(opts: {
  baseVisitors: number;
  baseRate: number;
  baseRevenue: number;
  rateAmp: number;
  ratePhase: number;
  visitorAmp: number;
  visitorPhase: number;
  revenueAmp: number;
  revenuePhase: number;
}): DayPoint[] {
  const { baseVisitors, baseRate, baseRevenue, rateAmp, ratePhase, visitorAmp, visitorPhase, revenueAmp, revenuePhase } = opts;
  const points: DayPoint[] = [];
  for (let d = 0; d < 14; d++) {
    const visitors = Math.round(baseVisitors * (1 + visitorAmp * Math.cos(0.52 * (d + visitorPhase))));
    const rate = round4(baseRate * (1 + rateAmp * Math.sin(0.46 * (d + ratePhase))));
    const conversions = Math.round(visitors * rate);
    const revenuePerVisitor = round2(baseRevenue * (1 + revenueAmp * Math.sin(0.39 * (d + revenuePhase))));
    points.push({ day: d + 1, label: `Day ${d + 1}`, visitors, conversions, rate, revenuePerVisitor });
  }
  return points;
}

function buildDevices(totalVisitors: number, totalConversions: number, splitSeed: number): DeviceRow[] {
  const desktopShare = round2(0.56 + 0.03 * Math.sin(splitSeed));
  const mobileShare = round2(0.34 - 0.02 * Math.cos(splitSeed * 1.3));
  const rows: { device: DeviceRow["device"]; share: number; rateMult: number }[] = [
    { device: "Desktop", share: desktopShare, rateMult: 1 + 0.08 * Math.sin(splitSeed * 0.8) },
    { device: "Mobile", share: mobileShare, rateMult: 1 - 0.1 * Math.cos(splitSeed * 0.6) },
    { device: "Tablet", share: round2(1 - desktopShare - mobileShare), rateMult: 1 + 0.04 * Math.sin(splitSeed * 1.7) },
  ];
  const baseRate = totalConversions / totalVisitors;
  let allocated = 0;
  return rows.map((r, i) => {
    const visitors = i === rows.length - 1 ? totalVisitors - allocated : Math.round(totalVisitors * r.share);
    allocated += visitors;
    const conversions = Math.round(visitors * baseRate * r.rateMult);
    return { device: r.device, visitors, conversions };
  });
}

function buildVariant(key: Variant["key"], name: string, seriesOpts: Parameters<typeof buildSeries>[0], splitSeed: number): Variant {
  const series = buildSeries(seriesOpts);
  const totalVisitors = series.reduce((sum, p) => sum + p.visitors, 0);
  const totalConversions = series.reduce((sum, p) => sum + p.conversions, 0);
  const convRate = totalConversions / totalVisitors;
  const avgRevenuePerVisitor = round2(series.reduce((sum, p) => sum + p.revenuePerVisitor, 0) / series.length);
  const devices = buildDevices(totalVisitors, totalConversions, splitSeed);
  return { key, name, series, devices, totalVisitors, totalConversions, convRate, avgRevenuePerVisitor };
}

export type ExperimentData = {
  meta: ExperimentMeta;
  control: Variant;
  treatment: Variant;
};

function buildExperiment(meta: ExperimentMeta, seed: number, upliftFactor: number, revenueUplift: number): ExperimentData {
  const control = buildVariant(
    "control",
    "Control",
    {
      baseVisitors: 1180 + seed * 40,
      baseRate: 0.03 + seed * 0.0025,
      baseRevenue: 36 + seed * 1.4,
      rateAmp: 0.14,
      ratePhase: seed * 1.1,
      visitorAmp: 0.07,
      visitorPhase: seed * 0.9,
      revenueAmp: 0.05,
      revenuePhase: seed * 1.4,
    },
    seed * 1.9 + 0.4,
  );
  const treatment = buildVariant(
    "treatment",
    "Treatment",
    {
      baseVisitors: 1180 + seed * 40,
      baseRate: (0.03 + seed * 0.0025) * upliftFactor,
      baseRevenue: (36 + seed * 1.4) * revenueUplift,
      rateAmp: 0.16,
      ratePhase: seed * 1.1 + 0.6,
      visitorAmp: 0.07,
      visitorPhase: seed * 0.9 + 0.3,
      revenueAmp: 0.06,
      revenuePhase: seed * 1.4 + 0.5,
    },
    seed * 1.9 + 1.7,
  );
  return { meta, control, treatment };
}

export const EXPERIMENTS: ExperimentData[] = [
  buildExperiment(
    {
      id: "checkout-button",
      name: "Checkout button color",
      hypothesis: "An indigo primary CTA lifts checkout completion over the current neutral-gray button.",
      owner: "Priya Nair",
      ownerInitials: "PN",
      status: "running",
      runningDays: 14,
      lastUpdated: "2026-12-10",
    },
    0,
    1.221,
    1.034,
  ),
  buildExperiment(
    {
      id: "pricing-layout",
      name: "Pricing page layout",
      hypothesis: "A 3-tier card layout converts better than the existing feature-comparison table.",
      owner: "Theo Marsh",
      ownerInitials: "TM",
      status: "running",
      runningDays: 11,
      lastUpdated: "2026-12-09",
    },
    1,
    1.084,
    1.071,
  ),
  buildExperiment(
    {
      id: "onboarding-length",
      name: "Onboarding flow length",
      hypothesis: "Collapsing onboarding to 3 steps reduces drop-off versus the current 6-step flow.",
      owner: "Priya Nair",
      ownerInitials: "PN",
      status: "needs-review",
      runningDays: 14,
      lastUpdated: "2026-12-08",
    },
    2,
    0.993,
    0.981,
  ),
  buildExperiment(
    {
      id: "search-ranking",
      name: "Search result ranking",
      hypothesis: "Boosting recently-updated docs in search ranking improves click-through on results.",
      owner: "Felix Okoro",
      ownerInitials: "FO",
      status: "concluded",
      runningDays: 21,
      lastUpdated: "2026-12-03",
    },
    3,
    1.047,
    1.012,
  ),
  buildExperiment(
    {
      id: "nav-collapse",
      name: "Sidebar nav collapse default",
      hypothesis: "Defaulting the sidebar to collapsed increases canvas interaction time on first session.",
      owner: "Theo Marsh",
      ownerInitials: "TM",
      status: "concluded",
      runningDays: 18,
      lastUpdated: "2026-11-29",
    },
    4,
    0.962,
    0.958,
  ),
];

export function getExperiment(id: string): ExperimentData {
  return EXPERIMENTS.find((e) => e.meta.id === id) ?? EXPERIMENTS[0];
}

export const compactFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  trailingZeroDisplay: "stripIfInteger",
  maximumFractionDigits: 1,
});

export const numberFormatter = new Intl.NumberFormat("en-US");

export const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const percentFormatter = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const dateFormatter = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

// "2026-12-10" -> "Dec 10". `Date.UTC` returns a plain numeric timestamp from fixed literal parts
// (no Date instance is ever constructed), and the formatter is pinned to UTC, so this renders
// byte-identical on the server and in the browser regardless of either one's local timezone.
export function formatFixedDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return dateFormatter.format(Date.UTC(y, m - 1, d));
}

export type PaneDelta = {
  visitors: number;
  conversions: number;
  rateAbsPct: number; // percentage points, treatment - control
  ratePct: number; // relative lift, (t - c) / c * 100
  revenue: number;
};

// Computed only from the two variants' own totals — never from either pane's local hover/metric
// UI state, so toggling what a pane displays can never change this value.
export function computeDelta(exp: ExperimentData): PaneDelta {
  const c = exp.control;
  const t = exp.treatment;
  return {
    visitors: t.totalVisitors - c.totalVisitors,
    conversions: t.totalConversions - c.totalConversions,
    rateAbsPct: round2((t.convRate - c.convRate) * 100),
    ratePct: round2(((t.convRate - c.convRate) / c.convRate) * 100),
    revenue: round2(t.avgRevenuePerVisitor - c.avgRevenuePerVisitor),
  };
}

export function signed(n: number, digits = 1): string {
  const v = Math.round(n * Math.pow(10, digits)) / Math.pow(10, digits);
  return `${v > 0 ? "+" : ""}${v.toFixed(digits)}`;
}

export const STATUS_LABEL: Record<ExperimentStatus, string> = {
  running: "Running",
  concluded: "Concluded",
  "needs-review": "Needs review",
};

const STATUS_RANK: Record<ExperimentStatus, number> = { running: 0, "needs-review": 1, concluded: 2 };
export function statusRank(s: ExperimentStatus): number {
  return STATUS_RANK[s];
}

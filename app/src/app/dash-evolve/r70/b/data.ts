/**
 * Cumulus — cloud cost / spend-allocation dataset.
 *
 * Everything here is hand-authored, deterministic arithmetic: fixed amount/region/factor tables
 * combined with plain multiplication and rounding. No `Math.random`, `Date.now`, or `new Date()`
 * anywhere, so the numbers are identical on every render and between server and client.
 *
 * The leaf grain is (team × service), 36 rows. All three aggregate views — by service, by team,
 * by region — are produced by summing the SAME 36 rows, so subtotals always reconcile to the
 * grand total exactly; there is no second hand-typed total to drift out of sync.
 */

export type RegionId = "use" | "usw" | "euw" | "apse";
export type BudgetStatus = "under" | "on-track" | "over";

export interface TeamMeta {
  id: string;
  name: string;
  short: string;
}

export interface ServiceMeta {
  id: string;
  name: string;
  short: string;
}

export interface RegionMeta {
  id: RegionId;
  name: string;
  short: string;
}

export const TEAMS: TeamMeta[] = [
  { id: "platform", name: "Platform Infra", short: "Platform" },
  { id: "payments", name: "Payments", short: "Payments" },
  { id: "growth", name: "Growth Marketing", short: "Growth" },
  { id: "data", name: "Data Platform", short: "Data" },
  { id: "mobile", name: "Mobile Apps", short: "Mobile" },
  { id: "search", name: "Search & Discovery", short: "Search" },
];

export const SERVICES: ServiceMeta[] = [
  { id: "compute", name: "Compute", short: "Compute" },
  { id: "storage", name: "Storage", short: "Storage" },
  { id: "transfer", name: "Data Transfer", short: "Transfer" },
  { id: "database", name: "Managed Database", short: "Database" },
  { id: "networking", name: "Networking", short: "Network" },
  { id: "observability", name: "Observability", short: "Observ." },
];

export const REGIONS: RegionMeta[] = [
  { id: "use", name: "us-east-1", short: "US-East" },
  { id: "usw", name: "us-west-2", short: "US-West" },
  { id: "euw", name: "eu-west-1", short: "EU-West" },
  { id: "apse", name: "ap-southeast-1", short: "AP-SE" },
];

export const CURRENT_MONTH_LABEL = "Nov 2026";

// amount[teamIndex][serviceIndex], monthly spend in whole USD.
const AMOUNTS: number[][] = [
  [142000, 38000, 21000, 54000, 47000, 36000], // platform
  [61000, 22000, 14000, 97000, 28000, 19000], // payments
  [48000, 29000, 63000, 18000, 12000, 9000], // growth
  [57000, 118000, 34000, 86000, 15000, 21000], // data
  [39000, 11000, 42000, 23000, 17000, 8000], // mobile
  [96000, 54000, 19000, 31000, 14000, 11000], // search
];

// region[teamIndex][serviceIndex]
const REGION_GRID: RegionId[][] = [
  ["use", "use", "euw", "use", "use", "usw"],
  ["use", "euw", "euw", "euw", "use", "use"],
  ["usw", "usw", "apse", "usw", "usw", "usw"],
  ["use", "use", "use", "use", "euw", "use"],
  ["apse", "apse", "apse", "apse", "apse", "usw"],
  ["usw", "usw", "usw", "usw", "usw", "euw"],
];

// Month-over-month change, percentage points. One fixed baseline per team, one fixed modifier
// per service — summed, not randomized, so every row still gets its own distinct figure.
const TEAM_DELTA = [4, 11, -6, 8, 15, 21];
const SERVICE_DELTA = [3, -2, 9, 1, -4, 6];

// Budget headroom factor. budget = amount * teamFactor * serviceFactor, rounded to the nearest
// $100 — a fixed multiplier table, not a derived "looks random" number.
const TEAM_BUDGET_FACTOR = [1.05, 0.98, 1.1, 1.0, 1.15, 0.95];
const SERVICE_BUDGET_FACTOR = [1.0, 0.97, 1.08, 0.93, 1.04, 1.12];

export interface LeafRow {
  key: string;
  teamId: string;
  serviceId: string;
  regionId: RegionId;
  amount: number;
  priorAmount: number;
  deltaPct: number;
  budget: number;
  usage: number;
  status: BudgetStatus;
}

export function statusFor(usage: number): BudgetStatus {
  if (usage > 1) return "over";
  if (usage > 0.85) return "on-track";
  return "under";
}

export const LEAF_ROWS: LeafRow[] = TEAMS.flatMap((team, ti) =>
  SERVICES.map((service, si) => {
    const amount = AMOUNTS[ti][si];
    const deltaPct = TEAM_DELTA[ti] + SERVICE_DELTA[si];
    const priorAmount = Math.round(amount / (1 + deltaPct / 100));
    const factor = TEAM_BUDGET_FACTOR[ti] * SERVICE_BUDGET_FACTOR[si];
    const budget = Math.round((amount * factor) / 100) * 100;
    const usage = amount / budget;
    return {
      key: `${team.id}__${service.id}`,
      teamId: team.id,
      serviceId: service.id,
      regionId: REGION_GRID[ti][si],
      amount,
      priorAmount,
      deltaPct,
      budget,
      usage,
      status: statusFor(usage),
    };
  }),
);

export const GRAND_TOTAL = LEAF_ROWS.reduce((s, r) => s + r.amount, 0);
export const GRAND_PRIOR_TOTAL = LEAF_ROWS.reduce((s, r) => s + r.priorAmount, 0);
export const GRAND_DELTA_PCT = ((GRAND_TOTAL - GRAND_PRIOR_TOTAL) / GRAND_PRIOR_TOTAL) * 100;

// Six-month trend per team, ending at the current month. Hand-authored, last value in each series
// equals that team's current-month total above, so the rail sparkline and rail total never disagree.
export const TEAM_HISTORY: Record<string, number[]> = {
  platform: [298000, 305000, 311000, 320000, 329000, 338000],
  payments: [258000, 252000, 248000, 244000, 238000, 241000],
  growth: [165000, 170000, 176000, 172000, 181000, 179000],
  data: [292000, 301000, 308000, 315000, 322000, 331000],
  mobile: [121000, 126000, 129000, 133000, 137000, 140000],
  search: [168000, 178000, 188000, 198000, 210000, 225000],
};

export type ViewDimension = "service" | "team" | "region";

export function teamTotal(teamId: string): number {
  return LEAF_ROWS.filter((r) => r.teamId === teamId).reduce((s, r) => s + r.amount, 0);
}

export function teamPriorTotal(teamId: string): number {
  return LEAF_ROWS.filter((r) => r.teamId === teamId).reduce((s, r) => s + r.priorAmount, 0);
}

export function filteredRows(teamId: string | null): LeafRow[] {
  return teamId ? LEAF_ROWS.filter((r) => r.teamId === teamId) : LEAF_ROWS;
}

export interface GroupTotal {
  id: string;
  label: string;
  short: string;
  amount: number;
  priorAmount: number;
  deltaPct: number;
  budget: number;
  usage: number;
  status: BudgetStatus;
}

function metaFor(dimension: ViewDimension, id: string): { label: string; short: string } {
  if (dimension === "service") {
    const s = SERVICES.find((x) => x.id === id)!;
    return { label: s.name, short: s.short };
  }
  if (dimension === "team") {
    const t = TEAMS.find((x) => x.id === id)!;
    return { label: t.name, short: t.short };
  }
  const r = REGIONS.find((x) => x.id === id)!;
  return { label: r.name, short: r.short };
}

/** Groups the (optionally team-filtered) leaf rows by a dimension. Sums reconcile exactly. */
export function groupBy(dimension: ViewDimension, teamId: string | null): GroupTotal[] {
  const rows = filteredRows(teamId);
  const idOf = (r: LeafRow) => (dimension === "service" ? r.serviceId : dimension === "team" ? r.teamId : r.regionId);
  const order = dimension === "service" ? SERVICES.map((s) => s.id) : dimension === "team" ? TEAMS.map((t) => t.id) : REGIONS.map((r) => r.id);
  const buckets = new Map<string, LeafRow[]>();
  for (const row of rows) {
    const id = idOf(row);
    const list = buckets.get(id) ?? [];
    list.push(row);
    buckets.set(id, list);
  }
  const groups: GroupTotal[] = [];
  for (const id of order) {
    const list = buckets.get(id);
    if (!list || list.length === 0) continue;
    const amount = list.reduce((s, r) => s + r.amount, 0);
    const priorAmount = list.reduce((s, r) => s + r.priorAmount, 0);
    const budget = list.reduce((s, r) => s + r.budget, 0);
    const usage = amount / budget;
    const { label, short } = metaFor(dimension, id);
    groups.push({
      id,
      label,
      short,
      amount,
      priorAmount,
      deltaPct: ((amount - priorAmount) / priorAmount) * 100,
      budget,
      usage,
      status: statusFor(usage),
    });
  }
  return groups.sort((a, b) => b.amount - a.amount);
}

// ---- formatting -----------------------------------------------------------------------------

const fullUSD = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const compactUSD = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
  trailingZeroDisplay: "stripIfInteger",
});

export function formatUSD(n: number): string {
  return fullUSD.format(n);
}

export function formatCompactUSD(n: number): string {
  return compactUSD.format(n);
}

export function formatPct(n: number): string {
  const rounded = Math.round(n * 10) / 10;
  return `${rounded.toFixed(1)}%`;
}

export const STATUS_LABEL: Record<BudgetStatus, string> = {
  under: "Under budget",
  "on-track": "On track",
  over: "Over budget",
};

// Deterministic dummy data for the Routehive dispatch & territory console.
// No Math.random, no Date.now, no `new Date()` — every value is either a
// literal or produced by a pure formula so the page renders identically on
// every load and reconciles exactly (subtotals sum to the totals shown).

import { axialToPixel, enforceMinSeparation, offsetPoint, round2 } from "./geo";

export type VehicleStatus = "en_route" | "delayed" | "on_break" | "idle" | "returning";
export type StopStatus = "pending" | "delayed" | "completed";

export type Territory = {
  id: string;
  name: string;
  q: number;
  r: number;
  x: number;
  y: number;
};

export type Stop = {
  id: string;
  label: string;
  etaMin: number | null;
  status: StopStatus;
};

export type Vehicle = {
  id: string;
  driver: string;
  photoId: string;
  territoryId: string;
  status: VehicleStatus;
  cargoLoadPct: number;
  speedMph: number;
  x: number;
  y: number;
  nextStop: { x: number; y: number };
  onTimeTrend: number[];
  stops: Stop[];
};

const TERRITORY_SEED: { id: string; name: string; q: number; r: number }[] = [
  { id: "t-harbor-core", name: "Harbor Core", q: 0, r: 0 },
  { id: "t-eastgate", name: "Eastgate", q: 1, r: 0 },
  { id: "t-north-pier", name: "North Pier", q: 1, r: -1 },
  { id: "t-nw-yards", name: "Northwest Yards", q: 0, r: -1 },
  { id: "t-westfield", name: "Westfield", q: -1, r: 0 },
  { id: "t-sw-mills", name: "Southwest Mills", q: -1, r: 1 },
  { id: "t-south-landing", name: "South Landing", q: 0, r: 1 },
];

export const TERRITORIES: Territory[] = TERRITORY_SEED.map((t) => {
  const { x, y } = axialToPixel(t.q, t.r);
  return { ...t, x, y };
});

const STREETS: Record<string, string[]> = {
  "t-harbor-core": ["Pier 4 Warehouse", "Quay St Receiving", "Customs House Dock", "Ferry Landing B", "Harbor Market Hall"],
  "t-eastgate": ["Eastgate Industrial Park", "Union Freight Depot", "Cannery Row Dock", "Overpass Logistics Ctr", "Eastgate Cold Storage"],
  "t-north-pier": ["North Pier Terminal", "Lighthouse Supply Co", "Breakwater Yard", "Pier 9 Loading Dock", "Shoreline Distribution"],
  "t-nw-yards": ["NW Rail Yard Dock 3", "Timber Row Warehouse", "Switchyard Depot", "Foundry Lane Dock", "Grainhouse Receiving"],
  "t-westfield": ["Westfield Retail Plaza", "Elm Street Market", "Westfield Distribution", "Mill Row Storefront", "Orchard Ave Depot"],
  "t-sw-mills": ["SW Mills Loading Dock", "Cotton Row Warehouse", "Millworks Receiving", "Southbank Freight", "Spindle St Depot"],
  "t-south-landing": ["South Landing Dock 2", "Riverside Market", "Landing Cold Chain", "South Wharf Receiving", "Tidewater Depot"],
};

const DRIVERS = [
  "Marcus Webb", "Priya Shah", "Elena Cho", "Jordan Blake", "Sofia Martins",
  "Derek Lin", "Amara Okafor", "Liam Fitzgerald", "Noor Haddad", "Callum Reyes",
  "Ingrid Voss", "Tomas Rivera", "Mei-Lin Tan", "Owen Castillo",
];

const PHOTO_IDS = [
  "1500648767791-00dcc994a43e",
  "1472099645785-5658abf4ff4e",
  "1438761681033-6461ffad8d80",
  "1507003211169-0a1dd7228f2d",
  "1544005313-94ddf0286df2",
  "1517841905240-472988babdf9",
  "1506794778202-cad84cf45f1d",
];

// ---- Vehicle placement -----------------------------------------------------
//
// Reassignment fix: vehicles are placed on a fixed-radius ring (R = 23 user
// units) around each territory's hex center, evenly spaced by 360/n degrees
// starting from a chosen angle per territory. Ring-1 territory centers sit
// on the 6 hex-vertex directions from the flower's origin (0/60/120/180/
// 240/300deg); each territory's vehicle ring is started exactly on that
// territory's *outward* direction (away from the flower center), which also
// keeps it pointed away from most neighbors. The center territory
// (Harbor Core, which borders all 6 others) starts at 30deg — exactly
// between two neighbor directions — for the same reason.
//
// This placement alone already clears the separation floor (see geo.ts), but
// `enforceMinSeparation` is still run over the full computed list as a real,
// generic safety net: any future edit to vehicle counts/angles/radius that
// would reintroduce a close pair gets deterministically corrected here
// rather than silently shipping a collision again.
const PLACEMENT_PLAN: { territoryId: string; count: number; startDeg: number }[] = [
  { territoryId: "t-harbor-core", count: 3, startDeg: 30 },
  { territoryId: "t-eastgate", count: 3, startDeg: 0 },
  { territoryId: "t-north-pier", count: 2, startDeg: 300 },
  { territoryId: "t-nw-yards", count: 2, startDeg: 240 },
  { territoryId: "t-westfield", count: 2, startDeg: 180 },
  { territoryId: "t-sw-mills", count: 1, startDeg: 120 },
  { territoryId: "t-south-landing", count: 1, startDeg: 60 },
];

const VEHICLE_RING_RADIUS = 23;
const ROUTE_RADIUS = VEHICLE_RING_RADIUS + 24;

function territoryOf(id: string): Territory {
  const t = TERRITORIES.find((tt) => tt.id === id);
  if (!t) throw new Error(`unknown territory ${id}`);
  return t;
}

type RawPlacement = { territoryId: string; angleDeg: number; x: number; y: number };

const RAW_PLACEMENTS: RawPlacement[] = PLACEMENT_PLAN.flatMap((p) => {
  const center = territoryOf(p.territoryId);
  return Array.from({ length: p.count }, (_, i) => {
    const angleDeg = p.startDeg + i * (360 / p.count);
    const { x, y } = offsetPoint(center.x, center.y, angleDeg, VEHICLE_RING_RADIUS);
    return { territoryId: p.territoryId, angleDeg, x, y };
  });
});

// Applied in fixed vehicle-id order (RAW_PLACEMENTS is already built in that
// order) — see geo.ts for exactly what this does when it finds a pair closer
// than the floor. At this page's current data it verifiably makes no change
// (every pair is already >= 36.9 user-units apart — see the concept note for
// the full pairwise trace) but it is real, running code, not a comment.
const SAFE_PLACEMENTS = enforceMinSeparation(RAW_PLACEMENTS);

const STATUSES: VehicleStatus[] = [
  "en_route", "delayed", "en_route", // Harbor Core
  "en_route", "on_break", "en_route", // Eastgate
  "en_route", "idle", // North Pier
  "delayed", "en_route", // Northwest Yards
  "en_route", "returning", // Westfield
  "delayed", // Southwest Mills
  "idle", // South Landing
];

const CARGO_PCT = [72, 58, 91, 64, 47, 83, 69, 38, 52, 77, 45, 22, 92, 30];
const SPEED_MPH = [34, 18, 41, 29, 0, 37, 26, 0, 15, 44, 31, 12, 9, 0];

function buildTrend(seed: number, base: number): number[] {
  return Array.from({ length: 8 }, (_, h) => {
    const wave = Math.sin((seed + h) * 0.9) * 6;
    return Math.max(52, Math.min(99, Math.round(base + wave)));
  });
}

function trendBase(status: VehicleStatus): number {
  switch (status) {
    case "en_route": return 94;
    case "returning": return 96;
    case "on_break": return 86;
    case "idle": return 81;
    case "delayed": return 71;
  }
}

function buildStops(vehicleIndex: number, territoryId: string, status: VehicleStatus): Stop[] {
  const streets = STREETS[territoryId];
  const count = 3 + (vehicleIndex % 3); // 3, 4 or 5 stops
  const stops: Stop[] = [];
  for (let i = 0; i < count; i++) {
    const label = streets[i % streets.length];
    let stopStatus: StopStatus;
    if (status === "returning") stopStatus = "completed";
    else if (status === "idle") stopStatus = "pending";
    else if (status === "on_break") stopStatus = i < Math.floor(count / 2) ? "completed" : "pending";
    else if (status === "delayed") stopStatus = i === 0 ? "delayed" : "pending";
    else stopStatus = i < Math.floor(count / 2) ? "completed" : "pending";

    const etaMin = stopStatus === "completed" ? null : 11 + i * 9 + (vehicleIndex % 4) * 3;
    stops.push({
      id: `${VEHICLE_ID(vehicleIndex)}-s${i + 1}`,
      label: `${label}${count > streets.length ? ` (${i + 1})` : ""}`,
      etaMin,
      status: stopStatus,
    });
  }
  return stops;
}

function VEHICLE_ID(i: number): string {
  return `RH-${101 + i}`;
}

export const VEHICLES: Vehicle[] = DRIVERS.map((driver, i) => {
  const placement = SAFE_PLACEMENTS[i];
  const territory = territoryOf(placement.territoryId);
  const nextStop = offsetPoint(territory.x, territory.y, placement.angleDeg + 46, ROUTE_RADIUS);
  const status = STATUSES[i];

  return {
    id: VEHICLE_ID(i),
    driver,
    photoId: PHOTO_IDS[i % PHOTO_IDS.length],
    territoryId: placement.territoryId,
    status,
    cargoLoadPct: CARGO_PCT[i],
    speedMph: SPEED_MPH[i],
    x: placement.x,
    y: placement.y,
    nextStop,
    onTimeTrend: buildTrend(i, trendBase(status)),
    stops: buildStops(i, placement.territoryId, status),
  };
});

export const STATUS_META: Record<VehicleStatus, { label: string; dot: string; text: string }> = {
  en_route: { label: "En route", dot: "bg-emerald-600", text: "text-emerald-700" },
  delayed: { label: "Delayed", dot: "bg-amber-600", text: "text-amber-700" },
  on_break: { label: "On break", dot: "bg-zinc-500", text: "text-zinc-700" },
  idle: { label: "Idle", dot: "bg-zinc-400", text: "text-zinc-600" },
  returning: { label: "Returning", dot: "bg-indigo-600", text: "text-indigo-700" },
};

export const STOP_STATUS_META: Record<StopStatus, { label: string; className: string }> = {
  pending: { label: "Open", className: "bg-zinc-100 text-zinc-700" },
  delayed: { label: "Late", className: "bg-amber-100 text-amber-800" },
  completed: { label: "Done", className: "bg-emerald-100 text-emerald-800" },
};

// ---- Aggregates — always computed from VEHICLES, never hand-entered, so
// every subtotal shown in the UI reconciles against this module's totals. ----

export const TOTAL_VEHICLES = VEHICLES.length;
export const ACTIVE_VEHICLES = VEHICLES.filter((v) => v.status !== "idle").length;
export const DELAYED_VEHICLES = VEHICLES.filter((v) => v.status === "delayed").length;

export const ALL_STOPS = VEHICLES.flatMap((v) => v.stops);
export const OPEN_STOPS = ALL_STOPS.filter((s) => s.status !== "completed").length;
export const COMPLETED_STOPS = ALL_STOPS.filter((s) => s.status === "completed").length;

export const FLEET_ON_TIME_PCT = Math.round(
  VEHICLES.reduce((sum, v) => sum + v.onTimeTrend[v.onTimeTrend.length - 1], 0) / VEHICLES.length,
);

export const FLEET_CAPACITY_PCT = Math.round(
  VEHICLES.reduce((sum, v) => sum + v.cargoLoadPct, 0) / VEHICLES.length,
);

export type TerritoryMetrics = {
  territoryId: string;
  vehicleCount: number;
  onTimePct: number;
};

export const TERRITORY_METRICS: TerritoryMetrics[] = TERRITORIES.map((t) => {
  const vs = VEHICLES.filter((v) => v.territoryId === t.id);
  const vehicleCount = vs.length;
  const onTimePct = vehicleCount
    ? Math.round(vs.reduce((sum, v) => sum + v.onTimeTrend[v.onTimeTrend.length - 1], 0) / vehicleCount)
    : 0;
  return { territoryId: t.id, vehicleCount, onTimePct };
});

export const MAX_TERRITORY_VEHICLES = Math.max(...TERRITORY_METRICS.map((m) => m.vehicleCount));

export function stopCountSummary(v: Vehicle): { open: number; total: number } {
  return { open: v.stops.filter((s) => s.status !== "completed").length, total: v.stops.length };
}

export const TREND_HOURS = ["\u22127h", "\u22126h", "\u22125h", "\u22124h", "\u22123h", "\u22122h", "\u22121h", "Now"];

// A handful of command-palette quick actions beyond jump-to-vehicle.
export const QUICK_ACTIONS = [
  { id: "layer-capacity", label: "Switch map layer to Capacity" },
  { id: "layer-ontime", label: "Switch map layer to On-time rate" },
  { id: "tab-stops", label: "Open Stops tab for selected vehicle" },
  { id: "tab-overview", label: "Open Overview tab for selected vehicle" },
] as const;

export function formatEta(min: number | null): string {
  if (min === null) return "\u2014";
  if (min < 60) return `${min}m`;
  return `${Math.floor(min / 60)}h${min % 60}m`;
}

const PERCENT_FORMATTER = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 });

export function formatPercent(whole: number): string {
  return PERCENT_FORMATTER.format(round2(whole) / 100);
}

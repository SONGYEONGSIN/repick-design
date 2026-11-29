// Shelfpoint — SKU-level inventory & replenishment console for "Birchwood Outdoor Co.",
// a multi-warehouse outdoor-gear retailer.
//
// Every number below is a hand-authored literal, never derived from Math.random/Date.now/new
// Date(<no args>). `onHand` is never stored directly — it is always the sum of a SKU's
// `locations`, so the location breakdown table's subtotals and the hero stat's total can never
// drift apart. `status` and `daysOfCover` are likewise always derived from onHand/allocated/
// reorderPoint/overstockCeiling, never hand-typed, so there is no way to author a SKU whose
// badge contradicts its own numbers.

export type StockStatus = "healthy" | "low" | "stockout" | "overstock";

export interface Warehouse {
  id: string;
  code: string;
  name: string;
  region: string;
  managerName: string;
  managerRole: string;
  photoId: string;
}

export interface Vendor {
  id: string;
  name: string;
  category: string;
  leadTimeDays: number;
  contactName: string;
  contactEmail: string;
  photoId: string;
}

export interface SkuLocation {
  warehouseId: string;
  onHand: number;
}

export interface OpenPurchaseOrder {
  poNumber: string;
  qty: number;
  createdIso: string;
  etaIso: string;
  vendorId: string;
}

export interface Sku {
  id: string;
  code: string;
  name: string;
  category: string;
  vendorId: string;
  allocated: number;
  reorderPoint: number;
  overstockCeiling: number;
  dailySalesRate: number;
  unitCostUsd: number;
  locations: SkuLocation[];
  /** Six trailing historical weekly "available" readings (W-6..W-1). The 7th, current point is
   *  always the live computed `available(sku)` value — appended by `weeklyTrend`, never authored
   *  by hand — so the chart's last point can never disagree with the hero stat above it. */
  historicalWeeklyAvailable: number[];
  lastCycleCountIso: string;
  openPO?: OpenPurchaseOrder;
}

export const WAREHOUSES: Warehouse[] = [
  { id: "wh-denver", code: "DEN", name: "Denver DC", region: "Mountain West", managerName: "Reed Calloway", managerRole: "DC manager", photoId: "1472099645785-5658abf4ff4e" },
  { id: "wh-columbus", code: "CMH", name: "Columbus DC", region: "Midwest", managerName: "Priya Shah", managerRole: "DC manager", photoId: "1438761681033-6461ffad8d80" },
  { id: "wh-reno", code: "RNO", name: "Reno Returns Hub", region: "Pacific", managerName: "Owen Tran", managerRole: "Hub manager", photoId: "1517841905240-472988babdf9" },
  { id: "wh-memphis", code: "MEM", name: "Memphis Cross-dock", region: "Mid-South", managerName: "Lena Okafor", managerRole: "Site lead", photoId: "1534528741775-53994a69daeb" },
];

export const WAREHOUSE_BY_ID = new Map(WAREHOUSES.map((w) => [w.id, w]));

export const VENDORS: Vendor[] = [
  { id: "v-alpine", name: "Alpine Weave Mills", category: "Tent fabrics & frames", leadTimeDays: 21, contactName: "Marcus Webb", contactEmail: "marcus.webb@alpineweave.example", photoId: "1506794778202-cad84cf45f1d" },
  { id: "v-cascade", name: "Cascade Down Supply", category: "Insulation & fill", leadTimeDays: 28, contactName: "Noah Pelletier", contactEmail: "noah.pelletier@cascadedown.example", photoId: "1489980557514-251d61e3eeb6" },
  { id: "v-granite", name: "Granite Peak Hardware", category: "Hardware & metal components", leadTimeDays: 14, contactName: "Dana Ferris", contactEmail: "dana.ferris@granitepeak.example", photoId: "1522075469751-3a6694fb2f61" },
  { id: "v-trailforge", name: "Trailforge Components", category: "Footwear soles & components", leadTimeDays: 18, contactName: "Ivy Lachlan", contactEmail: "ivy.lachlan@trailforge.example", photoId: "1524504388940-b1c1722653e1" },
  { id: "v-switchback", name: "Switchback Textiles", category: "Apparel textiles", leadTimeDays: 16, contactName: "Sam Okoro", contactEmail: "sam.okoro@switchbacktex.example", photoId: "1506277886164-e25aa3f4ef7f" },
];

export const VENDOR_BY_ID = new Map(VENDORS.map((v) => [v.id, v]));

export const SKUS: Sku[] = [
  {
    id: "sku-01", code: "BW-10010", name: "Trailhead 2P Tent", category: "Tents", vendorId: "v-alpine",
    allocated: 0, reorderPoint: 40, overstockCeiling: 220, dailySalesRate: 2.4, unitCostUsd: 86,
    locations: [{ warehouseId: "wh-denver", onHand: 0 }, { warehouseId: "wh-columbus", onHand: 0 }],
    historicalWeeklyAvailable: [34, 26, 19, 11, 4, 1],
    lastCycleCountIso: "2026-11-18",
    openPO: { poNumber: "PO-4821", qty: 180, createdIso: "2026-11-20", etaIso: "2026-12-11", vendorId: "v-alpine" },
  },
  {
    id: "sku-02", code: "BW-10011", name: "Summit 4P Tent", category: "Tents", vendorId: "v-alpine",
    allocated: 4, reorderPoint: 25, overstockCeiling: 150, dailySalesRate: 1.1, unitCostUsd: 142,
    locations: [{ warehouseId: "wh-denver", onHand: 18 }],
    historicalWeeklyAvailable: [52, 44, 37, 29, 22, 16],
    lastCycleCountIso: "2026-11-21",
    openPO: { poNumber: "PO-4829", qty: 90, createdIso: "2026-11-14", etaIso: "2026-12-05", vendorId: "v-alpine" },
  },
  {
    id: "sku-03", code: "BW-10012", name: "Ridgeline 1P Bivy Tent", category: "Tents", vendorId: "v-alpine",
    allocated: 10, reorderPoint: 20, overstockCeiling: 120, dailySalesRate: 0.6, unitCostUsd: 118,
    locations: [{ warehouseId: "wh-denver", onHand: 64 }, { warehouseId: "wh-columbus", onHand: 30 }],
    historicalWeeklyAvailable: [70, 75, 79, 82, 85, 87],
    lastCycleCountIso: "2026-11-10",
  },
  {
    id: "sku-04", code: "BW-10013", name: "Basecamp 6P Tent", category: "Tents", vendorId: "v-alpine",
    allocated: 2, reorderPoint: 15, overstockCeiling: 80, dailySalesRate: 0.3, unitCostUsd: 210,
    locations: [{ warehouseId: "wh-denver", onHand: 40 }, { warehouseId: "wh-memphis", onHand: 48 }],
    historicalWeeklyAvailable: [60, 66, 71, 77, 82, 84],
    lastCycleCountIso: "2026-11-05",
  },
  {
    id: "sku-05", code: "BW-20010", name: "Driftwind 15°F Sleeping Bag", category: "Sleeping bags", vendorId: "v-cascade",
    allocated: 6, reorderPoint: 50, overstockCeiling: 260, dailySalesRate: 3.8, unitCostUsd: 64,
    locations: [{ warehouseId: "wh-denver", onHand: 30 }, { warehouseId: "wh-columbus", onHand: 20 }],
    historicalWeeklyAvailable: [88, 76, 65, 58, 51, 46],
    lastCycleCountIso: "2026-11-19",
    openPO: { poNumber: "PO-4815", qty: 260, createdIso: "2026-11-10", etaIso: "2026-12-08", vendorId: "v-cascade" },
  },
  {
    id: "sku-06", code: "BW-20011", name: "Driftwind 30°F Sleeping Bag", category: "Sleeping bags", vendorId: "v-cascade",
    allocated: 8, reorderPoint: 45, overstockCeiling: 240, dailySalesRate: 2.9, unitCostUsd: 58,
    locations: [{ warehouseId: "wh-columbus", onHand: 70 }, { warehouseId: "wh-reno", onHand: 40 }],
    historicalWeeklyAvailable: [94, 98, 101, 99, 104, 100],
    lastCycleCountIso: "2026-11-14",
  },
  {
    id: "sku-07", code: "BW-20012", name: "Ember 0°F Expedition Bag", category: "Sleeping bags", vendorId: "v-cascade",
    allocated: 4, reorderPoint: 20, overstockCeiling: 90, dailySalesRate: 0.5, unitCostUsd: 189,
    locations: [{ warehouseId: "wh-denver", onHand: 4 }],
    historicalWeeklyAvailable: [18, 14, 11, 8, 5, 2],
    lastCycleCountIso: "2026-11-22",
    openPO: { poNumber: "PO-4833", qty: 40, createdIso: "2026-11-17", etaIso: "2026-12-15", vendorId: "v-cascade" },
  },
  {
    id: "sku-08", code: "BW-30010", name: "Switchback 35L Daypack", category: "Backpacks", vendorId: "v-granite",
    allocated: 20, reorderPoint: 60, overstockCeiling: 300, dailySalesRate: 5.2, unitCostUsd: 71,
    locations: [{ warehouseId: "wh-denver", onHand: 90 }, { warehouseId: "wh-columbus", onHand: 60 }, { warehouseId: "wh-memphis", onHand: 40 }],
    historicalWeeklyAvailable: [150, 158, 163, 168, 172, 174],
    lastCycleCountIso: "2026-11-12",
  },
  {
    id: "sku-09", code: "BW-30011", name: "Switchback 55L Trekking Pack", category: "Backpacks", vendorId: "v-granite",
    allocated: 2, reorderPoint: 30, overstockCeiling: 160, dailySalesRate: 1.6, unitCostUsd: 128,
    locations: [{ warehouseId: "wh-denver", onHand: 10 }, { warehouseId: "wh-reno", onHand: 8 }],
    historicalWeeklyAvailable: [44, 38, 32, 27, 21, 18],
    lastCycleCountIso: "2026-11-20",
    openPO: { poNumber: "PO-4825", qty: 120, createdIso: "2026-11-19", etaIso: "2026-12-03", vendorId: "v-granite" },
  },
  {
    id: "sku-10", code: "BW-30012", name: "Pathfinder 20L Hydration Pack", category: "Backpacks", vendorId: "v-granite",
    allocated: 5, reorderPoint: 25, overstockCeiling: 140, dailySalesRate: 2.0, unitCostUsd: 54,
    locations: [{ warehouseId: "wh-columbus", onHand: 60 }, { warehouseId: "wh-memphis", onHand: 55 }],
    historicalWeeklyAvailable: [96, 101, 104, 107, 109, 111],
    lastCycleCountIso: "2026-11-16",
  },
  {
    id: "sku-11", code: "BW-30013", name: "Basecamp 70L Expedition Pack", category: "Backpacks", vendorId: "v-granite",
    allocated: 2, reorderPoint: 10, overstockCeiling: 50, dailySalesRate: 0.4, unitCostUsd: 196,
    locations: [{ warehouseId: "wh-denver", onHand: 38 }, { warehouseId: "wh-memphis", onHand: 20 }],
    historicalWeeklyAvailable: [40, 44, 47, 50, 53, 55],
    lastCycleCountIso: "2026-11-08",
  },
  {
    id: "sku-12", code: "BW-40010", name: "Cairn Trail Running Shoe", category: "Footwear", vendorId: "v-trailforge",
    allocated: 30, reorderPoint: 80, overstockCeiling: 420, dailySalesRate: 7.6, unitCostUsd: 48,
    locations: [{ warehouseId: "wh-denver", onHand: 120 }, { warehouseId: "wh-columbus", onHand: 100 }, { warehouseId: "wh-reno", onHand: 70 }],
    historicalWeeklyAvailable: [220, 232, 241, 248, 253, 257],
    lastCycleCountIso: "2026-11-13",
  },
  {
    id: "sku-13", code: "BW-40011", name: "Cairn Mid Hiking Boot", category: "Footwear", vendorId: "v-trailforge",
    allocated: 4, reorderPoint: 50, overstockCeiling: 260, dailySalesRate: 3.1, unitCostUsd: 92,
    locations: [{ warehouseId: "wh-denver", onHand: 22 }, { warehouseId: "wh-reno", onHand: 10 }],
    historicalWeeklyAvailable: [66, 58, 50, 43, 35, 30],
    lastCycleCountIso: "2026-11-23",
    openPO: { poNumber: "PO-4830", qty: 200, createdIso: "2026-11-21", etaIso: "2026-12-09", vendorId: "v-trailforge" },
  },
  {
    id: "sku-14", code: "BW-40012", name: "Alpenglow Winter Boot", category: "Footwear", vendorId: "v-trailforge",
    allocated: 0, reorderPoint: 20, overstockCeiling: 110, dailySalesRate: 0.7, unitCostUsd: 164,
    locations: [{ warehouseId: "wh-memphis", onHand: 0 }],
    historicalWeeklyAvailable: [14, 10, 7, 4, 1, 0],
    lastCycleCountIso: "2026-11-24",
    openPO: { poNumber: "PO-4836", qty: 90, createdIso: "2026-11-25", etaIso: "2026-12-17", vendorId: "v-trailforge" },
  },
  {
    id: "sku-15", code: "BW-40013", name: "Lowland Camp Sandal", category: "Footwear", vendorId: "v-trailforge",
    allocated: 5, reorderPoint: 30, overstockCeiling: 160, dailySalesRate: 1.3, unitCostUsd: 36,
    locations: [{ warehouseId: "wh-columbus", onHand: 70 }, { warehouseId: "wh-reno", onHand: 55 }],
    historicalWeeklyAvailable: [104, 109, 113, 116, 118, 119],
    lastCycleCountIso: "2026-11-11",
  },
  {
    id: "sku-16", code: "BW-50010", name: "Summit 2-Burner Camp Stove", category: "Cookware", vendorId: "v-granite",
    allocated: 3, reorderPoint: 25, overstockCeiling: 130, dailySalesRate: 1.4, unitCostUsd: 76,
    locations: [{ warehouseId: "wh-denver", onHand: 16 }, { warehouseId: "wh-memphis", onHand: 8 }],
    historicalWeeklyAvailable: [42, 37, 32, 28, 24, 22],
    lastCycleCountIso: "2026-11-17",
    openPO: { poNumber: "PO-4823", qty: 110, createdIso: "2026-11-22", etaIso: "2026-12-06", vendorId: "v-granite" },
  },
  {
    id: "sku-17", code: "BW-50011", name: "Ridgeline Titanium Cook Set", category: "Cookware", vendorId: "v-granite",
    allocated: 4, reorderPoint: 15, overstockCeiling: 70, dailySalesRate: 0.5, unitCostUsd: 112,
    locations: [{ warehouseId: "wh-denver", onHand: 48 }, { warehouseId: "wh-columbus", onHand: 40 }],
    historicalWeeklyAvailable: [58, 63, 68, 72, 78, 82],
    lastCycleCountIso: "2026-11-09",
  },
  {
    id: "sku-18", code: "BW-50012", name: "Trailhead Insulated Mug 16oz", category: "Cookware", vendorId: "v-granite",
    allocated: 40, reorderPoint: 100, overstockCeiling: 500, dailySalesRate: 9.4, unitCostUsd: 18,
    locations: [{ warehouseId: "wh-denver", onHand: 180 }, { warehouseId: "wh-columbus", onHand: 160 }, { warehouseId: "wh-reno", onHand: 90 }, { warehouseId: "wh-memphis", onHand: 70 }],
    historicalWeeklyAvailable: [410, 428, 441, 449, 455, 458],
    lastCycleCountIso: "2026-11-15",
  },
  {
    id: "sku-19", code: "BW-60010", name: "Switchback Softshell Jacket", category: "Apparel", vendorId: "v-switchback",
    allocated: 2, reorderPoint: 40, overstockCeiling: 220, dailySalesRate: 2.6, unitCostUsd: 98,
    locations: [{ warehouseId: "wh-denver", onHand: 20 }, { warehouseId: "wh-columbus", onHand: 14 }],
    historicalWeeklyAvailable: [58, 52, 46, 40, 36, 33],
    lastCycleCountIso: "2026-11-25",
    openPO: { poNumber: "PO-4838", qty: 150, createdIso: "2026-11-18", etaIso: "2026-12-04", vendorId: "v-switchback" },
  },
  {
    id: "sku-20", code: "BW-60011", name: "Switchback Merino Base Layer", category: "Apparel", vendorId: "v-switchback",
    allocated: 20, reorderPoint: 60, overstockCeiling: 300, dailySalesRate: 4.3, unitCostUsd: 42,
    locations: [{ warehouseId: "wh-columbus", onHand: 140 }, { warehouseId: "wh-reno", onHand: 120 }, { warehouseId: "wh-memphis", onHand: 80 }],
    historicalWeeklyAvailable: [260, 272, 281, 289, 300, 312],
    lastCycleCountIso: "2026-11-07",
  },
];

export const SKU_BY_ID = new Map(SKUS.map((s) => [s.id, s]));

// --- Derived, never hand-duplicated --------------------------------------------------------

export function onHand(sku: Sku): number {
  return sku.locations.reduce((sum, l) => sum + l.onHand, 0);
}

export function available(sku: Sku): number {
  return onHand(sku) - sku.allocated;
}

export function status(sku: Sku): StockStatus {
  const avail = available(sku);
  if (avail <= 0) return "stockout";
  if (avail < sku.reorderPoint) return "low";
  if (avail > sku.overstockCeiling) return "overstock";
  return "healthy";
}

export function daysOfCover(sku: Sku): number {
  const avail = Math.max(available(sku), 0);
  return Math.round((avail / sku.dailySalesRate) * 10) / 10;
}

/** The 7-point trend a chart actually plots: 6 authored historical points plus the live
 *  computed `available` value, so the chart's current-week point can never contradict the
 *  hero "Available" stat shown next to it. */
export function weeklyTrend(sku: Sku): number[] {
  return [...sku.historicalWeeklyAvailable, available(sku)];
}

export const STATUS_LABEL: Record<StockStatus, string> = {
  healthy: "Healthy",
  low: "Low stock",
  stockout: "Stockout",
  overstock: "Overstock",
};

export function vendorOf(sku: Sku): Vendor {
  const v = VENDOR_BY_ID.get(sku.vendorId);
  if (!v) throw new Error(`Unknown vendor for ${sku.id}`);
  return v;
}

export function warehouseOf(warehouseId: string): Warehouse {
  const w = WAREHOUSE_BY_ID.get(warehouseId);
  if (!w) throw new Error(`Unknown warehouse ${warehouseId}`);
  return w;
}

// --- Catalog-wide KPIs, always derived from SKUS — never a separately hand-typed figure ----

export const TOTAL_SKUS = SKUS.length;
export const LOW_STOCK_COUNT = SKUS.filter((s) => status(s) === "low").length;
export const STOCKOUT_COUNT = SKUS.filter((s) => status(s) === "stockout").length;
export const OVERSTOCK_COUNT = SKUS.filter((s) => status(s) === "overstock").length;
export const OPEN_PO_COUNT = SKUS.filter((s) => s.openPO).length;
export const TOTAL_INVENTORY_VALUE_USD = SKUS.reduce((sum, s) => sum + onHand(s) * s.unitCostUsd, 0);

// --- Formatting -------------------------------------------------------------------------------

const UNIT_FMT = new Intl.NumberFormat("en-US");

export function units(n: number): string {
  return UNIT_FMT.format(n);
}

export function usd(n: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

// `trailingZeroDisplay: "stripIfInteger"` is required here: this value is computed at module
// load (server render) and again on the client, and without it Node's ICU and the browser's ICU
// can disagree on trailing zeros for a whole-number compact value, a real SSR/hydration mismatch.
export function usdCompact(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
    trailingZeroDisplay: "stripIfInteger",
  }).format(n);
}

// `timeZone: "UTC"` is required here: these are bare "YYYY-MM-DD" literals (parsed as UTC
// midnight by `new Date`), and without pinning the formatter to UTC too, a server renderer and a
// client browser in different local time zones can format the same instant as different calendar
// days near midnight — another SSR/hydration mismatch, this one from date formatting rather than
// number formatting.
const DATE_FMT = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export function formatDate(iso: string): string {
  return DATE_FMT.format(new Date(iso));
}

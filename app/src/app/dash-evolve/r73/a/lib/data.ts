// Deterministic, hand-authored demo data for Loopline — a returns & reverse-logistics
// operations platform for DTC e-commerce brands. Nothing here uses Math.random(),
// Date.now() or new Date(); every number is a literal and every subtotal is checked
// by hand to sum to its stated total.

export type Period = "7d" | "30d" | "90d";

export const PERIOD_LABEL: Record<Period, string> = {
  "7d": "7D",
  "30d": "30D",
  "90d": "90D",
};

export const PERIOD_FULL_LABEL: Record<Period, string> = {
  "7d": "Last 7 days",
  "30d": "Last 30 days",
  "90d": "Last 90 days",
};

export interface BreakdownItem {
  label: string;
  value: number;
}

export interface TrendPoint {
  label: string;
  value: number;
}

export interface TileSeries {
  value: number;
  deltaPct: number;
  deltaGood: boolean; // whether the direction of deltaPct reads as good news
  breakdown: BreakdownItem[];
  breakdownUnit: "currency" | "count" | "percent" | "days";
  trend: TrendPoint[]; // small inline visual, ends at `value` (or its rate)
}

export interface TileDef {
  id: string;
  title: string;
  helpText: string;
  size: "hero" | "small";
  unit: "currency" | "count" | "percent" | "days";
  series: Record<Period, TileSeries>;
  listNote: string; // shown above the breakdown list when a tile expands
}

// ---------------------------------------------------------------------------
// 1. Open returns (hero) — snapshot of in-flight RMAs by stage.
// ---------------------------------------------------------------------------
const openReturns: TileDef = {
  id: "open-returns",
  title: "Open returns",
  helpText: "RMAs currently moving through intake",
  size: "hero",
  unit: "count",
  listNote: "By stage",
  series: {
    "7d": {
      value: 182,
      deltaPct: 4.2,
      deltaGood: false,
      breakdownUnit: "count",
      breakdown: [
        { label: "Awaiting drop-off", value: 61 },
        { label: "In transit", value: 54 },
        { label: "Received", value: 40 },
        { label: "Inspecting", value: 27 },
      ],
      trend: [
        { label: "D-6", value: 205 },
        { label: "D-5", value: 198 },
        { label: "D-4", value: 190 },
        { label: "D-3", value: 188 },
        { label: "D-2", value: 183 },
        { label: "D-1", value: 179 },
        { label: "D-0", value: 182 },
      ],
    },
    "30d": {
      value: 740,
      deltaPct: 2.6,
      deltaGood: false,
      breakdownUnit: "count",
      breakdown: [
        { label: "Awaiting drop-off", value: 240 },
        { label: "In transit", value: 210 },
        { label: "Received", value: 180 },
        { label: "Inspecting", value: 110 },
      ],
      trend: [
        { label: "W-4", value: 820 },
        { label: "W-3", value: 800 },
        { label: "W-2", value: 775 },
        { label: "W-1", value: 760 },
        { label: "W-0", value: 740 },
      ],
    },
    "90d": {
      value: 2150,
      deltaPct: 6.5,
      deltaGood: false,
      breakdownUnit: "count",
      breakdown: [
        { label: "Awaiting drop-off", value: 690 },
        { label: "In transit", value: 610 },
        { label: "Received", value: 520 },
        { label: "Inspecting", value: 330 },
      ],
      trend: [
        { label: "M-2", value: 2300 },
        { label: "M-1", value: 2240 },
        { label: "M-0", value: 2150 },
      ],
    },
  },
};

// ---------------------------------------------------------------------------
// 2. Refund value processed (hero) — dollars refunded, split by payout channel.
// ---------------------------------------------------------------------------
const refundValue: TileDef = {
  id: "refund-value",
  title: "Refund value processed",
  helpText: "Dollars returned to customers, by payout channel",
  size: "hero",
  unit: "currency",
  listNote: "By payout channel",
  series: {
    "7d": {
      value: 48230,
      deltaPct: 3.1,
      deltaGood: false,
      breakdownUnit: "currency",
      breakdown: [
        { label: "Original payment", value: 28900 },
        { label: "Store credit", value: 14100 },
        { label: "Exchange, no refund", value: 5230 },
      ],
      trend: [
        { label: "Mon", value: 5200 },
        { label: "Tue", value: 6100 },
        { label: "Wed", value: 7400 },
        { label: "Thu", value: 8300 },
        { label: "Fri", value: 6900 },
        { label: "Sat", value: 7230 },
        { label: "Sun", value: 7100 },
      ],
    },
    "30d": {
      value: 192400,
      deltaPct: 5.4,
      deltaGood: false,
      breakdownUnit: "currency",
      breakdown: [
        { label: "Original payment", value: 115200 },
        { label: "Store credit", value: 56800 },
        { label: "Exchange, no refund", value: 20400 },
      ],
      trend: [
        { label: "W-3", value: 44200 },
        { label: "W-2", value: 47800 },
        { label: "W-1", value: 49100 },
        { label: "W-0", value: 51300 },
      ],
    },
    "90d": {
      value: 561900,
      deltaPct: 8.9,
      deltaGood: false,
      breakdownUnit: "currency",
      breakdown: [
        { label: "Original payment", value: 338000 },
        { label: "Store credit", value: 165500 },
        { label: "Exchange, no refund", value: 58400 },
      ],
      trend: [
        { label: "M-2", value: 172400 },
        { label: "M-1", value: 188600 },
        { label: "M-0", value: 200900 },
      ],
    },
  },
};

// ---------------------------------------------------------------------------
// 3. Restock rate — resellable units as a share of everything received.
// ---------------------------------------------------------------------------
const restockRate: TileDef = {
  id: "restock-rate",
  title: "Restock rate",
  helpText: "Received units put back into sellable inventory",
  size: "small",
  unit: "percent",
  listNote: "By condition grade",
  series: {
    "7d": {
      value: 71,
      deltaPct: 1.8,
      deltaGood: true,
      breakdownUnit: "count",
      breakdown: [
        { label: "Resellable as new", value: 84 },
        { label: "Resellable, open-box", value: 15 },
        { label: "Liquidated / written off", value: 41 },
      ],
      trend: [],
    },
    "30d": {
      value: 69,
      deltaPct: 0.9,
      deltaGood: false,
      breakdownUnit: "count",
      breakdown: [
        { label: "Resellable as new", value: 322 },
        { label: "Resellable, open-box", value: 64 },
        { label: "Liquidated / written off", value: 174 },
      ],
      trend: [],
    },
    "90d": {
      value: 73,
      deltaPct: 2.4,
      deltaGood: true,
      breakdownUnit: "count",
      breakdown: [
        { label: "Resellable as new", value: 1024 },
        { label: "Resellable, open-box", value: 173 },
        { label: "Liquidated / written off", value: 443 },
      ],
      trend: [],
    },
  },
};

// ---------------------------------------------------------------------------
// 4. Average processing time — intake -> inspection -> refund issuance.
// ---------------------------------------------------------------------------
const processingTime: TileDef = {
  id: "processing-time",
  title: "Avg. processing time",
  helpText: "Drop-off to refund issuance, in days",
  size: "small",
  unit: "days",
  listNote: "By pipeline stage",
  series: {
    "7d": {
      value: 2.4,
      deltaPct: 4.0,
      deltaGood: false,
      breakdownUnit: "days",
      breakdown: [
        { label: "Intake", value: 0.6 },
        { label: "Inspection", value: 1.1 },
        { label: "Refund issuance", value: 0.7 },
      ],
      trend: [],
    },
    "30d": {
      value: 2.7,
      deltaPct: 7.1,
      deltaGood: false,
      breakdownUnit: "days",
      breakdown: [
        { label: "Intake", value: 0.7 },
        { label: "Inspection", value: 1.3 },
        { label: "Refund issuance", value: 0.7 },
      ],
      trend: [],
    },
    "90d": {
      value: 3.1,
      deltaPct: 9.1,
      deltaGood: false,
      breakdownUnit: "days",
      breakdown: [
        { label: "Intake", value: 0.8 },
        { label: "Inspection", value: 1.5 },
        { label: "Refund issuance", value: 0.8 },
      ],
      trend: [],
    },
  },
};

// ---------------------------------------------------------------------------
// 5. Fraud flags — automated policy-abuse signals raised.
// ---------------------------------------------------------------------------
const fraudFlags: TileDef = {
  id: "fraud-flags",
  title: "Fraud flags raised",
  helpText: "Return requests held for manual policy review",
  size: "small",
  unit: "count",
  listNote: "By signal",
  series: {
    "7d": {
      value: 9,
      deltaPct: 12.5,
      deltaGood: false,
      breakdownUnit: "count",
      breakdown: [
        { label: "Wardrobing suspected", value: 4 },
        { label: "Mismatched serial", value: 2 },
        { label: "Repeat high-value returns", value: 3 },
      ],
      trend: [],
    },
    "30d": {
      value: 34,
      deltaPct: 9.7,
      deltaGood: false,
      breakdownUnit: "count",
      breakdown: [
        { label: "Wardrobing suspected", value: 15 },
        { label: "Mismatched serial", value: 8 },
        { label: "Repeat high-value returns", value: 11 },
      ],
      trend: [],
    },
    "90d": {
      value: 97,
      deltaPct: 14.1,
      deltaGood: false,
      breakdownUnit: "count",
      breakdown: [
        { label: "Wardrobing suspected", value: 44 },
        { label: "Mismatched serial", value: 21 },
        { label: "Repeat high-value returns", value: 32 },
      ],
      trend: [],
    },
  },
};

// ---------------------------------------------------------------------------
// 6. Carrier pickup SLA — on-time scheduled pickups, by carrier.
// ---------------------------------------------------------------------------
const carrierSla: TileDef = {
  id: "carrier-sla",
  title: "Carrier pickup SLA",
  helpText: "Scheduled pickups collected within their window",
  size: "small",
  unit: "percent",
  listNote: "By carrier",
  series: {
    "7d": {
      value: 85,
      deltaPct: 1.4,
      deltaGood: true,
      breakdownUnit: "percent",
      breakdown: [
        { label: "UPS", value: 92 },
        { label: "FedEx", value: 84 },
        { label: "USPS", value: 72 },
      ],
      trend: [],
    },
    "30d": {
      value: 82,
      deltaPct: 2.1,
      deltaGood: false,
      breakdownUnit: "percent",
      breakdown: [
        { label: "UPS", value: 92 },
        { label: "FedEx", value: 83 },
        { label: "USPS", value: 58 },
      ],
      trend: [],
    },
    "90d": {
      value: 84,
      deltaPct: 0.6,
      deltaGood: true,
      breakdownUnit: "percent",
      breakdown: [
        { label: "UPS", value: 93 },
        { label: "FedEx", value: 84 },
        { label: "USPS", value: 63 },
      ],
      trend: [],
    },
  },
};

// ---------------------------------------------------------------------------
// 7. Top return reason — share of RMAs, by stated reason.
// ---------------------------------------------------------------------------
const topReason: TileDef = {
  id: "top-reason",
  title: "Top return reason",
  helpText: "Share of RMAs, by customer-stated reason",
  size: "small",
  unit: "percent",
  listNote: "All reasons",
  series: {
    "7d": {
      value: 38,
      deltaPct: 2.0,
      deltaGood: false,
      breakdownUnit: "percent",
      breakdown: [
        { label: "Wrong size / fit", value: 38 },
        { label: "Changed mind", value: 24 },
        { label: "Damaged in transit", value: 16 },
        { label: "Not as described", value: 13 },
        { label: "Other", value: 9 },
      ],
      trend: [],
    },
    "30d": {
      value: 36,
      deltaPct: 1.0,
      deltaGood: false,
      breakdownUnit: "percent",
      breakdown: [
        { label: "Wrong size / fit", value: 36 },
        { label: "Changed mind", value: 26 },
        { label: "Damaged in transit", value: 15 },
        { label: "Not as described", value: 14 },
        { label: "Other", value: 9 },
      ],
      trend: [],
    },
    "90d": {
      value: 35,
      deltaPct: 0.5,
      deltaGood: true,
      breakdownUnit: "percent",
      breakdown: [
        { label: "Wrong size / fit", value: 35 },
        { label: "Changed mind", value: 27 },
        { label: "Damaged in transit", value: 14 },
        { label: "Not as described", value: 15 },
        { label: "Other", value: 9 },
      ],
      trend: [],
    },
  },
};

// ---------------------------------------------------------------------------
// 8. Resale channel recovery — dollars recovered from open-box / liquidated
//    stock, by resale channel.
// ---------------------------------------------------------------------------
const resaleRecovery: TileDef = {
  id: "resale-recovery",
  title: "Resale recovery",
  helpText: "Dollars recovered on open-box and liquidated stock",
  size: "small",
  unit: "currency",
  listNote: "By resale channel",
  series: {
    "7d": {
      value: 9840,
      deltaPct: 6.2,
      deltaGood: true,
      breakdownUnit: "currency",
      breakdown: [
        { label: "Outlet storefront", value: 5100 },
        { label: "B-stock marketplace", value: 3200 },
        { label: "Bulk liquidator", value: 1540 },
      ],
      trend: [],
    },
    "30d": {
      value: 38900,
      deltaPct: 3.8,
      deltaGood: true,
      breakdownUnit: "currency",
      breakdown: [
        { label: "Outlet storefront", value: 19800 },
        { label: "B-stock marketplace", value: 13100 },
        { label: "Bulk liquidator", value: 6000 },
      ],
      trend: [],
    },
    "90d": {
      value: 114600,
      deltaPct: 5.1,
      deltaGood: true,
      breakdownUnit: "currency",
      breakdown: [
        { label: "Outlet storefront", value: 57000 },
        { label: "B-stock marketplace", value: 40100 },
        { label: "Bulk liquidator", value: 17500 },
      ],
      trend: [],
    },
  },
};

export const TILES: TileDef[] = [
  openReturns,
  refundValue,
  restockRate,
  processingTime,
  fraudFlags,
  carrierSla,
  topReason,
  resaleRecovery,
];

// ---------------------------------------------------------------------------
// Supporting table — recent return requests. Independent of the period
// toggle: this is a live-looking recent-activity feed, not a period rollup.
// ---------------------------------------------------------------------------
export type ReturnStatus =
  | "Awaiting drop-off"
  | "In transit"
  | "Received"
  | "Inspecting"
  | "Refunded"
  | "Rejected";

export interface ReturnRow {
  id: string;
  order: string;
  customer: string;
  initials: string;
  avatarColor: string; // fixed, not random — indexed by row position
  item: string;
  reason: string;
  status: ReturnStatus;
  value: number;
  requested: string; // literal date label, never new Date()
  requestedOrder: number; // fixed recency ordinal for sorting — higher is more recent
  carrier: "UPS" | "FedEx" | "USPS";
  flagged: boolean;
  highValue: boolean;
}

export const RETURN_ROWS: ReturnRow[] = [
  {
    id: "r1",
    order: "ORD-10482",
    customer: "Mara Lindqvist",
    initials: "ML",
    avatarColor: "#2541B2",
    item: "Alpine Shell Jacket — Slate",
    reason: "Wrong size / fit",
    status: "Inspecting",
    value: 189,
    requested: "Dec 05",
    requestedOrder: 10,
    carrier: "UPS",
    flagged: false,
    highValue: false,
  },
  {
    id: "r2",
    order: "ORD-10479",
    customer: "Theo Banh",
    initials: "TB",
    avatarColor: "#8A5A2B",
    item: "Trail Runner Pack 32L",
    reason: "Changed mind",
    status: "Refunded",
    value: 264,
    requested: "Dec 04",
    requestedOrder: 9,
    carrier: "FedEx",
    flagged: false,
    highValue: false,
  },
  {
    id: "r3",
    order: "ORD-10475",
    customer: "Priya Oduya",
    initials: "PO",
    avatarColor: "#7A2E8C",
    item: "Summit Down Parka",
    reason: "Damaged in transit",
    status: "Received",
    value: 412,
    requested: "Dec 04",
    requestedOrder: 8,
    carrier: "USPS",
    flagged: false,
    highValue: true,
  },
  {
    id: "r4",
    order: "ORD-10468",
    customer: "Lars Oyelaran",
    initials: "LO",
    avatarColor: "#1F6F5C",
    item: "Ridge Hiking Boots — 10",
    reason: "Wrong size / fit",
    status: "Awaiting drop-off",
    value: 148,
    requested: "Dec 03",
    requestedOrder: 7,
    carrier: "UPS",
    flagged: false,
    highValue: false,
  },
  {
    id: "r5",
    order: "ORD-10461",
    customer: "Noor Faulkner",
    initials: "NF",
    avatarColor: "#B23A2E",
    item: "Basecamp Tent 4P",
    reason: "Not as described",
    status: "In transit",
    value: 329,
    requested: "Dec 02",
    requestedOrder: 6,
    carrier: "FedEx",
    flagged: true,
    highValue: true,
  },
  {
    id: "r6",
    order: "ORD-10457",
    customer: "Yusuf Palacios",
    initials: "YP",
    avatarColor: "#2541B2",
    item: "Alpine Shell Jacket — Moss",
    reason: "Changed mind",
    status: "Inspecting",
    value: 179,
    requested: "Dec 02",
    requestedOrder: 5,
    carrier: "USPS",
    flagged: false,
    highValue: false,
  },
  {
    id: "r7",
    order: "ORD-10450",
    customer: "Elin Marsh",
    initials: "EM",
    avatarColor: "#8A5A2B",
    item: "Trail Runner Pack 32L (x2)",
    reason: "Wardrobing suspected",
    status: "Refunded",
    value: 528,
    requested: "Dec 01",
    requestedOrder: 4,
    carrier: "UPS",
    flagged: true,
    highValue: true,
  },
  {
    id: "r8",
    order: "ORD-10444",
    customer: "Kofi Brandao",
    initials: "KB",
    avatarColor: "#7A2E8C",
    item: "Summit Down Parka",
    reason: "Wrong size / fit",
    status: "Received",
    value: 398,
    requested: "Nov 30",
    requestedOrder: 3,
    carrier: "FedEx",
    flagged: false,
    highValue: true,
  },
  {
    id: "r9",
    order: "ORD-10439",
    customer: "Saoirse Winters",
    initials: "SW",
    avatarColor: "#1F6F5C",
    item: "Ridge Hiking Boots — 8",
    reason: "Damaged in transit",
    status: "Rejected",
    value: 0,
    requested: "Nov 29",
    requestedOrder: 2,
    carrier: "USPS",
    flagged: false,
    highValue: false,
  },
  {
    id: "r10",
    order: "ORD-10433",
    customer: "Dmitri Volkov",
    initials: "DV",
    avatarColor: "#B23A2E",
    item: "Basecamp Tent 4P",
    reason: "Repeat high-value return",
    status: "Inspecting",
    value: 329,
    requested: "Nov 28",
    requestedOrder: 1,
    carrier: "UPS",
    flagged: true,
    highValue: true,
  },
];

// A single, fixed "draft" row the New return button toggles on and off —
// deterministic, not a random id, so it is safe to render on the server.
export const DRAFT_ROW: ReturnRow = {
  id: "draft-0",
  order: "ORD-10486",
  customer: "Hana Sorensen",
  initials: "HS",
  avatarColor: "#2541B2",
  item: "Alpine Shell Jacket — Slate",
  reason: "Wrong size / fit",
  status: "Awaiting drop-off",
  value: 189,
  requested: "Dec 09",
  requestedOrder: 11,
  carrier: "UPS",
  flagged: false,
  highValue: false,
};

export const WORKSPACES = ["Loopline — Outerbound Supply", "Loopline — Fieldward Co"] as const;

export const NOTIFICATIONS = [
  {
    id: "n1",
    title: "USPS pickup SLA dropped below 75%",
    detail: "7-day on-time rate is now 72% for USPS.",
    read: false,
  },
  {
    id: "n2",
    title: "3 returns held for fraud review",
    detail: "Wardrobing signal triggered on repeat high-value RMAs.",
    read: false,
  },
  {
    id: "n3",
    title: "Weekly resale recovery report is ready",
    detail: "$9,840 recovered across outlet, B-stock, and bulk channels.",
    read: true,
  },
] as const;

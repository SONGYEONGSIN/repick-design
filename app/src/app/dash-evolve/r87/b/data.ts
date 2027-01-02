/**
 * Custody — repick's internal listing-authentication & trust-signal console.
 *
 * All data below is a fixed fixture: every timestamp is derived from the
 * single frozen constant `REFERENCE_TS` via `Date.parse`, never from
 * `Date.now()` or `Math.random()`. Re-rendering, re-mounting, or reloading
 * the page always produces the exact same feed, buckets, and totals.
 */

export type Window = "1h" | "24h" | "7d";
export type Severity = "critical" | "high" | "medium" | "low";
export type SignalType =
  | "counterfeit-risk"
  | "price-anomaly"
  | "duplicate-listing"
  | "account-risk"
  | "image-mismatch";
export type EventStatus = "open" | "reviewing" | "cleared" | "escalated";

export interface Actor {
  name: string;
  initials: string;
  role: string;
  automated: boolean;
}

export interface SignalEvent {
  id: string;
  listingId: string;
  title: string;
  category: string;
  signalType: SignalType;
  severity: Severity;
  confidence: number; // 0-100
  actor: Actor;
  status: EventStatus;
  /** minutes before REFERENCE_TS */
  minutesAgo: number;
  timestamp: string; // ISO, derived from minutesAgo
}

/** Frozen "now" for this fixture — deliberately not `Date.now()`. */
export const REFERENCE_ISO = "2027-01-01T09:42:00.000Z";
const REFERENCE_TS = Date.parse(REFERENCE_ISO);

function ts(minutesAgo: number): string {
  return new Date(REFERENCE_TS - minutesAgo * 60_000).toISOString();
}

export const WINDOW_MS: Record<Window, number> = {
  "1h": 60 * 60_000,
  "24h": 24 * 60 * 60_000,
  "7d": 7 * 24 * 60 * 60_000,
};

export const WINDOW_LABEL: Record<Window, string> = {
  "1h": "Last hour",
  "24h": "Last 24 hours",
  "7d": "Last 7 days",
};

export const SIGNAL_LABEL: Record<SignalType, string> = {
  "counterfeit-risk": "Counterfeit risk",
  "price-anomaly": "Price anomaly",
  "duplicate-listing": "Duplicate listing",
  "account-risk": "Account risk",
  "image-mismatch": "Image mismatch",
};

export const SEVERITY_LABEL: Record<Severity, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

export const STATUS_LABEL: Record<EventStatus, string> = {
  open: "Open",
  reviewing: "Reviewing",
  cleared: "Cleared",
  escalated: "Escalated",
};

const MODEL: Actor = { name: "Authenticity Model v4", initials: "AM", role: "Automated signal", automated: true };
const PRICING: Actor = { name: "Pricing Guard", initials: "PG", role: "Automated signal", automated: true };
const PRIYA: Actor = { name: "Priya N.", initials: "PN", role: "Trust & safety", automated: false };
const MARCUS: Actor = { name: "Marcus O.", initials: "MO", role: "Trust & safety", automated: false };
const DANA: Actor = { name: "Dana K.", initials: "DK", role: "Senior reviewer", automated: false };

interface RawEvent {
  listingId: string;
  title: string;
  category: string;
  signalType: SignalType;
  severity: Severity;
  confidence: number;
  actor: Actor;
  status: EventStatus;
  minutesAgo: number;
}

const RAW: RawEvent[] = [
  { listingId: "LST-48213", title: "Patagonia Retro-X Fleece, Size M", category: "Outerwear", signalType: "counterfeit-risk", severity: "critical", confidence: 94, actor: MODEL, status: "open", minutesAgo: 2 },
  { listingId: "LST-48209", title: "Air Jordan 1 Retro High OG", category: "Sneakers", signalType: "price-anomaly", severity: "high", confidence: 81, actor: PRICING, status: "reviewing", minutesAgo: 9 },
  { listingId: "LST-48201", title: "Coach Tabby Shoulder Bag", category: "Handbags", signalType: "duplicate-listing", severity: "medium", confidence: 67, actor: MODEL, status: "open", minutesAgo: 14 },
  { listingId: "LST-48198", title: "Seiko 5 Sports SRPD SKX Mod", category: "Watches", signalType: "account-risk", severity: "low", confidence: 41, actor: PRIYA, status: "cleared", minutesAgo: 22 },
  { listingId: "LST-48190", title: "Carhartt Detroit Jacket, Duck Canvas", category: "Outerwear", signalType: "image-mismatch", severity: "high", confidence: 77, actor: MODEL, status: "open", minutesAgo: 31 },
  { listingId: "LST-48184", title: "Rolex Oyster Perpetual 36mm", category: "Watches", signalType: "counterfeit-risk", severity: "critical", confidence: 97, actor: MODEL, status: "escalated", minutesAgo: 40 },
  { listingId: "LST-48177", title: "Levi's 501 Original, Vintage Wash", category: "Denim", signalType: "price-anomaly", severity: "medium", confidence: 58, actor: PRICING, status: "reviewing", minutesAgo: 48 },
  { listingId: "LST-48170", title: "Herman Miller Aeron, Size B", category: "Furniture", signalType: "duplicate-listing", severity: "low", confidence: 36, actor: MARCUS, status: "cleared", minutesAgo: 55 },
  { listingId: "LST-48159", title: "Supreme Box Logo Hoodie FW19", category: "Streetwear", signalType: "counterfeit-risk", severity: "high", confidence: 83, actor: MODEL, status: "open", minutesAgo: 75 },
  { listingId: "LST-48151", title: "Sony A7 III Body Only", category: "Electronics", signalType: "account-risk", severity: "medium", confidence: 62, actor: PRIYA, status: "reviewing", minutesAgo: 110 },
  { listingId: "LST-48140", title: "Chrome Hearts Cross Ring, Silver", category: "Streetwear", signalType: "image-mismatch", severity: "critical", confidence: 91, actor: MODEL, status: "escalated", minutesAgo: 150 },
  { listingId: "LST-48133", title: "North Face Nuptse 700 Fill", category: "Outerwear", signalType: "price-anomaly", severity: "low", confidence: 33, actor: PRICING, status: "cleared", minutesAgo: 200 },
  { listingId: "LST-48122", title: "Stone Island Garment Dyed Overshirt", category: "Streetwear", signalType: "duplicate-listing", severity: "high", confidence: 74, actor: MARCUS, status: "open", minutesAgo: 260 },
  { listingId: "LST-48116", title: "New Balance 990v5 Made in USA", category: "Sneakers", signalType: "counterfeit-risk", severity: "medium", confidence: 55, actor: MODEL, status: "reviewing", minutesAgo: 320 },
  { listingId: "LST-48107", title: "Dyson V11 Absolute, Cordless", category: "Electronics", signalType: "account-risk", severity: "low", confidence: 29, actor: DANA, status: "cleared", minutesAgo: 400 },
  { listingId: "LST-48098", title: "Cartier Love Bracelet, 18k Yellow", category: "Watches", signalType: "price-anomaly", severity: "critical", confidence: 95, actor: PRICING, status: "open", minutesAgo: 480 },
  { listingId: "LST-48085", title: "Acne Studios Mohair Scarf", category: "Streetwear", signalType: "image-mismatch", severity: "high", confidence: 79, actor: MODEL, status: "reviewing", minutesAgo: 600 },
  { listingId: "LST-48071", title: "IKEA Pax Wardrobe, Assembled", category: "Furniture", signalType: "duplicate-listing", severity: "medium", confidence: 51, actor: MARCUS, status: "cleared", minutesAgo: 720 },
  { listingId: "LST-48062", title: "Levi's Trucker Jacket, Type III", category: "Denim", signalType: "counterfeit-risk", severity: "low", confidence: 38, actor: MODEL, status: "cleared", minutesAgo: 840 },
  { listingId: "LST-48050", title: "Gucci GG Marmont Mini Bag", category: "Handbags", signalType: "account-risk", severity: "critical", confidence: 92, actor: PRIYA, status: "escalated", minutesAgo: 960 },
  { listingId: "LST-48041", title: "Canon EOS R6 Mark II, Kit Lens", category: "Electronics", signalType: "price-anomaly", severity: "high", confidence: 72, actor: PRICING, status: "open", minutesAgo: 1080 },
  { listingId: "LST-48033", title: "Jordan 4 Retro Bred Reimagined", category: "Sneakers", signalType: "image-mismatch", severity: "medium", confidence: 60, actor: MODEL, status: "reviewing", minutesAgo: 1200 },
  { listingId: "LST-48020", title: "Eames Lounge Chair & Ottoman", category: "Furniture", signalType: "duplicate-listing", severity: "low", confidence: 31, actor: DANA, status: "cleared", minutesAgo: 1320 },
  { listingId: "LST-47988", title: "Omega Seamaster Diver 300M", category: "Watches", signalType: "counterfeit-risk", severity: "high", confidence: 85, actor: MODEL, status: "cleared", minutesAgo: 1800 },
  { listingId: "LST-47941", title: "Patagonia Better Sweater, Fleece", category: "Outerwear", signalType: "price-anomaly", severity: "medium", confidence: 54, actor: PRICING, status: "cleared", minutesAgo: 2600 },
  { listingId: "LST-47889", title: "Louis Vuitton Neverfull MM", category: "Handbags", signalType: "image-mismatch", severity: "critical", confidence: 93, actor: MODEL, status: "escalated", minutesAgo: 3600 },
  { listingId: "LST-47820", title: "Bose QuietComfort Ultra", category: "Electronics", signalType: "account-risk", severity: "low", confidence: 27, actor: DANA, status: "cleared", minutesAgo: 5000 },
  { listingId: "LST-47755", title: "Bape Shark Full Zip Hoodie", category: "Streetwear", signalType: "duplicate-listing", severity: "high", confidence: 70, actor: MARCUS, status: "cleared", minutesAgo: 7000 },
  { listingId: "LST-47690", title: "Raymond Weil Freelancer Auto", category: "Watches", signalType: "counterfeit-risk", severity: "medium", confidence: 49, actor: MODEL, status: "cleared", minutesAgo: 8500 },
  { listingId: "LST-47612", title: "Hermès Clic H Bracelet, Enamel", category: "Handbags", signalType: "price-anomaly", severity: "critical", confidence: 96, actor: PRICING, status: "escalated", minutesAgo: 9500 },
];

export const FEED_EVENTS: SignalEvent[] = RAW.map((r, i) => ({
  id: `evt-${String(i + 1).padStart(3, "0")}`,
  listingId: r.listingId,
  title: r.title,
  category: r.category,
  signalType: r.signalType,
  severity: r.severity,
  confidence: r.confidence,
  actor: r.actor,
  status: r.status,
  minutesAgo: r.minutesAgo,
  timestamp: ts(r.minutesAgo),
})).sort((a, b) => a.minutesAgo - b.minutesAgo);

export function eventsInWindow(window: Window): SignalEvent[] {
  const maxMinutes = WINDOW_MS[window] / 60_000;
  return FEED_EVENTS.filter((e) => e.minutesAgo <= maxMinutes);
}

/** Human-readable relative age, computed from the fixed minutesAgo fixture. */
export function relativeAge(minutesAgo: number): string {
  if (minutesAgo < 60) return `${minutesAgo}m ago`;
  const hours = minutesAgo / 60;
  if (hours < 24) return `${Math.round(hours * 10) / 10}h ago`;
  const days = hours / 24;
  return `${Math.round(days * 10) / 10}d ago`;
}

export interface Bucket {
  label: string;
  bySeverity: Record<Severity, number>;
  total: number;
}

const BUCKET_PLAN: Record<Window, { count: number; labels: string[] }> = {
  "1h": { count: 6, labels: ["-60m", "-50m", "-40m", "-30m", "-20m", "-10m"] },
  "24h": { count: 8, labels: ["-24h", "-21h", "-18h", "-15h", "-12h", "-9h", "-6h", "-3h"] },
  "7d": { count: 7, labels: ["-7d", "-6d", "-5d", "-4d", "-3d", "-2d"] },
};
// "7d" needs one more label to reach 7 buckets — appended below to keep the
// literal array above readable at a glance.
BUCKET_PLAN["7d"].labels.push("-1d");

/**
 * Partitions already-window-filtered events into equal-width time buckets,
 * oldest bucket first. Every event falls into exactly one bucket (the
 * partition is total, so sum(bucket.total) === events.length always —
 * the chart's displayed subtotal-per-bucket and total-for-window can never
 * drift apart because both are derived from this one pass).
 */
export function bucketize(events: SignalEvent[], window: Window): Bucket[] {
  const plan = BUCKET_PLAN[window];
  const bucketMinutes = WINDOW_MS[window] / 60_000 / plan.count;
  const buckets: Bucket[] = plan.labels.map((label) => ({
    label,
    bySeverity: { critical: 0, high: 0, medium: 0, low: 0 },
    total: 0,
  }));
  for (const e of events) {
    const idxFromNow = Math.floor(e.minutesAgo / bucketMinutes);
    const idx = Math.min(Math.max(plan.count - 1 - idxFromNow, 0), plan.count - 1);
    buckets[idx].bySeverity[e.severity]++;
    buckets[idx].total++;
  }
  return buckets;
}

export interface SeverityTotals {
  bySeverity: Record<Severity, number>;
  total: number;
}

/** Same guarantee as `bucketize`: derived from one pass over one array, so
 * the four severity counts always sum exactly to `total`. */
export function severityTotals(events: SignalEvent[]): SeverityTotals {
  const bySeverity: Record<Severity, number> = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const e of events) bySeverity[e.severity]++;
  return { bySeverity, total: events.length };
}

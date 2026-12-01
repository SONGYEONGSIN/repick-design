// Deterministic dummy data for Probity — an expense-audit review console.
// No Math.random, no Date.now, no `new Date()` anywhere: every date is a literal string,
// every "trend" value is produced by a pure function of fixed inputs (Math.sin/cos are
// deterministic, not random), so the page renders identically on server and client.

export type Department = "Sales" | "Engineering" | "Marketing" | "Operations" | "Customer Success" | "Finance";

export type Status = "Pending review" | "Escalated to manager" | "Awaiting receipt" | "Cleared — monitoring";

export type Severity = "critical" | "high" | "medium" | "low";

export const COMPANY_NAME = "Solenne Dynamics";

export const SEVERITY_LABEL: Record<Severity, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

export const SEVERITY_LABEL_SHORT: Record<Severity, string> = {
  critical: "Crit",
  high: "High",
  medium: "Med",
  low: "Low",
};

export function severityFromScore(score: number): Severity {
  if (score >= 85) return "critical";
  if (score >= 65) return "high";
  if (score >= 40) return "medium";
  return "low";
}

export const SEVERITY_RANK: Record<Severity, number> = { critical: 3, high: 2, medium: 1, low: 0 };

export interface Employee {
  id: string;
  name: string;
  department: Department;
  role: string;
  photoId: string;
  historyBaseline: number;
  seedIndex: number;
}

// Nine fixed, hand-picked Unsplash portrait photo ids — one per employee, never chosen by
// randomized indexing. Subjects are professional headshot-style portraits matching an
// office/corporate context.
export const EMPLOYEES: Employee[] = [
  { id: "e1", name: "Marcus Webb", department: "Sales", role: "Account Executive", photoId: "1507003211169-0a1dd7228f2d", historyBaseline: 6, seedIndex: 0 },
  { id: "e2", name: "Priya Chandrasekaran", department: "Engineering", role: "Staff Engineer", photoId: "1494790108377-be9c29b20924", historyBaseline: 2, seedIndex: 1 },
  { id: "e3", name: "Dana Okafor", department: "Marketing", role: "Brand Lead", photoId: "1529626455594-4ff0802cfb7e", historyBaseline: 7, seedIndex: 2 },
  { id: "e4", name: "Felix Transom", department: "Sales", role: "Enterprise AE", photoId: "1517841905240-472988babdf9", historyBaseline: 5, seedIndex: 3 },
  { id: "e5", name: "Haruto Ishikawa", department: "Operations", role: "Logistics Manager", photoId: "1500648767791-00dcc994a43e", historyBaseline: 2, seedIndex: 4 },
  { id: "e6", name: "Greta Lindqvist", department: "Customer Success", role: "Senior CSM", photoId: "1544005313-94ddf0286df2", historyBaseline: 6, seedIndex: 5 },
  { id: "e7", name: "Omar Haddad", department: "Engineering", role: "Solutions Architect", photoId: "1522529599102-193c0d76b5b6", historyBaseline: 3, seedIndex: 6 },
  { id: "e8", name: "Lucía Fernández", department: "Finance", role: "Senior Analyst", photoId: "1534528741775-53994a69daeb", historyBaseline: 1, seedIndex: 7 },
  { id: "e9", name: "Wyatt Sorensen", department: "Sales", role: "SDR Manager", photoId: "1508214751196-bcfd4ca60f91", historyBaseline: 8, seedIndex: 8 },
];

export const EMPLOYEE_BY_ID = new Map(EMPLOYEES.map((e) => [e.id, e]));

export interface LineItem {
  category: string;
  description: string;
  date: string;
  amount: number;
  flag?: string;
}

export interface Report {
  id: string;
  employeeId: string;
  submitted: string;
  status: Status;
  riskScore: number;
  violations: string[];
  lineItems: LineItem[];
}

function total(items: LineItem[]): number {
  return Math.round(items.reduce((sum, it) => sum + it.amount, 0) * 100) / 100;
}

export const REPORTS: Report[] = [
  {
    id: "R-0512",
    employeeId: "e1",
    submitted: "2026-11-18",
    status: "Escalated to manager",
    riskScore: 92,
    violations: ["Missing receipt over $75", "Weekend travel with no approved trip request"],
    lineItems: [
      { category: "Airfare", description: "United UA 885, ORD → LAX", date: "2026-11-15", amount: 548.2 },
      { category: "Lodging", description: "The Langham, Los Angeles (2 nights)", date: "2026-11-15", amount: 742.0 },
      { category: "Ground Transport", description: "Rideshare, airport → hotel", date: "2026-11-15", amount: 64.3 },
      { category: "Client Entertainment", description: "Dinner, prospect meeting (Saturday)", date: "2026-11-16", amount: 612.1, flag: "Weekend travel anomaly" },
      { category: "Gifts & Entertainment", description: "Client welcome basket, unreceipted", date: "2026-11-16", amount: 218.0, flag: "Missing receipt" },
    ],
  },
  {
    id: "R-0498",
    employeeId: "e2",
    submitted: "2026-11-20",
    status: "Pending review",
    riskScore: 28,
    violations: ["Receipt image unreadable"],
    lineItems: [
      { category: "Software & Subscriptions", description: "Figma, annual seat upgrade", date: "2026-11-10", amount: 144.0 },
      { category: "Office Supplies", description: "Replacement laptop charger", date: "2026-11-12", amount: 79.2, flag: "Receipt unreadable" },
      { category: "Conference & Training", description: "O'Reilly, online course bundle", date: "2026-11-14", amount: 263.0 },
    ],
  },
  {
    id: "R-0505",
    employeeId: "e3",
    submitted: "2026-11-19",
    status: "Pending review",
    riskScore: 81,
    violations: ["Client entertainment over policy cap", "Alcohol line item flagged"],
    lineItems: [
      { category: "Client Entertainment", description: "Dinner, agency partner kickoff (wine pairing)", date: "2026-11-13", amount: 1840.0, flag: "Over cap · alcohol" },
      { category: "Lodging", description: "Hotel, offsite shoot (1 night)", date: "2026-11-13", amount: 410.0 },
      { category: "Conference & Training", description: "Trade show booth staffing fee", date: "2026-11-14", amount: 890.0 },
      { category: "Ground Transport", description: "Cargo van rental, day rate", date: "2026-11-14", amount: 200.0 },
    ],
  },
  {
    id: "R-0509",
    employeeId: "e4",
    submitted: "2026-11-17",
    status: "Pending review",
    riskScore: 54,
    violations: ["Duplicate charge suspected"],
    lineItems: [
      { category: "Airfare", description: "American AA 231, DFW → JFK", date: "2026-11-14", amount: 486.4 },
      { category: "Lodging", description: "Marriott, New York (2 nights)", date: "2026-11-14", amount: 588.0 },
      { category: "Ground Transport", description: "Rideshare, JFK → hotel", date: "2026-11-14", amount: 96.02 },
      { category: "Ground Transport", description: "Rideshare, JFK → hotel", date: "2026-11-14", amount: 96.02, flag: "Duplicate charge" },
      { category: "Meals & Entertainment", description: "Coffee meeting", date: "2026-11-15", amount: 8.98 },
    ],
  },
  {
    id: "R-0500",
    employeeId: "e5",
    submitted: "2026-11-21",
    status: "Pending review",
    riskScore: 22,
    violations: ["Mileage rate mismatch"],
    lineItems: [
      { category: "Ground Transport", description: "Personal vehicle mileage, warehouse visit (142 mi @ $0.67)", date: "2026-11-18", amount: 95.14, flag: "Mileage rate mismatch" },
      { category: "Office Supplies", description: "Pallet labels & shipping tape", date: "2026-11-19", amount: 187.04 },
      { category: "Shipping & Postage", description: "Freight pallet, replacement parts", date: "2026-11-19", amount: 330.0 },
    ],
  },
  {
    id: "R-0511",
    employeeId: "e6",
    submitted: "2026-11-15",
    status: "Awaiting receipt",
    riskScore: 77,
    violations: ["Missing receipt over $75", "Lodging rate exceeds city cap"],
    lineItems: [
      { category: "Airfare", description: "Southwest WN 440, DEN → SEA", date: "2026-11-11", amount: 312.0 },
      { category: "Lodging", description: "Fairmont, Seattle (3 nights)", date: "2026-11-11", amount: 972.0, flag: "Exceeds city cap" },
      { category: "Ground Transport", description: "Rideshare, 4 trips", date: "2026-11-11", amount: 168.75 },
      { category: "Client Entertainment", description: "Customer appreciation lunch, unreceipted", date: "2026-11-13", amount: 388.0, flag: "Missing receipt" },
    ],
  },
  {
    id: "R-0503",
    employeeId: "e7",
    submitted: "2026-11-20",
    status: "Pending review",
    riskScore: 48,
    violations: ["Software subscription not pre-approved"],
    lineItems: [
      { category: "Software & Subscriptions", description: "Datadog, add-on seats (Q4)", date: "2026-11-05", amount: 640.0, flag: "Not pre-approved" },
      { category: "Conference & Training", description: "KubeCon, workshop pass", date: "2026-11-08", amount: 280.3 },
    ],
  },
  {
    id: "R-0507",
    employeeId: "e8",
    submitted: "2026-11-14",
    status: "Pending review",
    riskScore: 19,
    violations: ["Weekend date on meal charge"],
    lineItems: [
      { category: "Meals & Entertainment", description: "Working dinner, close-the-books (Saturday)", date: "2026-11-07", amount: 86.4, flag: "Weekend date" },
      { category: "Office Supplies", description: "Printer toner, finance floor", date: "2026-11-09", amount: 112.2 },
      { category: "Shipping & Postage", description: "Notarized filings courier", date: "2026-11-10", amount: 77.0 },
    ],
  },
  {
    id: "R-0514",
    employeeId: "e9",
    submitted: "2026-11-22",
    status: "Escalated to manager",
    riskScore: 95,
    violations: ["Client entertainment over policy cap", "Missing receipt over $75", "Duplicate charge suspected"],
    lineItems: [
      { category: "Airfare", description: "Delta DL 1842, SFO → ORD", date: "2026-11-19", amount: 812.4 },
      { category: "Lodging", description: "Four Seasons, Chicago (3 nights)", date: "2026-11-19", amount: 1614.0 },
      { category: "Client Entertainment", description: "Dinner, Acme Corp renewal (incl. wine)", date: "2026-11-20", amount: 968.45, flag: "Over cap" },
      { category: "Ground Transport", description: "Rideshare, airport → hotel", date: "2026-11-19", amount: 38.5 },
      { category: "Ground Transport", description: "Rideshare, hotel → client site", date: "2026-11-20", amount: 42.0 },
      { category: "Ground Transport", description: "Rideshare, client site → hotel", date: "2026-11-20", amount: 95.0 },
      { category: "Ground Transport", description: "Rideshare, hotel → airport", date: "2026-11-22", amount: 38.5, flag: "Duplicate charge" },
      { category: "Meals & Entertainment", description: "Per-diem overage, dinner (solo)", date: "2026-11-21", amount: 312.0 },
      { category: "Gifts & Entertainment", description: "Client appreciation gift, unreceipted", date: "2026-11-20", amount: 200.0, flag: "Missing receipt" },
    ],
  },
  {
    id: "R-0496",
    employeeId: "e1",
    submitted: "2026-10-29",
    status: "Cleared — monitoring",
    riskScore: 41,
    violations: ["Over per-diem"],
    lineItems: [
      { category: "Airfare", description: "United UA 552, ORD → ATL", date: "2026-10-25", amount: 398.0 },
      { category: "Lodging", description: "Hyatt, Atlanta (2 nights)", date: "2026-10-25", amount: 628.0 },
      { category: "Meals & Entertainment", description: "Per-diem meals, 3 days", date: "2026-10-25", amount: 342.3, flag: "Over per-diem" },
      { category: "Ground Transport", description: "Rideshare, 3 trips", date: "2026-10-25", amount: 192.0 },
    ],
  },
  {
    id: "R-0501",
    employeeId: "e3",
    submitted: "2026-11-12",
    status: "Pending review",
    riskScore: 24,
    violations: ["Receipt currency mismatch"],
    lineItems: [
      { category: "Conference & Training", description: "Design conference pass (paid in EUR)", date: "2026-11-02", amount: 612.0, flag: "Currency mismatch" },
      { category: "Ground Transport", description: "Airport transfer", date: "2026-11-02", amount: 84.9 },
      { category: "Office Supplies", description: "Booth signage reprint", date: "2026-11-03", amount: 149.0 },
    ],
  },
  {
    id: "R-0510",
    employeeId: "e4",
    submitted: "2026-11-16",
    status: "Pending review",
    riskScore: 73,
    violations: ["Lodging rate exceeds city cap", "Duplicate charge suspected"],
    lineItems: [
      { category: "Airfare", description: "Delta DL 1140, DFW → SFO", date: "2026-11-12", amount: 612.0 },
      { category: "Lodging", description: "Ritz-Carlton, San Francisco (3 nights)", date: "2026-11-12", amount: 1614.0, flag: "Exceeds city cap" },
      { category: "Client Entertainment", description: "Dinner, renewal negotiation", date: "2026-11-13", amount: 448.15 },
      { category: "Ground Transport", description: "Rideshare, SFO → hotel", date: "2026-11-12", amount: 93.0 },
      { category: "Ground Transport", description: "Rideshare, SFO → hotel", date: "2026-11-12", amount: 93.0, flag: "Duplicate charge" },
      { category: "Office Supplies", description: "Client leave-behind materials", date: "2026-11-13", amount: 100.0 },
    ],
  },
];

// Sanity: every report's lineItems sum to a figure we treat as that report's total — computed,
// never duplicated by hand, so the two can never drift apart.
export const REPORT_TOTAL = new Map(REPORTS.map((r) => [r.id, total(r.lineItems)]));

export function reportTotal(r: Report): number {
  return REPORT_TOTAL.get(r.id) ?? total(r.lineItems);
}

export function categorySubtotals(r: Report): Array<{ category: string; amount: number }> {
  const map = new Map<string, number>();
  for (const item of r.lineItems) {
    map.set(item.category, Math.round(((map.get(item.category) ?? 0) + item.amount) * 100) / 100);
  }
  return Array.from(map.entries()).map(([category, amount]) => ({ category, amount }));
}

export interface FiveNumberSummary {
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
}

// Trailing-12-month per-report spend distribution, by department (peer group) and by individual
// submitter — hand-authored, internally consistent (min ≤ q1 ≤ median ≤ q3 ≤ max).
export const DEPARTMENT_SPEND: Record<Department, FiveNumberSummary> = {
  Sales: { min: 180, q1: 420, median: 780, q3: 1450, max: 4120.85 },
  Engineering: { min: 90, q1: 210, median: 380, q3: 650, max: 1400 },
  Marketing: { min: 140, q1: 360, median: 620, q3: 1100, max: 3340 },
  Operations: { min: 60, q1: 180, median: 320, q3: 540, max: 980 },
  "Customer Success": { min: 120, q1: 300, median: 560, q3: 980, max: 1840.75 },
  Finance: { min: 50, q1: 140, median: 230, q3: 400, max: 720 },
};

export const SUBMITTER_SPEND: Record<string, FiveNumberSummary> = {
  e1: { min: 210, q1: 540, median: 980, q3: 1620, max: 2184.6 },
  e2: { min: 95, q1: 180, median: 310, q3: 480, max: 486.2 },
  e3: { min: 160, q1: 420, median: 845.9, q3: 1840, max: 3340.0 },
  e4: { min: 240, q1: 610, median: 1275.42, q3: 2200, max: 2960.15 },
  e5: { min: 70, q1: 190, median: 340, q3: 520, max: 612.18 },
  e6: { min: 130, q1: 310, median: 590, q3: 1020, max: 1840.75 },
  e7: { min: 100, q1: 220, median: 400, q3: 680, max: 920.3 },
  e8: { min: 50, q1: 140, median: 230, q3: 300, max: 390 },
  e9: { min: 320, q1: 980, median: 1840, q3: 2960.15, max: 4120.85 },
};

export const MONTH_LABELS_12 = [
  "Dec '25", "Jan '26", "Feb '26", "Mar '26", "Apr '26", "May '26",
  "Jun '26", "Jul '26", "Aug '26", "Sep '26", "Oct '26", "Nov '26",
];

export interface MonthPoint {
  month: string;
  count: number;
  low: number;
  high: number;
}

/** Deterministic trailing-12-month violation-count series with a ± confidence band, built from
 *  a pure function of the employee's seed index and history baseline — never Math.random. */
export function violationHistory(seedIndex: number, baseline: number): MonthPoint[] {
  const phase = seedIndex * 0.7;
  return MONTH_LABELS_12.map((month, m) => {
    const raw = baseline + 2.4 * Math.sin((m + phase) * 0.55) + 0.5 * Math.cos((m + phase) * 1.1);
    const count = Math.max(0, Math.round(raw));
    const bandHalf = 1 + Math.round(Math.abs(Math.cos((m + phase) * 0.4)));
    return { month, count, low: Math.max(0, count - bandHalf), high: count + bandHalf };
  });
}

export const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
// `timeZone: "UTC"` pins the formatted output to the fixed UTC instant encoded in the ISO string,
// regardless of the server's or viewer's local timezone — otherwise a date near midnight could
// format to a different calendar day on server vs. client and mismatch at hydration.
export const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
export const fmtDateShort = (iso: string) =>
  new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );

export function reportEmployee(r: Report): Employee {
  const e = EMPLOYEE_BY_ID.get(r.employeeId);
  if (!e) throw new Error(`Unknown employee ${r.employeeId}`);
  return e;
}

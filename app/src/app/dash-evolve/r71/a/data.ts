// Tern — Trust & Safety operations console.
// All dummy data below is literal and deterministic: no Math.random, no Date.now(), no bare
// `new Date()`. `NOW` is a fixed literal instant used as the single reference point for every
// relative-time and SLA-breach calculation in the app.

export type Category =
  | "chargeback"
  | "kyc"
  | "account_hold"
  | "fraud_signal"
  | "support_escalation";

export type Severity = "critical" | "high" | "medium" | "low";

export type Status = "open" | "in_review" | "escalated" | "resolved" | "snoozed";

export type Channel = "bank_dispute" | "manual_review" | "auto_flag" | "customer_report";

export interface TimelineEvent {
  at: string; // ISO instant
  actor: string;
  action: string;
}

export interface CaseItem {
  id: string;
  createdAt: string; // ISO instant, UTC
  category: Category;
  severity: Severity;
  status: Status;
  channel: Channel;
  assignee: string | null; // analyst id
  customerId: string;
  customerName: string;
  amountUsd?: number;
  title: string;
  summary: string;
  riskScore: number; // 0-100
}

export interface Analyst {
  id: string;
  name: string;
  avatarSeed: string;
}

export const NOW = new Date("2026-12-02T14:32:00Z");

export const ANALYSTS: Analyst[] = [
  { id: "mina-cho", name: "Mina Cho", avatarSeed: "tern-analyst-mina-cho" },
  { id: "theo-alvarez", name: "Theo Alvarez", avatarSeed: "tern-analyst-theo-alvarez" },
  { id: "priya-nair", name: "Priya Nair", avatarSeed: "tern-analyst-priya-nair" },
  { id: "jonah-brooks", name: "Jonah Brooks", avatarSeed: "tern-analyst-jonah-brooks" },
];

export function analystById(id: string | null): Analyst | null {
  if (!id) return null;
  return ANALYSTS.find((a) => a.id === id) ?? null;
}

// Target SLA response window per severity tier, in hours. Not specified by the brief — invented
// so breach math has a basis; see candidates/a.md.
export const SLA_HOURS: Record<Severity, number> = {
  critical: 4,
  high: 12,
  medium: 24,
  low: 72,
};

// Active-caseload target the team is staffed for (3 analysts actively carrying cases today,
// ~4 concurrent cases each is considered "at capacity"). Invented — see candidates/a.md.
export const TEAM_CAPACITY = 12;

export const CHANNEL_BY_CATEGORY: Record<Category, Channel> = {
  chargeback: "bank_dispute",
  kyc: "manual_review",
  account_hold: "auto_flag",
  fraud_signal: "auto_flag",
  support_escalation: "customer_report",
};

interface RawCase {
  id: string;
  createdAt: string;
  category: Category;
  severity: Severity;
  status: Status;
  assignee: string | null;
  customerId: string;
  customerName: string;
  amountUsd?: number;
  title: string;
  summary: string;
  riskScore: number;
}

const RAW_CASES: RawCase[] = [
  {
    id: "ESC-2201",
    createdAt: "2026-11-26T09:12:00Z",
    category: "kyc",
    severity: "low",
    status: "resolved",
    assignee: "priya-nair",
    customerId: "cust_3031",
    customerName: "Grace Liu",
    title: "Document mismatch on address verification",
    summary:
      "Submitted utility bill listed a unit number that did not match the account's registered address. Resolved after customer supplied a corrected document.",
    riskScore: 18,
  },
  {
    id: "ESC-2202",
    createdAt: "2026-11-27T08:03:00Z",
    category: "chargeback",
    severity: "medium",
    status: "resolved",
    assignee: "theo-alvarez",
    customerId: "cust_4108",
    customerName: "Omar Haddad",
    amountUsd: 86.4,
    title: "Disputed subscription charge",
    summary:
      "Cardholder disputed a recurring subscription charge, citing a cancelled plan. Billing history confirmed cancellation lag; charge was reversed.",
    riskScore: 32,
  },
  {
    id: "ESC-2203",
    createdAt: "2026-11-27T19:47:00Z",
    category: "fraud_signal",
    severity: "high",
    status: "in_review",
    assignee: "mina-cho",
    customerId: "cust_2290",
    customerName: "Noah Becker",
    amountUsd: 1240.0,
    title: "Card-testing pattern on new account",
    summary:
      "Nine small authorizations across five cards within six minutes on an account opened yesterday — a signature card-testing pattern. Cards have been frozen pending review.",
    riskScore: 71,
  },
  {
    id: "ESC-2204",
    createdAt: "2026-11-28T11:25:00Z",
    category: "account_hold",
    severity: "medium",
    status: "escalated",
    assignee: "jonah-brooks",
    customerId: "cust_1187",
    customerName: "Sofia Marin",
    title: "Hold triggered by device fingerprint mismatch",
    summary:
      "Login originated from a device fingerprint never seen on this account, from a new region, immediately before a large withdrawal attempt. Escalated for senior sign-off.",
    riskScore: 54,
  },
  {
    id: "ESC-2205",
    createdAt: "2026-11-28T22:58:00Z",
    category: "support_escalation",
    severity: "low",
    status: "snoozed",
    assignee: null,
    customerId: "cust_3321",
    customerName: "Lena Fischer",
    title: "Repeated login lockout complaint",
    summary:
      "Customer reports being locked out after password resets, three tickets this month. Snoozed pending a reply confirming which device she is using to sign in.",
    riskScore: 12,
  },
  {
    id: "ESC-2206",
    createdAt: "2026-11-29T07:40:00Z",
    category: "chargeback",
    severity: "high",
    status: "in_review",
    assignee: "theo-alvarez",
    customerId: "cust_1902",
    customerName: "Aiden Brooks",
    amountUsd: 482.75,
    title: "Chargeback filed — item not received",
    summary:
      "Issuing bank filed a dispute citing non-receipt. Carrier tracking shows delivered and signed for; evidence packet is being assembled for representment.",
    riskScore: 63,
  },
  {
    id: "ESC-2207",
    createdAt: "2026-11-29T13:16:00Z",
    category: "kyc",
    severity: "medium",
    status: "open",
    assignee: "priya-nair",
    customerId: "cust_3031",
    customerName: "Grace Liu",
    title: "Re-verification requested after plan upgrade",
    summary:
      "Upgrading to a business plan triggered a re-KYC requirement. This is the customer's second verification case in the last week.",
    riskScore: 29,
  },
  {
    id: "ESC-2208",
    createdAt: "2026-11-29T21:02:00Z",
    category: "fraud_signal",
    severity: "critical",
    status: "escalated",
    assignee: "mina-cho",
    customerId: "cust_4108",
    customerName: "Omar Haddad",
    amountUsd: 3400.0,
    title: "Velocity spike across linked accounts",
    summary:
      "Three accounts sharing a payout destination moved a combined $3,400 within eleven minutes, well outside this customer's typical pattern. Escalated to senior review.",
    riskScore: 88,
  },
  {
    id: "ESC-2209",
    createdAt: "2026-11-30T06:21:00Z",
    category: "account_hold",
    severity: "low",
    status: "resolved",
    assignee: "jonah-brooks",
    customerId: "cust_2290",
    customerName: "Noah Becker",
    title: "Hold released after manual confirmation",
    summary:
      "Automatic hold from a new-device login was cleared after the customer confirmed identity by video call.",
    riskScore: 15,
  },
  {
    id: "ESC-2210",
    createdAt: "2026-11-30T15:49:00Z",
    category: "support_escalation",
    severity: "medium",
    status: "open",
    assignee: null,
    customerId: "cust_5512",
    customerName: "Ivy Chen",
    title: "Customer requests refund escalation",
    summary:
      "Customer escalated a standard refund past the support tier's authority limit, requesting a supervisor decision before the next billing cycle.",
    riskScore: 24,
  },
  {
    id: "ESC-2211",
    createdAt: "2026-11-30T23:30:00Z",
    category: "chargeback",
    severity: "medium",
    status: "in_review",
    assignee: "theo-alvarez",
    customerId: "cust_1187",
    customerName: "Sofia Marin",
    amountUsd: 212.9,
    title: "Duplicate charge dispute",
    summary:
      "Customer disputes being charged twice for a single order. Payment logs show one authorization and one capture; likely a statement-display duplicate.",
    riskScore: 37,
  },
  {
    id: "ESC-2212",
    createdAt: "2026-12-01T05:14:00Z",
    category: "kyc",
    severity: "high",
    status: "open",
    assignee: "priya-nair",
    customerId: "cust_6410",
    customerName: "Marcus Webb",
    title: "Sanctions list name-match flagged for review",
    summary:
      "Automated screening returned a partial name match against a watchlist. No date-of-birth or address overlap so far; awaiting secondary document review.",
    riskScore: 69,
  },
  {
    id: "ESC-2213",
    createdAt: "2026-12-01T10:02:00Z",
    category: "fraud_signal",
    severity: "medium",
    status: "in_review",
    assignee: "mina-cho",
    customerId: "cust_3321",
    customerName: "Lena Fischer",
    amountUsd: 540.0,
    title: "Mismatched billing geolocation",
    summary:
      "Billing address is registered in Ohio; the authorizing IP resolves to a data-center range in a different country. Could be a VPN; flagged for confirmation.",
    riskScore: 46,
  },
  {
    id: "ESC-2214",
    createdAt: "2026-12-01T16:38:00Z",
    category: "account_hold",
    severity: "high",
    status: "open",
    assignee: "jonah-brooks",
    customerId: "cust_1902",
    customerName: "Aiden Brooks",
    title: "Hold placed pending proof of funds",
    summary:
      "Large inbound transfer exceeded the account's historical deposit pattern by 9x. Hold placed automatically pending source-of-funds documentation.",
    riskScore: 61,
  },
  {
    id: "ESC-2215",
    createdAt: "2026-12-01T21:55:00Z",
    category: "chargeback",
    severity: "critical",
    status: "escalated",
    assignee: "theo-alvarez",
    customerId: "cust_6410",
    customerName: "Marcus Webb",
    amountUsd: 5120.0,
    title: "High-value dispute — possible friendly fraud",
    summary:
      "Customer disputes a $5,120 order as unauthorized, but the shipping address matches two prior undisputed orders on file. Escalated for a friendly-fraud review.",
    riskScore: 82,
  },
  {
    id: "ESC-2216",
    createdAt: "2026-12-02T06:47:00Z",
    category: "support_escalation",
    severity: "high",
    status: "open",
    assignee: null,
    customerId: "cust_5512",
    customerName: "Ivy Chen",
    title: "VIP customer threatens churn over frozen funds",
    summary:
      "A top-tier account holder with $48K AUM says she will close her account if the hold from ESC-2210's related review is not lifted within the day.",
    riskScore: 58,
  },
  {
    id: "ESC-2217",
    createdAt: "2026-12-02T09:20:00Z",
    category: "fraud_signal",
    severity: "high",
    status: "open",
    assignee: "mina-cho",
    customerId: "cust_3031",
    customerName: "Grace Liu",
    amountUsd: 970.5,
    title: "Device fingerprint reused across 4 accounts",
    summary:
      "The device fingerprint active on this session has now been seen on four separate accounts opened this month — the third flag tied to this customer in seven days.",
    riskScore: 74,
  },
  {
    id: "ESC-2218",
    createdAt: "2026-12-02T11:05:00Z",
    category: "kyc",
    severity: "low",
    status: "snoozed",
    assignee: "priya-nair",
    customerId: "cust_2290",
    customerName: "Noah Becker",
    title: "Awaiting updated proof of address",
    summary:
      "Prior address document expired. Snoozed until the customer uploads a document dated within the last 90 days.",
    riskScore: 21,
  },
  {
    id: "ESC-2219",
    createdAt: "2026-12-02T13:12:00Z",
    category: "account_hold",
    severity: "critical",
    status: "open",
    assignee: "jonah-brooks",
    customerId: "cust_4108",
    customerName: "Omar Haddad",
    title: "Account frozen — linked to flagged merchant",
    summary:
      "Automated freeze after a payout destination was matched to a merchant flagged in yesterday's network-wide takedown — the third flag on this customer this week.",
    riskScore: 91,
  },
  {
    id: "ESC-2220",
    createdAt: "2026-12-02T14:08:00Z",
    category: "chargeback",
    severity: "medium",
    status: "open",
    assignee: null,
    customerId: "cust_1187",
    customerName: "Sofia Marin",
    amountUsd: 158.2,
    title: "New dispute opened on renewal charge",
    summary:
      "Customer disputes an annual renewal charge as unrecognized. Renewal notice was sent fourteen days prior per the account's notification log.",
    riskScore: 34,
  },
];

export const CASES: CaseItem[] = RAW_CASES.map((c) => ({
  ...c,
  channel: CHANNEL_BY_CATEGORY[c.category],
}));

function addMinutes(iso: string, minutes: number): string {
  return new Date(new Date(iso).getTime() + minutes * 60_000).toISOString();
}

const OPENING_LABEL: Record<Channel, string> = {
  auto_flag: "Auto-flagged by risk model",
  bank_dispute: "Dispute received from issuing bank",
  manual_review: "Opened for manual review",
  customer_report: "Reported by customer",
};

// Timeline is derived from the case's own fields rather than authored independently, so it can
// never disagree with the status/assignee shown elsewhere for the same case.
export function buildTimeline(c: CaseItem): TimelineEvent[] {
  const events: TimelineEvent[] = [
    { at: c.createdAt, actor: c.channel === "customer_report" ? "Customer" : "System", action: OPENING_LABEL[c.channel] },
  ];
  const analyst = analystById(c.assignee);
  if (analyst) {
    events.push({ at: addMinutes(c.createdAt, 6), actor: "System", action: `Assigned to ${analyst.name}` });
  }
  if (c.status === "in_review") {
    events.push({ at: addMinutes(c.createdAt, 40), actor: analyst?.name ?? "System", action: "Opened case for review" });
  } else if (c.status === "escalated") {
    events.push({ at: addMinutes(c.createdAt, 40), actor: analyst?.name ?? "System", action: "Opened case for review" });
    events.push({ at: addMinutes(c.createdAt, 95), actor: analyst?.name ?? "System", action: "Escalated to senior review" });
  } else if (c.status === "resolved") {
    events.push({ at: addMinutes(c.createdAt, 40), actor: analyst?.name ?? "System", action: "Opened case for review" });
    events.push({ at: addMinutes(c.createdAt, 130), actor: analyst?.name ?? "System", action: "Marked resolved" });
  } else if (c.status === "snoozed") {
    events.push({ at: addMinutes(c.createdAt, 55), actor: analyst?.name ?? "System", action: "Snoozed pending customer response" });
  }
  return events;
}

export function lastActivityAt(c: CaseItem): string {
  const t = buildTimeline(c);
  return t[t.length - 1].at;
}

export function slaDueAt(c: CaseItem): string {
  return addMinutes(c.createdAt, SLA_HOURS[c.severity] * 60);
}

export const ACTIVE_STATUSES: Status[] = ["open", "in_review", "escalated"];

export function isActive(c: CaseItem): boolean {
  return ACTIVE_STATUSES.includes(c.status);
}

export function isBreached(c: CaseItem): boolean {
  if (!isActive(c)) return false;
  return NOW.getTime() > new Date(slaDueAt(c)).getTime();
}

export const SEVERITY_ORDER: Record<Severity, number> = { critical: 4, high: 3, medium: 2, low: 1 };

export const CATEGORY_LABEL: Record<Category, string> = {
  chargeback: "Chargeback",
  kyc: "KYC review",
  account_hold: "Account hold",
  fraud_signal: "Fraud signal",
  support_escalation: "Support escalation",
};

export const STATUS_LABEL: Record<Status, string> = {
  open: "Open",
  in_review: "In review",
  escalated: "Escalated",
  resolved: "Resolved",
  snoozed: "Snoozed",
};

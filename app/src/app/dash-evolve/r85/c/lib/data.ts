// Signalhouse — escalation triage inbox for enterprise support teams.
// All data below is literal / hand-authored so it stays deterministic across
// server and client renders (no Math.random, no Date.now, no bare `new Date()`).

export type EscalationStatus = "acknowledged" | "investigating" | "awaiting-customer" | "resolved";
export type EscalationTier = 1 | 2 | 3;
export type MessageRole = "customer" | "agent" | "system";
export type MessageVisibility = "customer" | "internal";

export interface Message {
  id: string;
  role: MessageRole;
  visibility: MessageVisibility;
  authorName: string;
  body: string;
  timeLabel: string;
  unread: boolean;
}

export interface Thread {
  id: string;
  accountName: string;
  contactName: string;
  contactTitle: string;
  contactPhotoId: string;
  subject: string;
  status: EscalationStatus;
  tier: EscalationTier;
  slaWindowMinutes: number;
  /** Minutes remaining before SLA breach. Negative = already breached. Ignored once resolved. */
  slaMinutesRemaining: number;
  resolvedInLabel?: string;
  lastActivityLabel: string;
  messages: Message[];
}

export const AGENT = {
  name: "Priya Natarajan",
  title: "Senior Escalations Manager",
  email: "priya.natarajan@signalhouse.app",
  photoId: "1500648767791-00dcc994a43e",
};

export const WORKSPACES = ["Customer Success — NA", "Customer Success — EMEA", "Customer Success — APAC"];

export const THREADS: Thread[] = [
  {
    id: "th-01",
    accountName: "Lumen Analytics",
    contactName: "Elena Cho",
    contactTitle: "VP Data Platform",
    contactPhotoId: "1494790108377-be9c29b29330",
    subject: "Data pipeline outage is blocking our Q4 close",
    status: "investigating",
    tier: 2,
    slaWindowMinutes: 120,
    slaMinutesRemaining: 42,
    lastActivityLabel: "14m ago",
    messages: [
      {
        id: "th-01-m1",
        role: "customer",
        visibility: "customer",
        authorName: "Elena Cho",
        body: "Our nightly ETL into the warehouse has failed three runs in a row. Finance needs the Q4 close numbers by Friday and this is now blocking that.",
        timeLabel: "09:02",
        unread: false,
      },
      {
        id: "th-01-m2",
        role: "agent",
        visibility: "internal",
        authorName: "Priya Natarajan",
        body: "Checked ingestion logs — looks like the upstream schema change from last week's release broke their custom column mapping. Looping in platform eng.",
        timeLabel: "09:18",
        unread: false,
      },
      {
        id: "th-01-m3",
        role: "agent",
        visibility: "customer",
        authorName: "Priya Natarajan",
        body: "Thanks for flagging, Elena — we've traced this to a schema change on our side and platform engineering is actively patching your mapping now. I'll have a concrete ETA within the hour.",
        timeLabel: "09:24",
        unread: false,
      },
      {
        id: "th-01-m4",
        role: "customer",
        visibility: "customer",
        authorName: "Elena Cho",
        body: "Appreciated. Please keep us posted — our controller is asking every 30 minutes at this point.",
        timeLabel: "09:41",
        unread: true,
      },
    ],
  },
  {
    id: "th-02",
    accountName: "Haldor Systems",
    contactName: "Marcus Webb",
    contactTitle: "Director of Procurement",
    contactPhotoId: "1507003211169-0a1dd7228f2d",
    subject: "Billing discrepancy on renewal invoice #4417",
    status: "awaiting-customer",
    tier: 1,
    slaWindowMinutes: 240,
    slaMinutesRemaining: 180,
    lastActivityLabel: "1h ago",
    messages: [
      {
        id: "th-02-m1",
        role: "customer",
        visibility: "customer",
        authorName: "Marcus Webb",
        body: "Invoice #4417 lists 340 seats but our actual headcount under the contract is 275. Can you reissue before our AP cycle closes on the 30th?",
        timeLabel: "Yesterday, 16:12",
        unread: false,
      },
      {
        id: "th-02-m2",
        role: "agent",
        visibility: "customer",
        authorName: "Priya Natarajan",
        body: "Thanks Marcus, I've pulled the seat count from your last two usage exports and they both show 275 as well — this looks like a billing-side error. I've sent the corrected invoice to AP@haldor.com for your sign-off.",
        timeLabel: "09:30",
        unread: false,
      },
    ],
  },
  {
    id: "th-03",
    accountName: "Brightline Freight",
    contactName: "Sana Iqbal",
    contactTitle: "Head of Logistics Tech",
    contactPhotoId: "1519085360753-af0119f7cbe7",
    subject: "API integration has been down since 03:10 UTC",
    status: "acknowledged",
    tier: 3,
    slaWindowMinutes: 60,
    slaMinutesRemaining: -18,
    lastActivityLabel: "6m ago",
    messages: [
      {
        id: "th-03-m1",
        role: "customer",
        visibility: "customer",
        authorName: "Sana Iqbal",
        body: "Every shipment webhook has been failing for almost five hours. Our dispatch board is blind to status changes and drivers are calling in manually. This needs executive attention now.",
        timeLabel: "08:11",
        unread: true,
      },
      {
        id: "th-03-m2",
        role: "system",
        visibility: "internal",
        authorName: "Signalhouse",
        body: "Auto-escalated to Tier 3 — no on-call acknowledgement.",
        timeLabel: "08:10",
        unread: false,
      },
      {
        id: "th-03-m3",
        role: "customer",
        visibility: "customer",
        authorName: "Sana Iqbal",
        body: "Still no update. Our ops lead wants a call in the next 15 minutes.",
        timeLabel: "08:46",
        unread: true,
      },
    ],
  },
  {
    id: "th-04",
    accountName: "Castlewood Retail",
    contactName: "Devon Park",
    contactTitle: "IT Operations Lead",
    contactPhotoId: "1472099645785-5658abf4ff4e",
    subject: "SSO login failures across the EU region",
    status: "investigating",
    tier: 2,
    slaWindowMinutes: 120,
    slaMinutesRemaining: 12,
    lastActivityLabel: "3m ago",
    messages: [
      {
        id: "th-04-m1",
        role: "customer",
        visibility: "customer",
        authorName: "Devon Park",
        body: "Store managers across our EU locations can't sign in through SSO since the 07:00 CET rollover. US region seems fine.",
        timeLabel: "07:22",
        unread: false,
      },
      {
        id: "th-04-m2",
        role: "agent",
        visibility: "internal",
        authorName: "Priya Natarajan",
        body: "EU identity provider's certificate rotated last night and our SAML config still points at the old cert thumbprint. Need infra to redeploy the EU config.",
        timeLabel: "07:40",
        unread: false,
      },
      {
        id: "th-04-m3",
        role: "customer",
        visibility: "customer",
        authorName: "Devon Park",
        body: "We're 40 minutes into store opening with no fix. Please escalate.",
        timeLabel: "08:05",
        unread: true,
      },
    ],
  },
  {
    id: "th-05",
    accountName: "Ferro Dynamics",
    contactName: "Talia Novak",
    contactTitle: "General Counsel",
    contactPhotoId: "1534528741775-53994a69daeb",
    subject: "Contract renewal terms dispute",
    status: "resolved",
    tier: 1,
    slaWindowMinutes: 240,
    slaMinutesRemaining: 0,
    resolvedInLabel: "Resolved in 3h 10m",
    lastActivityLabel: "Yesterday",
    messages: [
      {
        id: "th-05-m1",
        role: "customer",
        visibility: "customer",
        authorName: "Talia Novak",
        body: "The renewal draft still references the old 24-month minimum term. We agreed verbally to 12 months at the QBR.",
        timeLabel: "Mon, 11:02",
        unread: false,
      },
      {
        id: "th-05-m2",
        role: "agent",
        visibility: "customer",
        authorName: "Priya Natarajan",
        body: "You're right, that was a template error on our side. Updated draft with the 12-month term is attached and legal has signed off.",
        timeLabel: "Mon, 14:12",
        unread: false,
      },
      {
        id: "th-05-m3",
        role: "customer",
        visibility: "customer",
        authorName: "Talia Novak",
        body: "Confirmed, this looks correct. Countersigned on our end.",
        timeLabel: "Mon, 14:34",
        unread: false,
      },
    ],
  },
  {
    id: "th-06",
    accountName: "Vexel Robotics",
    contactName: "Oren Mwangi",
    contactTitle: "Staff Platform Engineer",
    contactPhotoId: "1544005313-94ddf0286df2",
    subject: "Webhook delivery failures, roughly 40% drop rate",
    status: "acknowledged",
    tier: 1,
    slaWindowMinutes: 240,
    slaMinutesRemaining: 205,
    lastActivityLabel: "28m ago",
    messages: [
      {
        id: "th-06-m1",
        role: "customer",
        visibility: "customer",
        authorName: "Oren Mwangi",
        body: "Our webhook consumer is seeing roughly 40% of deliveries never arrive. Retries don't seem to be kicking in either. Can you check delivery logs for our endpoint?",
        timeLabel: "09:13",
        unread: true,
      },
    ],
  },
  {
    id: "th-07",
    accountName: "Nordframe Capital",
    contactName: "Grace Lin",
    contactTitle: "Compliance Operations Manager",
    contactPhotoId: "1547425260-76bcadfb4f2c",
    subject: "Data export is missing December records",
    status: "awaiting-customer",
    tier: 2,
    slaWindowMinutes: 120,
    slaMinutesRemaining: 95,
    lastActivityLabel: "2h ago",
    messages: [
      {
        id: "th-07-m1",
        role: "customer",
        visibility: "customer",
        authorName: "Grace Lin",
        body: "The quarterly compliance export we ran this morning is missing all of December's transactions. Auditors are on site this week.",
        timeLabel: "07:50",
        unread: false,
      },
      {
        id: "th-07-m2",
        role: "agent",
        visibility: "customer",
        authorName: "Priya Natarajan",
        body: "Can you confirm which timezone the export filter was set to? December data exists in the underlying table, so this looks like a boundary issue on the date filter.",
        timeLabel: "08:04",
        unread: false,
      },
    ],
  },
  {
    id: "th-08",
    accountName: "Solace Health",
    contactName: "Idris Whitman",
    contactTitle: "Chief Information Security Officer",
    contactPhotoId: "1580489944761-15a19d654956",
    subject: "HIPAA compliance audit request escalated by legal",
    status: "investigating",
    tier: 3,
    slaWindowMinutes: 60,
    slaMinutesRemaining: 9,
    lastActivityLabel: "1m ago",
    messages: [
      {
        id: "th-08-m1",
        role: "customer",
        visibility: "customer",
        authorName: "Idris Whitman",
        body: "Our legal team needs a full data processing addendum and SOC 2 report in hand before tomorrow's board review, or they want to pause the rollout.",
        timeLabel: "08:51",
        unread: true,
      },
      {
        id: "th-08-m2",
        role: "agent",
        visibility: "internal",
        authorName: "Priya Natarajan",
        body: "Pulling the latest SOC 2 Type II and DPA template from security. Need sign-off from compliance before sending to a CISO-level contact.",
        timeLabel: "08:58",
        unread: false,
      },
    ],
  },
  {
    id: "th-09",
    accountName: "Marlow Biotech",
    contactName: "Yuki Tanaka",
    contactTitle: "VP Research Operations",
    contactPhotoId: "1607746882042-944635dfe10e",
    subject: "Onboarding stalled, exec sponsor is threatening churn",
    status: "acknowledged",
    tier: 2,
    slaWindowMinutes: 120,
    slaMinutesRemaining: -25,
    lastActivityLabel: "31m ago",
    messages: [
      {
        id: "th-09-m1",
        role: "customer",
        visibility: "customer",
        authorName: "Yuki Tanaka",
        body: "We're six weeks into onboarding with no working lab-data integration. Our sponsor is now asking whether we should unwind the contract entirely.",
        timeLabel: "08:20",
        unread: true,
      },
      {
        id: "th-09-m2",
        role: "system",
        visibility: "internal",
        authorName: "Signalhouse",
        body: "SLA breached — auto-flagged for manager review.",
        timeLabel: "08:20",
        unread: false,
      },
    ],
  },
];

export const STATUS_SEQUENCE: EscalationStatus[] = ["acknowledged", "investigating", "awaiting-customer", "resolved"];

export const STATUS_LABEL: Record<EscalationStatus, string> = {
  acknowledged: "Acknowledged",
  investigating: "Investigating",
  "awaiting-customer": "Awaiting customer",
  resolved: "Resolved",
};

export function unreadCount(thread: Thread): number {
  return thread.messages.filter((m) => m.unread).length;
}

export function formatSlaLabel(minutesRemaining: number): string {
  if (minutesRemaining <= 0) {
    const overdue = Math.abs(minutesRemaining);
    if (overdue < 60) return `Overdue ${overdue}m`;
    return `Overdue ${Math.floor(overdue / 60)}h ${overdue % 60}m`;
  }
  if (minutesRemaining < 60) return `${minutesRemaining}m left`;
  const hours = Math.floor(minutesRemaining / 60);
  const mins = minutesRemaining % 60;
  return mins === 0 ? `${hours}h left` : `${hours}h ${mins}m left`;
}

export function slaPercentUsed(thread: Thread): number {
  const used = thread.slaWindowMinutes - thread.slaMinutesRemaining;
  const pct = (used / thread.slaWindowMinutes) * 100;
  return Math.max(0, Math.min(100, Math.round(pct * 100) / 100));
}

export type SlaState = "breached" | "at-risk" | "on-track";

export function slaState(thread: Thread): SlaState {
  if (thread.slaMinutesRemaining <= 0) return "breached";
  if (thread.slaMinutesRemaining / thread.slaWindowMinutes <= 0.25) return "at-risk";
  return "on-track";
}

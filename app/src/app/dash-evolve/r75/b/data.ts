/**
 * Harbor — a shared-inbox support desk for SaaS teams.
 *
 * Every number below is a fixed literal combined with plain arithmetic. No `Math.random`,
 * `Date.now`, or `new Date()` anywhere in this folder — dates and times are hand-authored display
 * labels (matching the rest of this catalogue's convention) paired with a plain integer sort key,
 * so ordering is deterministic without ever constructing a Date. Aggregates below are always
 * reduced from the same `TICKETS` array the rail and detail pane render, so a header stat can
 * never drift from what is on screen.
 */

export type Priority = "Urgent" | "High" | "Normal" | "Low";
export type Status = "Open" | "Pending" | "Resolved";
export type Channel = "Email" | "Chat" | "Phone";

export interface Message {
  author: string;
  role: "customer" | "agent";
  body: string;
  atLabel: string;
}

export interface Ticket {
  id: string;
  subject: string;
  company: string;
  contact: string;
  contactEmail: string;
  channel: Channel;
  priority: Priority;
  status: Status;
  assignee: string;
  assigneeInitials: string;
  updatedLabel: string;
  updatedSort: number;
  slaLabel: string;
  slaBreached: boolean;
  firstResponseMinutes: number;
  responseHistoryHours: number[];
  csat: number | null;
  messages: Message[];
}

export const TICKETS: Ticket[] = [
  {
    id: "TCK-1042",
    subject: "Billing charged twice for November",
    company: "Northwind Analytics",
    contact: "Dana Osei",
    contactEmail: "dana.osei@northwindanalytics.com",
    channel: "Email",
    priority: "Urgent",
    status: "Open",
    assignee: "Mina Reyes",
    assigneeInitials: "MR",
    updatedLabel: "Dec 11 · 9:14 AM",
    updatedSort: 100,
    slaLabel: "Breached 4h ago",
    slaBreached: true,
    firstResponseMinutes: 6,
    responseHistoryHours: [18, 22, 15, 26, 31, 9],
    csat: null,
    messages: [
      {
        author: "Dana Osei",
        role: "customer",
        body: "We were billed $1,240 twice on the 8th — once under the old card and once under the new one. Can you confirm which one you're keeping and refund the other?",
        atLabel: "Dec 10, 6:52 PM",
      },
      {
        author: "Mina Reyes",
        role: "agent",
        body: "Thanks for flagging this, Dana — I can see both charges on our end. Pulling the ledger now to confirm which one settled first before I issue the refund.",
        atLabel: "Dec 10, 7:40 PM",
      },
      {
        author: "Dana Osei",
        role: "customer",
        body: "Appreciate the quick reply. Our finance team needs this closed before month-end close tomorrow if at all possible.",
        atLabel: "Dec 11, 8:05 AM",
      },
      {
        author: "Mina Reyes",
        role: "agent",
        body: "Confirmed — the old card settled first, so I'm refunding the duplicate charge on the new card now. You should see it within 3–5 business days.",
        atLabel: "Dec 11, 9:14 AM",
      },
    ],
  },
  {
    id: "TCK-1041",
    subject: "Can't export CSV from reports",
    company: "Brightline Media",
    contact: "Sam Okafor",
    contactEmail: "sam.okafor@brightlinemedia.io",
    channel: "Chat",
    priority: "High",
    status: "Open",
    assignee: "Theo Kade",
    assigneeInitials: "TK",
    updatedLabel: "Dec 11 · 8:40 AM",
    updatedSort: 98,
    slaLabel: "Due in 5h",
    slaBreached: false,
    firstResponseMinutes: 11,
    responseHistoryHours: [12, 14, 10, 9, 13, 11],
    csat: null,
    messages: [
      {
        author: "Sam Okafor",
        role: "customer",
        body: "The export button on the weekly report spins forever and never downloads anything. Tried two browsers.",
        atLabel: "Dec 11, 8:29 AM",
      },
      {
        author: "Theo Kade",
        role: "agent",
        body: "Thanks Sam — that matches a report-size ceiling we're tracking. Can you tell me roughly how many rows the weekly report has?",
        atLabel: "Dec 11, 8:40 AM",
      },
    ],
  },
  {
    id: "TCK-1039",
    subject: "Feature request: bulk tagging",
    company: "Corvus Systems",
    contact: "Lee Harmon",
    contactEmail: "lee.harmon@corvussystems.com",
    channel: "Email",
    priority: "Low",
    status: "Pending",
    assignee: "Priya Shah",
    assigneeInitials: "PS",
    updatedLabel: "Dec 10 · 5:02 PM",
    updatedSort: 90,
    slaLabel: "Due in 2d",
    slaBreached: false,
    firstResponseMinutes: 240,
    responseHistoryHours: [60, 55, 58, 52, 49, 47],
    csat: null,
    messages: [
      {
        author: "Lee Harmon",
        role: "customer",
        body: "Any plans to let us tag 50+ records at once? Doing it one at a time is rough on our end.",
        atLabel: "Dec 10, 1:02 PM",
      },
      {
        author: "Priya Shah",
        role: "agent",
        body: "Logged it with product as a vote — bulk tagging is on the near-term roadmap, no committed date yet. I'll update this ticket when it ships.",
        atLabel: "Dec 10, 5:02 PM",
      },
    ],
  },
  {
    id: "TCK-1037",
    subject: "SSO login loop after update",
    company: "Hale & Co",
    contact: "Rina Patel",
    contactEmail: "rina.patel@haleandco.com",
    channel: "Phone",
    priority: "Urgent",
    status: "Open",
    assignee: "Mina Reyes",
    assigneeInitials: "MR",
    updatedLabel: "Dec 10 · 3:21 PM",
    updatedSort: 88,
    slaLabel: "Breached 1d ago",
    slaBreached: true,
    firstResponseMinutes: 4,
    responseHistoryHours: [8, 7, 6, 9, 5, 4],
    csat: null,
    messages: [
      {
        author: "Rina Patel",
        role: "customer",
        body: "Entire workspace is stuck in a login loop since this morning's SSO config change — nobody can get in.",
        atLabel: "Dec 10, 3:17 PM",
      },
      {
        author: "Mina Reyes",
        role: "agent",
        body: "Escalating to infra right now as a sev-1 — rolling back the SAML metadata change. Will update you within the hour.",
        atLabel: "Dec 10, 3:21 PM",
      },
    ],
  },
  {
    id: "TCK-1035",
    subject: "Invoice PDF missing tax line",
    company: "Ridgeway Labs",
    contact: "Owen Vance",
    contactEmail: "owen.vance@ridgewaylabs.com",
    channel: "Email",
    priority: "Normal",
    status: "Pending",
    assignee: "Theo Kade",
    assigneeInitials: "TK",
    updatedLabel: "Dec 10 · 11:47 AM",
    updatedSort: 80,
    slaLabel: "Breached 22h ago",
    slaBreached: true,
    firstResponseMinutes: 32,
    responseHistoryHours: [20, 24, 19, 22, 26, 28],
    csat: null,
    messages: [
      {
        author: "Owen Vance",
        role: "customer",
        body: "Our October invoice PDF is missing the VAT line our accountant needs for the filing. Can you reissue it?",
        atLabel: "Dec 10, 11:15 AM",
      },
      {
        author: "Theo Kade",
        role: "agent",
        body: "Regenerating it with the tax line now — billing says the template was missing the EU tax ID field for a batch of accounts. Fix is in progress.",
        atLabel: "Dec 10, 11:47 AM",
      },
    ],
  },
  {
    id: "TCK-1033",
    subject: "Slack integration dropping messages",
    company: "Fenwick Studio",
    contact: "Ines Carrow",
    contactEmail: "ines.carrow@fenwickstudio.co",
    channel: "Chat",
    priority: "High",
    status: "Open",
    assignee: "Priya Shah",
    assigneeInitials: "PS",
    updatedLabel: "Dec 9 · 6:10 PM",
    updatedSort: 70,
    slaLabel: "Due in 1d",
    slaBreached: false,
    firstResponseMinutes: 9,
    responseHistoryHours: [14, 11, 13, 10, 12, 9],
    csat: null,
    messages: [
      {
        author: "Ines Carrow",
        role: "customer",
        body: "About one in five alerts never makes it to our #incidents channel. No pattern we can find.",
        atLabel: "Dec 9, 5:58 PM",
      },
      {
        author: "Priya Shah",
        role: "agent",
        body: "Pulled your webhook logs — Slack's been rate-limiting the integration during your traffic spikes. Adding a retry queue, rolling out tomorrow.",
        atLabel: "Dec 9, 6:10 PM",
      },
    ],
  },
  {
    id: "TCK-1030",
    subject: "Downgrade plan, need refund calc",
    company: "Underline Health",
    contact: "Marcus Webb",
    contactEmail: "marcus.webb@underlinehealth.com",
    channel: "Email",
    priority: "Normal",
    status: "Resolved",
    assignee: "Mina Reyes",
    assigneeInitials: "MR",
    updatedLabel: "Dec 9 · 10:02 AM",
    updatedSort: 65,
    slaLabel: "Resolved within SLA",
    slaBreached: false,
    firstResponseMinutes: 45,
    responseHistoryHours: [40, 38, 36, 30, 25, 18],
    csat: 0.92,
    messages: [
      {
        author: "Marcus Webb",
        role: "customer",
        body: "Downgrading from Scale to Growth mid-cycle — what's the proration look like?",
        atLabel: "Dec 8, 2:40 PM",
      },
      {
        author: "Mina Reyes",
        role: "agent",
        body: "You'll get a $340 credit applied to December's invoice for the unused days on Scale. Plan change is already live on your account.",
        atLabel: "Dec 9, 10:02 AM",
      },
    ],
  },
  {
    id: "TCK-1028",
    subject: "API rate limit too low for batch job",
    company: "Paperwing",
    contact: "Zara Lind",
    contactEmail: "zara.lind@paperwing.app",
    channel: "Email",
    priority: "High",
    status: "Open",
    assignee: "Theo Kade",
    assigneeInitials: "TK",
    updatedLabel: "Dec 8 · 4:55 PM",
    updatedSort: 55,
    slaLabel: "Due in 3d",
    slaBreached: false,
    firstResponseMinutes: 14,
    responseHistoryHours: [16, 18, 15, 17, 19, 14],
    csat: null,
    messages: [
      {
        author: "Zara Lind",
        role: "customer",
        body: "Our nightly sync job hits the 600 req/min cap and backs up for hours. Can we get a higher limit for our tier?",
        atLabel: "Dec 8, 4:30 PM",
      },
      {
        author: "Theo Kade",
        role: "agent",
        body: "Raised your org to 2,000 req/min and flagged the batch endpoint for a bulk variant we're shipping next quarter.",
        atLabel: "Dec 8, 4:55 PM",
      },
    ],
  },
  {
    id: "TCK-1026",
    subject: "Dark mode charts unreadable",
    company: "Solace Finance",
    contact: "Caleb Shaw",
    contactEmail: "caleb.shaw@solacefinance.com",
    channel: "Chat",
    priority: "Low",
    status: "Resolved",
    assignee: "Priya Shah",
    assigneeInitials: "PS",
    updatedLabel: "Dec 7 · 1:30 PM",
    updatedSort: 40,
    slaLabel: "Resolved within SLA",
    slaBreached: false,
    firstResponseMinutes: 95,
    responseHistoryHours: [70, 68, 64, 60, 52, 46],
    csat: 0.85,
    messages: [
      {
        author: "Caleb Shaw",
        role: "customer",
        body: "Line charts in dark mode are nearly invisible — looks like the grid and the data share the same gray.",
        atLabel: "Dec 7, 11:55 AM",
      },
      {
        author: "Priya Shah",
        role: "agent",
        body: "Confirmed and shipped a contrast fix to the chart palette — should look right on your next refresh.",
        atLabel: "Dec 7, 1:30 PM",
      },
    ],
  },
  {
    id: "TCK-1024",
    subject: "Need SCIM provisioning docs",
    company: "Lumen Robotics",
    contact: "Noor Siddiqui",
    contactEmail: "noor.siddiqui@lumenrobotics.ai",
    channel: "Email",
    priority: "Normal",
    status: "Pending",
    assignee: "Mina Reyes",
    assigneeInitials: "MR",
    updatedLabel: "Dec 6 · 9:18 AM",
    updatedSort: 30,
    slaLabel: "Due in 1d",
    slaBreached: false,
    firstResponseMinutes: 55,
    responseHistoryHours: [50, 52, 48, 45, 47, 44],
    csat: null,
    messages: [
      {
        author: "Noor Siddiqui",
        role: "customer",
        body: "Rolling out Okta SCIM for our org — do you have setup docs beyond the basic SSO guide?",
        atLabel: "Dec 6, 8:23 AM",
      },
      {
        author: "Mina Reyes",
        role: "agent",
        body: "SCIM docs are being finalized by our solutions team — I'll send the draft guide and loop in an engineer for your rollout call.",
        atLabel: "Dec 6, 9:18 AM",
      },
    ],
  },
  {
    id: "TCK-1021",
    subject: "Mobile app crashes on export",
    company: "Ashgrove Retail",
    contact: "Devon Marsh",
    contactEmail: "devon.marsh@ashgroveretail.com",
    channel: "Phone",
    priority: "Urgent",
    status: "Pending",
    assignee: "Theo Kade",
    assigneeInitials: "TK",
    updatedLabel: "Dec 5 · 2:46 PM",
    updatedSort: 20,
    slaLabel: "Breached 2d ago",
    slaBreached: true,
    firstResponseMinutes: 7,
    responseHistoryHours: [9, 8, 10, 12, 15, 18],
    csat: null,
    messages: [
      {
        author: "Devon Marsh",
        role: "customer",
        body: "iOS app crashes every time our warehouse team tries to export a pick list over 200 items.",
        atLabel: "Dec 5, 2:39 PM",
      },
      {
        author: "Theo Kade",
        role: "agent",
        body: "Reproduced it on our side — it's a memory issue on large exports. Engineering has a fix queued for the next release; sharing a workaround now.",
        atLabel: "Dec 5, 2:46 PM",
      },
    ],
  },
  {
    id: "TCK-1019",
    subject: "Request: annual billing option",
    company: "Quiver Logistics",
    contact: "Priya Anand",
    contactEmail: "priya.anand@quiverlogistics.com",
    channel: "Email",
    priority: "Low",
    status: "Resolved",
    assignee: "Priya Shah",
    assigneeInitials: "PS",
    updatedLabel: "Dec 4 · 4:00 PM",
    updatedSort: 10,
    slaLabel: "Resolved within SLA",
    slaBreached: false,
    firstResponseMinutes: 180,
    responseHistoryHours: [120, 110, 100, 90, 75, 60],
    csat: 0.78,
    messages: [
      {
        author: "Priya Anand",
        role: "customer",
        body: "We only see monthly billing on our plan page — is annual an option, and is there a discount?",
        atLabel: "Dec 4, 1:00 PM",
      },
      {
        author: "Priya Shah",
        role: "agent",
        body: "Switched your account to annual billing with the standard 15% discount applied — new invoice is in your billing tab.",
        atLabel: "Dec 4, 4:00 PM",
      },
    ],
  },
  {
    id: "TCK-1016",
    subject: "Webhook retries failing silently",
    company: "Harvest Data",
    contact: "Ben Oduya",
    contactEmail: "ben.oduya@harvestdata.io",
    channel: "Chat",
    priority: "High",
    status: "Open",
    assignee: "Mina Reyes",
    assigneeInitials: "MR",
    updatedLabel: "Dec 3 · 8:12 AM",
    updatedSort: 5,
    slaLabel: "Breached 3d ago",
    slaBreached: true,
    firstResponseMinutes: 12,
    responseHistoryHours: [15, 13, 11, 14, 16, 13],
    csat: null,
    messages: [
      {
        author: "Ben Oduya",
        role: "customer",
        body: "Failed webhooks aren't retrying — the dashboard shows 'retry scheduled' but the delivery log never updates.",
        atLabel: "Dec 3, 7:50 AM",
      },
      {
        author: "Mina Reyes",
        role: "agent",
        body: "Found it — the retry worker was silently dropping jobs older than 1 hour. Patched and replaying your backlog now.",
        atLabel: "Dec 3, 8:12 AM",
      },
    ],
  },
  {
    id: "TCK-1013",
    subject: "Logo cropped in PDF exports",
    company: "Cobalt Press",
    contact: "Alina Frost",
    contactEmail: "alina.frost@cobaltpress.com",
    channel: "Email",
    priority: "Normal",
    status: "Resolved",
    assignee: "Theo Kade",
    assigneeInitials: "TK",
    updatedLabel: "Dec 2 · 12:05 PM",
    updatedSort: 1,
    slaLabel: "Resolved within SLA",
    slaBreached: false,
    firstResponseMinutes: 60,
    responseHistoryHours: [55, 50, 48, 40, 34, 28],
    csat: 0.88,
    messages: [
      {
        author: "Alina Frost",
        role: "customer",
        body: "Our logo gets cropped at the top on every branded PDF export — looks unprofessional going to clients.",
        atLabel: "Dec 2, 10:50 AM",
      },
      {
        author: "Theo Kade",
        role: "agent",
        body: "Fixed the export template's header height to respect wide logos — reprocessed your last three reports so you can resend them.",
        atLabel: "Dec 2, 12:05 PM",
      },
    ],
  },
];

export const STATUS_ORDER: Status[] = ["Open", "Pending", "Resolved"];
export const PRIORITY_RANK: Record<Priority, number> = { Urgent: 3, High: 2, Normal: 1, Low: 0 };

export const numberFmt = new Intl.NumberFormat("en-US");
export const percentFmt = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 });

export function formatMinutes(mins: number): string {
  if (mins < 60) return `${numberFmt.format(mins)}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function ticketById(id: string): Ticket | undefined {
  return TICKETS.find((t) => t.id === id);
}

// ---- All-queue aggregate (persistent header strip — never reacts to selection or pins) --------

export const QUEUE_STATS = (() => {
  const open = TICKETS.filter((t) => t.status === "Open").length;
  const pending = TICKETS.filter((t) => t.status === "Pending").length;
  const resolved = TICKETS.filter((t) => t.status === "Resolved").length;
  const avgFirstResponse = Math.round(
    TICKETS.reduce((s, t) => s + t.firstResponseMinutes, 0) / TICKETS.length,
  );
  const breaches = TICKETS.filter((t) => t.status !== "Resolved" && t.slaBreached).length;
  const csatRows = TICKETS.filter((t) => t.csat !== null) as (Ticket & { csat: number })[];
  const avgCsat = csatRows.reduce((s, t) => s + t.csat, 0) / csatRows.length;
  return { open, pending, resolved, avgFirstResponse, breaches, avgCsat, total: TICKETS.length };
})();

// ---- Pinned-only aggregate (the second, narrower, independently-triggered rollup) --------------

export interface PinnedSummary {
  count: number;
  avgFirstResponseMinutes: number;
  breachCount: number;
  topPriority: Priority;
}

export function pinnedSummary(pinnedIds: Set<string>): PinnedSummary | null {
  if (pinnedIds.size === 0) return null;
  const rows = TICKETS.filter((t) => pinnedIds.has(t.id));
  const avgFirstResponseMinutes = Math.round(
    rows.reduce((s, t) => s + t.firstResponseMinutes, 0) / rows.length,
  );
  const breachCount = rows.filter((t) => t.status !== "Resolved" && t.slaBreached).length;
  const topPriority = rows.reduce<Priority>(
    (top, t) => (PRIORITY_RANK[t.priority] > PRIORITY_RANK[top] ? t.priority : top),
    "Low",
  );
  return { count: rows.length, avgFirstResponseMinutes, breachCount, topPriority };
}

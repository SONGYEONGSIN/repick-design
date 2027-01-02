// Deterministic dummy data for two workspaces. No `Math.random`, no `Date.now`, no `new Date()` —
// every "when" string is pre-baked text, and every sortable date column carries a plain numeric
// `rank` (lower = more recent) alongside its display string instead of being parsed at runtime.

export type Period = "7d" | "30d" | "90d";
export const PERIODS: { value: Period; label: string }[] = [
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
  { value: "90d", label: "90D" },
];

export type Priority = "urgent" | "high" | "normal";
export type TicketStatus = "open" | "pending" | "waiting";

export interface TicketRow {
  id: string;
  subject: string;
  customer: string;
  priority: Priority;
  status: TicketStatus;
  updated: string; // display text, e.g. "2h ago"
  rank: number; // lower = more recent, used for sorting
}

export interface ActivityItem {
  id: string;
  module: string;
  text: string;
  actor: string;
  avatarId: string | null;
  when: string;
}

export interface IntegrationRow {
  name: string;
  status: "connected" | "error" | "syncing";
  detail: string;
}

export interface ProjectRow {
  name: string;
  pct: number;
  dueLabel: string;
}

export interface WorkspaceData {
  id: string;
  name: string;
  domain: string;
  plan: string;
  hero: {
    membersLabel: number;
    membersDeltaPct: number;
    periods: Record<
      Period,
      {
        revenue: number;
        deltaPct: number;
        series: number[];
      }
    >;
  };
  payments: {
    collected: number;
    pending: number;
    failed: number;
    pendingPayouts: number;
    deltaPct: number;
    series: number[];
  };
  team: {
    active: number;
    invited: number;
    onlineNow: number;
    avatarIds: string[];
    members: {
      name: string;
      role: string;
      avatarId: string;
      online: boolean;
    }[];
  };
  projects: {
    dueThisWeek: number;
    items: ProjectRow[];
  };
  reports: {
    weekTotal: number;
    days: { label: string; count: number }[];
  };
  integrations: {
    connected: number;
    attention: number;
    items: IntegrationRow[];
  };
  automations: {
    active: number;
    runsToday: number;
    successRatePct: number;
    series: number[];
  };
  support: {
    urgent: number;
    high: number;
    normal: number;
    tickets: TicketRow[];
  };
  billing: {
    seatsUsed: number;
    seatsTotal: number;
    nextInvoice: number;
    nextInvoiceLabel: string;
  };
  activity: ActivityItem[];
}

const AVATARS = {
  mina: "1494790108377-be9c29b29330",
  theo: "1500648767791-00dcc994a43e",
  priya: "1438761681033-6461ffad8d80",
  sam: "1507003211169-0a1dd7228f2d",
  elena: "1489424731084-a5d8b219a5bb",
  noah: "1472099645785-5658abf4ff4e",
};

export const WORKSPACES: WorkspaceData[] = [
  {
    id: "acme-inc",
    name: "Acme Inc",
    domain: "acme.com",
    plan: "Growth",
    hero: {
      membersLabel: 86,
      membersDeltaPct: 4.7,
      periods: {
        "7d": {
          revenue: 24180,
          deltaPct: 6.1,
          series: [2900, 3100, 3400, 3050, 3700, 3980, 4050],
        },
        "30d": {
          revenue: 128400,
          deltaPct: 8.2,
          series: [
            3400, 3900, 4100, 3700, 4600, 5200, 4800, 5100, 4650, 5400, 5900,
            6200,
          ],
        },
        "90d": {
          revenue: 342600,
          deltaPct: 11.4,
          series: [
            9200, 10100, 11400, 10800, 12600, 13100, 12200, 13800, 14900, 15600,
            16100, 17200,
          ],
        },
      },
    },
    payments: {
      collected: 121200,
      pending: 5800,
      failed: 1400,
      pendingPayouts: 12,
      deltaPct: 8.2,
      series: [
        3400, 3900, 4100, 3700, 4600, 5200, 4800, 5100, 4650, 5400, 5900, 6200,
      ],
    },
    team: {
      active: 79,
      invited: 7,
      onlineNow: 11,
      avatarIds: [
        AVATARS.mina,
        AVATARS.theo,
        AVATARS.priya,
        AVATARS.sam,
        AVATARS.elena,
      ],
      members: [
        {
          name: "Mina Osei",
          role: "Product designer",
          avatarId: AVATARS.mina,
          online: true,
        },
        {
          name: "Theo Lund",
          role: "Engineering lead",
          avatarId: AVATARS.theo,
          online: true,
        },
        {
          name: "Priya Shah",
          role: "Customer success",
          avatarId: AVATARS.priya,
          online: false,
        },
        {
          name: "Sam Reyes",
          role: "Support engineer",
          avatarId: AVATARS.sam,
          online: true,
        },
        {
          name: "Elena Cruz",
          role: "Workspace owner",
          avatarId: AVATARS.elena,
          online: false,
        },
      ],
    },
    projects: {
      dueThisWeek: 2,
      items: [
        { name: "Checkout redesign", pct: 72, dueLabel: "Due Fri" },
        { name: "Mobile app v2", pct: 45, dueLabel: "Due next wk" },
        { name: "Data migration", pct: 90, dueLabel: "Due Mon" },
      ],
    },
    reports: {
      weekTotal: 24,
      days: [
        { label: "Mon", count: 2 },
        { label: "Tue", count: 4 },
        { label: "Wed", count: 3 },
        { label: "Thu", count: 5 },
        { label: "Fri", count: 6 },
        { label: "Sat", count: 2 },
        { label: "Sun", count: 2 },
      ],
    },
    integrations: {
      connected: 3,
      attention: 1,
      items: [
        { name: "Stripe", status: "connected", detail: "Synced 4m ago" },
        { name: "Slack", status: "connected", detail: "Synced 11m ago" },
        { name: "GitHub", status: "connected", detail: "Synced 1h ago" },
        { name: "Zapier", status: "error", detail: "Token expired" },
      ],
    },
    automations: {
      active: 18,
      runsToday: 212,
      successRatePct: 98.6,
      series: [140, 162, 155, 178, 190, 205, 212],
    },
    support: {
      urgent: 2,
      high: 3,
      normal: 4,
      tickets: [
        {
          id: "T-4821",
          subject: "Refund not processed",
          customer: "Lena Ortiz",
          priority: "urgent",
          status: "open",
          updated: "12m ago",
          rank: 1,
        },
        {
          id: "T-4820",
          subject: "Webhook delivery failing",
          customer: "DataForge",
          priority: "urgent",
          status: "open",
          updated: "41m ago",
          rank: 2,
        },
        {
          id: "T-4816",
          subject: "Cannot invite teammate",
          customer: "Priya Shah",
          priority: "high",
          status: "pending",
          updated: "2h ago",
          rank: 3,
        },
        {
          id: "T-4811",
          subject: "Export stuck at 90%",
          customer: "Northwind",
          priority: "high",
          status: "open",
          updated: "3h ago",
          rank: 4,
        },
        {
          id: "T-4809",
          subject: "SSO login loop",
          customer: "Bluebird Co",
          priority: "high",
          status: "waiting",
          updated: "5h ago",
          rank: 5,
        },
        {
          id: "T-4802",
          subject: "Invoice PDF missing logo",
          customer: "Mina Osei",
          priority: "normal",
          status: "open",
          updated: "Yesterday",
          rank: 6,
        },
        {
          id: "T-4798",
          subject: "API rate limit question",
          customer: "Harlow Labs",
          priority: "normal",
          status: "pending",
          updated: "Yesterday",
          rank: 7,
        },
        {
          id: "T-4790",
          subject: "Dark mode request",
          customer: "Sam Reyes",
          priority: "normal",
          status: "waiting",
          updated: "2d ago",
          rank: 8,
        },
        {
          id: "T-4788",
          subject: "Billing seat count wrong",
          customer: "Theo Lund",
          priority: "normal",
          status: "open",
          updated: "3d ago",
          rank: 9,
        },
      ],
    },
    billing: {
      seatsUsed: 79,
      seatsTotal: 100,
      nextInvoice: 4280,
      nextInvoiceLabel: "Jan 1",
    },
    activity: [
      {
        id: "a1",
        module: "Payments",
        text: "Payout of $12,400 sent to bank account",
        actor: "System",
        avatarId: null,
        when: "12m ago",
      },
      {
        id: "a2",
        module: "Team",
        text: "invited Priya Shah to the workspace",
        actor: "Theo Lund",
        avatarId: AVATARS.theo,
        when: "38m ago",
      },
      {
        id: "a3",
        module: "Reports",
        text: "Weekly revenue report generated",
        actor: "System",
        avatarId: null,
        when: "1h ago",
      },
      {
        id: "a4",
        module: "Integrations",
        text: "Zapier connection needs re-authorization",
        actor: "System",
        avatarId: null,
        when: "1h ago",
      },
      {
        id: "a5",
        module: "Projects",
        text: "marked Data migration 90% complete",
        actor: "Mina Osei",
        avatarId: AVATARS.mina,
        when: "2h ago",
      },
      {
        id: "a6",
        module: "Automations",
        text: "Workflow \u201cDunning reminder\u201d ran 14 times",
        actor: "System",
        avatarId: null,
        when: "3h ago",
      },
      {
        id: "a7",
        module: "Support",
        text: "escalated ticket T-4820 to urgent",
        actor: "Sam Reyes",
        avatarId: AVATARS.sam,
        when: "4h ago",
      },
      {
        id: "a8",
        module: "Billing",
        text: "Workspace moved to the Growth plan",
        actor: "Elena Cruz",
        avatarId: AVATARS.elena,
        when: "Yesterday",
      },
    ],
  },
  {
    id: "acme-labs",
    name: "Acme Labs",
    domain: "labs.acme.com",
    plan: "Starter",
    hero: {
      membersLabel: 14,
      membersDeltaPct: 0,
      periods: {
        "7d": {
          revenue: 2860,
          deltaPct: -3.4,
          series: [420, 460, 390, 410, 380, 400, 400],
        },
        "30d": {
          revenue: 11200,
          deltaPct: -5.8,
          series: [
            1050, 980, 1020, 940, 890, 910, 860, 900, 870, 820, 850, 810,
          ],
        },
        "90d": {
          revenue: 29800,
          deltaPct: 2.1,
          series: [
            2200, 2150, 2300, 2100, 2420, 2480, 2390, 2510, 2600, 2650, 2700,
            2750,
          ],
        },
      },
    },
    payments: {
      collected: 10400,
      pending: 700,
      failed: 100,
      pendingPayouts: 2,
      deltaPct: -5.8,
      series: [1050, 980, 1020, 940, 890, 910, 860, 900, 870, 820, 850, 810],
    },
    team: {
      active: 13,
      invited: 1,
      onlineNow: 2,
      avatarIds: [AVATARS.noah, AVATARS.elena],
      members: [
        {
          name: "Noah Park",
          role: "Founder",
          avatarId: AVATARS.noah,
          online: true,
        },
        {
          name: "Elena Cruz",
          role: "Growth",
          avatarId: AVATARS.elena,
          online: true,
        },
      ],
    },
    projects: {
      dueThisWeek: 0,
      items: [
        { name: "Pricing experiment", pct: 30, dueLabel: "Due in 2 wks" },
        { name: "Onboarding rewrite", pct: 58, dueLabel: "Due in 9 days" },
      ],
    },
    reports: {
      weekTotal: 6,
      days: [
        { label: "Mon", count: 1 },
        { label: "Tue", count: 0 },
        { label: "Wed", count: 1 },
        { label: "Thu", count: 1 },
        { label: "Fri", count: 2 },
        { label: "Sat", count: 0 },
        { label: "Sun", count: 1 },
      ],
    },
    integrations: {
      connected: 0,
      attention: 2,
      items: [
        { name: "Stripe", status: "syncing", detail: "First sync in progress" },
        { name: "Slack", status: "error", detail: "Not connected" },
        { name: "GitHub", status: "syncing", detail: "First sync in progress" },
        { name: "Zapier", status: "error", detail: "Not connected" },
      ],
    },
    automations: {
      active: 3,
      runsToday: 9,
      successRatePct: 100,
      series: [2, 4, 3, 5, 6, 8, 9],
    },
    support: {
      urgent: 0,
      high: 1,
      normal: 1,
      tickets: [
        {
          id: "T-1042",
          subject: "Need staging API key",
          customer: "Noah Park",
          priority: "high",
          status: "pending",
          updated: "6h ago",
          rank: 1,
        },
        {
          id: "T-1038",
          subject: "Clarify usage limits",
          customer: "Elena Cruz",
          priority: "normal",
          status: "open",
          updated: "1d ago",
          rank: 2,
        },
      ],
    },
    billing: {
      seatsUsed: 13,
      seatsTotal: 15,
      nextInvoice: 290,
      nextInvoiceLabel: "Jan 1",
    },
    activity: [
      {
        id: "b1",
        module: "Projects",
        text: "started Pricing experiment",
        actor: "Noah Park",
        avatarId: AVATARS.noah,
        when: "3h ago",
      },
      {
        id: "b2",
        module: "Integrations",
        text: "Slack connection failed during setup",
        actor: "System",
        avatarId: null,
        when: "5h ago",
      },
      {
        id: "b3",
        module: "Support",
        text: "opened ticket T-1042",
        actor: "Noah Park",
        avatarId: AVATARS.noah,
        when: "6h ago",
      },
      {
        id: "b4",
        module: "Team",
        text: "invited Elena Cruz to the workspace",
        actor: "Noah Park",
        avatarId: AVATARS.noah,
        when: "Yesterday",
      },
    ],
  },
];

export const PRIORITY_RANK: Record<Priority, number> = {
  urgent: 0,
  high: 1,
  normal: 2,
};
export const STATUS_LABEL: Record<TicketStatus, string> = {
  open: "Open",
  pending: "Pending",
  waiting: "Waiting",
};

// Sendrail — multi-channel campaign send-scheduling & deliverability console.
//
// Everything below is deterministic: no Math.random, no Date.now, no `new Date()` anywhere in this
// file or in any component that reads it. The calendar is a small fixed-epoch day-offset model —
// day 0 is defined as "Mon, Mar 3" of a stylized 92-day quarter (Mar/Apr/May), built from plain
// integer arithmetic over a hardcoded month-length table rather than the Date API. Every coordinate
// a chart derives from these offsets (bar left/width, today-marker position, week boundaries) is a
// plain number the component rounds to 2 decimal places at render time.

export type Channel = "email" | "push" | "sms";
export type CampaignStatus = "scheduled" | "sending" | "sent" | "paused";

// ---- Deterministic calendar -------------------------------------------------------------------

const MONTHS = [
  { name: "Mar", days: 31 },
  { name: "Apr", days: 30 },
  { name: "May", days: 31 },
] as const;

export const QUARTER_LENGTH_DAYS = MONTHS.reduce((sum, m) => sum + m.days, 0); // 92
export const THIS_MONTH_RANGE: [number, number] = [0, MONTHS[0].days - 1]; // Mar: 0–30
export const NEXT_MONTH_RANGE: [number, number] = [MONTHS[0].days, MONTHS[0].days + MONTHS[1].days - 1]; // Apr: 31–60
export const QUARTER_RANGE: [number, number] = [0, QUARTER_LENGTH_DAYS - 1]; // 0–91

/** Day 24 in the stylized calendar — "today" for every status computation on this page. */
export const TODAY_OFFSET = 24;

const WEEKDAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Resolves a day offset to {monthName, dayOfMonth (1-indexed)} via the fixed month table. */
export function dayToCalendar(offset: number): { month: string; dayOfMonth: number } {
  let remaining = offset;
  for (const m of MONTHS) {
    if (remaining < m.days) return { month: m.name, dayOfMonth: remaining + 1 };
    remaining -= m.days;
  }
  const last = MONTHS[MONTHS.length - 1];
  return { month: last.name, dayOfMonth: last.days };
}

export function dayWeekday(offset: number): string {
  return WEEKDAY_SHORT[((offset % 7) + 7) % 7];
}

export function formatDay(offset: number): string {
  const { month, dayOfMonth } = dayToCalendar(offset);
  return `${month} ${dayOfMonth}`;
}

export function formatDayRange(start: number, end: number): string {
  if (start === end) return formatDay(start);
  const a = dayToCalendar(start);
  const b = dayToCalendar(end);
  if (a.month === b.month) return `${a.month} ${a.dayOfMonth}\u2013${b.dayOfMonth}`;
  return `${formatDay(start)}\u2013${formatDay(end)}`;
}

export type WeekSegment = { weekIndex: number; firstDay: number; lastDay: number };

/** Weeks are defined globally as floor(dayOffset / 7); this clips each week to the given window so
 *  the first/last column can be a partial week without shifting every other week's boundaries. */
export function weeksInRange(windowStart: number, windowEnd: number): WeekSegment[] {
  const segments: WeekSegment[] = [];
  const firstWeek = Math.floor(windowStart / 7);
  const lastWeek = Math.floor(windowEnd / 7);
  for (let w = firstWeek; w <= lastWeek; w++) {
    const firstDay = Math.max(w * 7, windowStart);
    const lastDay = Math.min(w * 7 + 6, windowEnd);
    segments.push({ weekIndex: w, firstDay, lastDay });
  }
  return segments;
}

// ---- View windows -------------------------------------------------------------------------------

export type WindowId = "this-month" | "next-month" | "quarter";

export const WINDOW_OPTIONS: { id: WindowId; label: string; range: [number, number] }[] = [
  { id: "this-month", label: "This month", range: THIS_MONTH_RANGE },
  { id: "next-month", label: "Next month", range: NEXT_MONTH_RANGE },
  { id: "quarter", label: "Quarter", range: QUARTER_RANGE },
];

// ---- Channels -------------------------------------------------------------------------------------

export const CHANNEL_META: Record<Channel, { label: string; iconKey: string }> = {
  email: { label: "Email", iconKey: "mail" },
  push: { label: "Push", iconKey: "bell" },
  sms: { label: "SMS", iconKey: "sms" },
};

export const CHANNEL_ORDER: Channel[] = ["email", "push", "sms"];

export const STATUS_META: Record<CampaignStatus, { label: string; iconKey: string }> = {
  scheduled: { label: "Scheduled", iconKey: "clock" },
  sending: { label: "Sending", iconKey: "radio" },
  sent: { label: "Sent", iconKey: "check" },
  paused: { label: "Paused", iconKey: "pause" },
};

export const STATUS_ORDER: CampaignStatus[] = ["scheduled", "sending", "sent", "paused"];

// ---- Campaigns ------------------------------------------------------------------------------------

export type Campaign = {
  id: string;
  name: string;
  channel: Channel;
  startDay: number;
  endDay: number;
  audience: number;
  bounceRate: number; // fraction, e.g. 0.0021 = 0.21%
  spamRate: number;
  unsubRate: number;
  owner: string;
  subject: string;
  pausedReason?: string;
  manuallyPaused?: boolean;
};

const OWNERS = ["Marisol Ibarra", "Devon Hale", "Priya Nandakumar"];

const RAW_CAMPAIGNS: Array<Omit<Campaign, "owner"> & { ownerIndex: number }> = [
  {
    id: "c1",
    name: "Spring Kickoff Welcome Blast",
    channel: "email",
    startDay: 1,
    endDay: 1,
    audience: 420_000,
    bounceRate: 0.0021,
    spamRate: 0.0004,
    unsubRate: 0.0012,
    subject: "Subject: Your spring favorites just dropped",
    ownerIndex: 0,
  },
  {
    id: "c2",
    name: "App Re-engagement Wave 1",
    channel: "push",
    startDay: 5,
    endDay: 9,
    audience: 180_000,
    bounceRate: 0.0038,
    spamRate: 0.0006,
    unsubRate: 0.0025,
    subject: "Push: Still thinking about what you left behind?",
    ownerIndex: 1,
  },
  {
    id: "c3",
    name: "Flash Sale Alert",
    channel: "sms",
    startDay: 10,
    endDay: 10,
    audience: 65_000,
    bounceRate: 0.0015,
    spamRate: 0.0002,
    unsubRate: 0.0009,
    subject: "SMS: 6 hours only — 30% off sitewide",
    ownerIndex: 2,
  },
  {
    id: "c4",
    name: "Welcome Series Refresh",
    channel: "email",
    startDay: 12,
    endDay: 19,
    audience: 95_000,
    bounceRate: 0.0045,
    spamRate: 0.0009,
    unsubRate: 0.0031,
    subject: "Subject: Welcome to the family — start here",
    ownerIndex: 0,
  },
  {
    id: "c5",
    name: "Weekend Reminder",
    channel: "push",
    startDay: 20,
    endDay: 21,
    audience: 140_000,
    bounceRate: 0.0022,
    spamRate: 0.0003,
    unsubRate: 0.0014,
    subject: "Push: Your cart is waiting for the weekend",
    ownerIndex: 1,
  },
  {
    id: "c6",
    name: "Loyalty Tier Upgrade",
    channel: "email",
    startDay: 22,
    endDay: 28,
    audience: 310_000,
    bounceRate: 0.0028,
    spamRate: 0.0005,
    unsubRate: 0.0019,
    subject: "Subject: You've been upgraded to Gold tier",
    ownerIndex: 0,
  },
  {
    id: "c7",
    name: "Cart Abandon Nudge",
    channel: "sms",
    startDay: 24,
    endDay: 26,
    audience: 48_000,
    bounceRate: 0.0012,
    spamRate: 0.0001,
    unsubRate: 0.0007,
    subject: "SMS: Forget something? Free shipping today",
    ownerIndex: 2,
  },
  {
    id: "c8",
    name: "Product Launch Multichannel",
    channel: "email",
    startDay: 30,
    endDay: 33,
    audience: 500_000,
    bounceRate: 0.0031,
    spamRate: 0.0006,
    unsubRate: 0.0021,
    subject: "Subject: Meet the Trailhead collection",
    ownerIndex: 1,
  },
  {
    id: "c9",
    name: "Feature Announcement",
    channel: "push",
    startDay: 36,
    endDay: 36,
    audience: 210_000,
    bounceRate: 0.0026,
    spamRate: 0.0004,
    unsubRate: 0.0016,
    subject: "Push: New — track your order in real time",
    ownerIndex: 2,
  },
  {
    id: "c10",
    name: "Re-engagement Win-back",
    channel: "email",
    startDay: 15,
    endDay: 45,
    audience: 75_000,
    bounceRate: 0.0052,
    spamRate: 0.0011,
    unsubRate: 0.0042,
    subject: "Subject: We miss you — here's 20% back",
    ownerIndex: 0,
    manuallyPaused: true,
    pausedReason: "Paused — bounce rate crossed the 0.5% review threshold",
  },
  {
    id: "c11",
    name: "April Fools Promo",
    channel: "sms",
    startDay: 31,
    endDay: 31,
    audience: 52_000,
    bounceRate: 0.0014,
    spamRate: 0.0002,
    unsubRate: 0.0008,
    subject: "SMS: Nothing is on sale. April Fools — everything is.",
    ownerIndex: 1,
  },
  {
    id: "c12",
    name: "Monthly Newsletter \u2014 April",
    channel: "email",
    startDay: 45,
    endDay: 45,
    audience: 460_000,
    bounceRate: 0.0033,
    spamRate: 0.0007,
    unsubRate: 0.0022,
    subject: "Subject: What's new this month at Fernway",
    ownerIndex: 2,
  },
  {
    id: "c13",
    name: "Spring Clearance",
    channel: "push",
    startDay: 55,
    endDay: 59,
    audience: 165_000,
    bounceRate: 0.0024,
    spamRate: 0.0004,
    unsubRate: 0.0015,
    subject: "Push: Clearance ends Sunday — up to 50% off",
    ownerIndex: 0,
  },
  {
    id: "c14",
    name: "Wellness Series",
    channel: "email",
    startDay: 70,
    endDay: 77,
    audience: 230_000,
    bounceRate: 0.0029,
    spamRate: 0.0005,
    unsubRate: 0.0018,
    subject: "Subject: Five habits our community swears by",
    ownerIndex: 1,
  },
];

export const CAMPAIGNS: Campaign[] = RAW_CAMPAIGNS.map(({ ownerIndex, ...rest }) => ({
  ...rest,
  owner: OWNERS[ownerIndex],
}));

export function campaignStatus(c: Campaign): CampaignStatus {
  if (c.manuallyPaused) return "paused";
  if (TODAY_OFFSET > c.endDay) return "sent";
  if (TODAY_OFFSET >= c.startDay) return "sending";
  return "scheduled";
}

export function campaignById(id: string): Campaign | undefined {
  return CAMPAIGNS.find((c) => c.id === id);
}

/** Campaigns whose send window overlaps [windowStart, windowEnd] at all. */
export function campaignsInWindow(windowStart: number, windowEnd: number): Campaign[] {
  return CAMPAIGNS.filter((c) => c.endDay >= windowStart && c.startDay <= windowEnd);
}

// ---- Formatting -------------------------------------------------------------------------------

export const compactNumber = (value: number) =>
  new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);

export const fullNumber = (value: number) => new Intl.NumberFormat("en-US").format(value);

export const pct = (value: number, digits = 2) =>
  new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);

export type DeliverabilitySnapshot = { audience: number; bounceRate: number; spamRate: number; unsubRate: number };

/** Audience-weighted average across a set of campaigns; used both for the all-up window aggregate
 *  and (trivially, n=1) for a single spotlighted campaign, so both read through one code path. */
export function aggregateDeliverability(campaigns: Campaign[]): DeliverabilitySnapshot {
  const audience = campaigns.reduce((sum, c) => sum + c.audience, 0);
  if (audience === 0) return { audience: 0, bounceRate: 0, spamRate: 0, unsubRate: 0 };
  const weighted = (pick: (c: Campaign) => number) => campaigns.reduce((sum, c) => sum + pick(c) * c.audience, 0) / audience;
  return {
    audience,
    bounceRate: weighted((c) => c.bounceRate),
    spamRate: weighted((c) => c.spamRate),
    unsubRate: weighted((c) => c.unsubRate),
  };
}

// ---- Shell data -----------------------------------------------------------------------------------

export const BRAND = { name: "Sendrail", product: "Send Scheduling Console" };

export const WORKSPACES = [
  { id: "ws-main", name: "Fernway Goods", plan: "Growth plan" },
  { id: "ws-2", name: "Fernway Goods (Sandbox)", plan: "Internal" },
];

export const CURRENT_USER = { name: "Marisol Ibarra", role: "Lifecycle Marketing Lead", avatarId: "1580489944761-15a19d654956" };

export type NavItem = { id: string; label: string; iconKey: string; active?: boolean; disabled?: boolean };
export type NavSection = { id: string; title: string; items: NavItem[] };

export const NAV_SECTIONS: NavSection[] = [
  {
    id: "schedule",
    title: "Schedule",
    items: [
      { id: "calendar", label: "Send calendar", iconKey: "calendar", active: true },
      { id: "campaigns", label: "Campaigns", iconKey: "layers" },
      { id: "automations", label: "Automations", iconKey: "workflow", disabled: true },
    ],
  },
  {
    id: "measure",
    title: "Measure",
    items: [
      { id: "deliverability", label: "Deliverability", iconKey: "shield" },
      { id: "audiences", label: "Audiences", iconKey: "users" },
    ],
  },
  {
    id: "workspace",
    title: "Workspace",
    items: [
      { id: "integrations", label: "Integrations", iconKey: "plug" },
      { id: "settings", label: "Settings", iconKey: "settings" },
    ],
  },
];

export const NOTIFICATIONS = [
  { id: "n1", title: "Loyalty Tier Upgrade is sending", detail: "Email wave began this morning \u2014 310K recipients queued.", time: "2h ago" },
  { id: "n2", title: "Re-engagement Win-back paused", detail: "Bounce rate crossed the 0.5% review threshold.", time: "1d ago" },
  { id: "n3", title: "Product Launch starts in 6 days", detail: "Multichannel email \u2014 500K audience confirmed.", time: "1d ago" },
];

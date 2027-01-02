/**
 * Kestrel — workspace settings. All data below is fixed/deterministic: no Math.random(),
 * Date.now() or bare `new Date()`. Dates are plain strings; "relative" times (e.g. "2 hours ago")
 * are hand-authored labels, not computed from the real clock, so they never drift between renders
 * or between server and client.
 */

export type Role = "Owner" | "Admin" | "Member" | "Viewer" | "Billing";
export type MemberStatus = "Active" | "Pending";

export interface Member {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: MemberStatus;
  joined: string; // ISO date, display-formatted at render time
  joinedLabel: string; // e.g. "Feb 11, 2024"
  photoId: string; // fixed Unsplash photo id
}

// Fixed, stable Unsplash portrait photo ids (not a random-seed service).
export const INITIAL_MEMBERS: Member[] = [
  { id: "mem-1", name: "Mina Park", email: "mina@kestrel.app", role: "Owner", status: "Active", joined: "2024-02-11", joinedLabel: "Feb 11, 2024", photoId: "1507003211169-0a1dd7228f2d" },
  { id: "mem-2", name: "Noah Bennett", email: "noah@kestrel.app", role: "Admin", status: "Active", joined: "2024-03-02", joinedLabel: "Mar 2, 2024", photoId: "1500648767791-00dcc994a43e" },
  { id: "mem-3", name: "Priya Natarajan", email: "priya@kestrel.app", role: "Admin", status: "Active", joined: "2024-05-19", joinedLabel: "May 19, 2024", photoId: "1494790108377-be9c29b29330" },
  { id: "mem-4", name: "Derek Oh", email: "derek@kestrel.app", role: "Member", status: "Active", joined: "2024-06-30", joinedLabel: "Jun 30, 2024", photoId: "1472099645785-5658abf4ff4e" },
  { id: "mem-5", name: "Sofia Marchetti", email: "sofia@kestrel.app", role: "Member", status: "Active", joined: "2024-08-14", joinedLabel: "Aug 14, 2024", photoId: "1438761681033-6461ffad8d80" },
  { id: "mem-6", name: "Liam Carter", email: "liam@kestrel.app", role: "Member", status: "Pending", joined: "2024-09-01", joinedLabel: "Sep 1, 2024", photoId: "1544005313-94ddf0286df2" },
  { id: "mem-7", name: "Grace Okafor", email: "grace@kestrel.app", role: "Viewer", status: "Active", joined: "2024-10-22", joinedLabel: "Oct 22, 2024", photoId: "1506794778202-cad84cf45f1d" },
  { id: "mem-8", name: "Tomás Rivera", email: "tomas@kestrel.app", role: "Billing", status: "Active", joined: "2024-11-05", joinedLabel: "Nov 5, 2024", photoId: "1534528741775-53994a69daeb" },
];

export const SEAT_LIMIT = 20;

export const ROLE_BADGE: Record<Role, { bg: string; text: string }> = {
  Owner: { bg: "bg-rose-50", text: "text-rose-700" },
  Admin: { bg: "bg-zinc-100", text: "text-zinc-700" },
  Member: { bg: "bg-zinc-100", text: "text-zinc-700" },
  Viewer: { bg: "bg-zinc-100", text: "text-zinc-600" },
  Billing: { bg: "bg-zinc-100", text: "text-zinc-700" },
};

export const ROLE_OPTIONS: Role[] = ["Owner", "Admin", "Member", "Viewer", "Billing"];

// --- Billing -------------------------------------------------------------

export interface Invoice {
  id: string;
  dateLabel: string;
  amount: number; // USD
  status: "Paid" | "Open";
}

export const INVOICES: Invoice[] = [
  { id: "INV-2026-11", dateLabel: "Nov 1, 2026", amount: 249, status: "Paid" },
  { id: "INV-2026-10", dateLabel: "Oct 1, 2026", amount: 249, status: "Paid" },
  { id: "INV-2026-09", dateLabel: "Sep 1, 2026", amount: 219, status: "Paid" },
  { id: "INV-2026-08", dateLabel: "Aug 1, 2026", amount: 219, status: "Paid" },
];

// Monthly active-seat trend for the compact inline sparkline (6 points, oldest to newest).
// The last point intentionally matches INITIAL_MEMBERS.length so the number and the bar agree.
export const SEAT_TREND = [5, 6, 6, 7, 7, 8];

export const API_CALLS_USED = 142_300;
export const API_CALLS_LIMIT = 250_000;

export const PLAN_TIERS = [
  { name: "Starter", price: 0, seats: 5, blurb: "Core settings, 5 seats, community support." },
  { name: "Growth", price: 249, seats: 20, blurb: "Everything in Starter, plus SSO, audit export and priority support." },
  { name: "Scale", price: 699, seats: 100, blurb: "Everything in Growth, plus SCIM provisioning and a dedicated CSM." },
] as const;

// --- Integrations ----------------------------------------------------------

export type IconName = "hash" | "git-branch" | "pen-tool" | "kanban" | "share-2" | "calendar";

export interface Integration {
  id: string;
  name: string;
  description: string;
  icon: IconName;
  connected: boolean;
}

export const INITIAL_INTEGRATIONS: Integration[] = [
  { id: "int-slack", name: "Slack", description: "Post workspace alerts into your team channels.", icon: "hash", connected: true },
  { id: "int-github", name: "GitHub", description: "Link pull requests and commits to issues.", icon: "git-branch", connected: true },
  { id: "int-figma", name: "Figma", description: "Embed design files directly in specs.", icon: "pen-tool", connected: false },
  { id: "int-linear", name: "Linear", description: "Sync issues, cycles and roadmaps two ways.", icon: "kanban", connected: true },
  { id: "int-zapier", name: "Zapier", description: "Automate workflows across 5,000+ apps.", icon: "share-2", connected: false },
  { id: "int-gcal", name: "Google Calendar", description: "Schedule and join meetings from Kestrel.", icon: "calendar", connected: false },
];

// --- Security ----------------------------------------------------------

export interface Session {
  id: string;
  device: string;
  client: string;
  location: string;
  lastActiveLabel: string;
  current: boolean;
}

export const INITIAL_SESSIONS: Session[] = [
  { id: "sess-1", device: "MacBook Pro", client: "Chrome on macOS", location: "San Francisco, US", lastActiveLabel: "Active now", current: true },
  { id: "sess-2", device: "iPhone 15", client: "Kestrel iOS app", location: "San Francisco, US", lastActiveLabel: "2 hours ago", current: false },
  { id: "sess-3", device: "Windows Desktop", client: "Edge on Windows", location: "Austin, US", lastActiveLabel: "Yesterday", current: false },
  { id: "sess-4", device: "iPad Air", client: "Safari on iPadOS", location: "Portland, US", lastActiveLabel: "3 days ago", current: false },
];

// --- App shell -------------------------------------------------------------

export const WORKSPACES = ["Acme Robotics", "Acme Robotics (sandbox)", "Northline Labs"];

export const NOTIFICATIONS = [
  { id: "n1", title: "Invoice paid", detail: "November invoice for $249.00 was paid.", timeLabel: "2d ago" },
  { id: "n2", title: "New integration available", detail: "Google Calendar can now be connected.", timeLabel: "5d ago" },
];

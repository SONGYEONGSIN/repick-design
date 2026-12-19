// Patchbay — workflow-automation run console.
//
// Every figure below is a hand-authored literal (the 30-day throughput series is a fixed
// trigonometric curve over a literal index, never Math.random/Date.now/new Date with no
// arguments). Minute offsets are measured from the single literal constant NOW, so server and
// client render the identical feed on every pass.

export const NOW = new Date("2026-11-29T09:30:00Z");

export type WorkflowStatus = "active" | "degraded" | "paused";
export type RunStatus = "success" | "failed" | "running" | "retrying" | "queued";
export type Severity = "critical" | "error" | "warning" | "info";
export type Period = "today" | "7d" | "30d";

export interface Owner {
  id: string;
  name: string;
  role: string;
  photoId: string;
}

export const OWNERS: Owner[] = [
  { id: "owner-1", name: "Rina Vance", role: "Automation lead", photoId: "1494790108377-be9c29b29330" },
  { id: "owner-2", name: "Theo Okafor", role: "Platform engineer", photoId: "1507003211169-0a1dd7228f2d" },
  { id: "owner-3", name: "Sana Deville", role: "RevOps analyst", photoId: "1544005313-94ddf0286df2" },
  { id: "owner-4", name: "Marcus Lund", role: "Support operations", photoId: "1500648767791-00dcc994a43e" },
];

export function ownerOf(id: string): Owner {
  return OWNERS.find((o) => o.id === id) ?? OWNERS[0];
}

export interface Workflow {
  id: string;
  name: string;
  category: string;
  trigger: "Webhook" | "Schedule" | "Event" | "Manual";
  status: WorkflowStatus;
  runsToday: number;
  successRatePct: number; // 0–100, one decimal max, literal per workflow
  medianDurationSec: number;
  ownerId: string;
}

export const WORKFLOWS: Workflow[] = [
  { id: "wf-invoice", name: "Invoice Reconciliation Sync", category: "Finance", trigger: "Schedule", status: "active", runsToday: 56, successRatePct: 98, medianDurationSec: 12, ownerId: "owner-2" },
  { id: "wf-lead", name: "Lead Routing to CRM", category: "Sales", trigger: "Webhook", status: "active", runsToday: 312, successRatePct: 99, medianDurationSec: 4, ownerId: "owner-3" },
  { id: "wf-hire", name: "New Hire Provisioning", category: "HR", trigger: "Event", status: "active", runsToday: 4, successRatePct: 100, medianDurationSec: 54, ownerId: "owner-1" },
  { id: "wf-fulfill", name: "Order Fulfillment Handoff", category: "Operations", trigger: "Webhook", status: "degraded", runsToday: 184, successRatePct: 91, medianDurationSec: 38, ownerId: "owner-2" },
  { id: "wf-ticket", name: "Support Ticket Triage", category: "Support", trigger: "Event", status: "active", runsToday: 96, successRatePct: 97, medianDurationSec: 3, ownerId: "owner-4" },
  { id: "wf-warehouse", name: "Nightly Data Warehouse Load", category: "Data", trigger: "Schedule", status: "active", runsToday: 1, successRatePct: 100, medianDurationSec: 612, ownerId: "owner-2" },
  { id: "wf-churn", name: "Churn Risk Alert", category: "Customer success", trigger: "Schedule", status: "paused", runsToday: 0, successRatePct: 100, medianDurationSec: 7, ownerId: "owner-3" },
  { id: "wf-contract", name: "Contract Renewal Reminder", category: "Legal", trigger: "Schedule", status: "active", runsToday: 6, successRatePct: 100, medianDurationSec: 8, ownerId: "owner-1" },
  { id: "wf-expense", name: "Expense Report Approval", category: "Finance", trigger: "Webhook", status: "degraded", runsToday: 42, successRatePct: 88, medianDurationSec: 22, ownerId: "owner-1" },
  { id: "wf-vendor", name: "Vendor Onboarding Checklist", category: "Procurement", trigger: "Manual", status: "active", runsToday: 3, successRatePct: 100, medianDurationSec: 96, ownerId: "owner-4" },
];

export const WORKFLOW_STATUS_LABEL: Record<WorkflowStatus, string> = {
  active: "Active",
  degraded: "Degraded",
  paused: "Paused",
};

export function workflowById(id: string): Workflow | undefined {
  return WORKFLOWS.find((w) => w.id === id);
}

export function totalRunsToday(): number {
  return WORKFLOWS.reduce((sum, w) => sum + w.runsToday, 0);
}

export function overallSuccessRatePct(): number {
  const totalRuns = totalRunsToday();
  const totalSuccesses = WORKFLOWS.reduce((sum, w) => sum + Math.round((w.runsToday * w.successRatePct) / 100), 0);
  return Math.round((totalSuccesses / totalRuns) * 1000) / 10;
}

export function activeWorkflowCount(): number {
  return WORKFLOWS.filter((w) => w.status === "active").length;
}

export interface RunEvent {
  id: string;
  workflowId: string;
  status: RunStatus;
  minutesAgo: number;
  durationSec: number | null; // null while still running/queued
  triggeredBy: "System" | string;
  message: string;
  stepsCompleted: number;
  stepsTotal: number;
  retryCount: number;
}

// Newest first (smallest minutesAgo first). RunFeed re-sorts this on demand for "oldest first".
export const RUN_EVENTS: RunEvent[] = [
  { id: "run-025", workflowId: "wf-fulfill", status: "queued", minutesAgo: 1, durationSec: null, triggeredBy: "System", message: "Queued — waiting for carrier rate-limit window to clear.", stepsCompleted: 0, stepsTotal: 5, retryCount: 0 },
  { id: "run-001", workflowId: "wf-lead", status: "success", minutesAgo: 2, durationSec: 4, triggeredBy: "System", message: "New lead \"Horizon Robotics\" routed to Enterprise queue.", stepsCompleted: 3, stepsTotal: 3, retryCount: 0 },
  { id: "run-002", workflowId: "wf-fulfill", status: "failed", minutesAgo: 5, durationSec: 38, triggeredBy: "System", message: "Carrier API timeout on step \"Create shipping label\".", stepsCompleted: 3, stepsTotal: 5, retryCount: 2 },
  { id: "run-003", workflowId: "wf-invoice", status: "success", minutesAgo: 9, durationSec: 12, triggeredBy: "System", message: "Matched 14 invoice lines against PO #48213.", stepsCompleted: 4, stepsTotal: 4, retryCount: 0 },
  { id: "run-004", workflowId: "wf-ticket", status: "success", minutesAgo: 10, durationSec: 3, triggeredBy: "System", message: "Ticket #9042 classified as billing and assigned to Marcus Lund.", stepsCompleted: 2, stepsTotal: 2, retryCount: 0 },
  { id: "run-005", workflowId: "wf-expense", status: "retrying", minutesAgo: 14, durationSec: 6, triggeredBy: "System", message: "Waiting on approver webhook response, attempt 2 of 3.", stepsCompleted: 4, stepsTotal: 6, retryCount: 1 },
  { id: "run-006", workflowId: "wf-lead", status: "success", minutesAgo: 16, durationSec: 5, triggeredBy: "System", message: "New lead \"Driftwood Analytics\" routed to SMB queue.", stepsCompleted: 3, stepsTotal: 3, retryCount: 0 },
  { id: "run-007", workflowId: "wf-fulfill", status: "running", minutesAgo: 18, durationSec: 9, triggeredBy: "System", message: "Reserving inventory for order #55210.", stepsCompleted: 2, stepsTotal: 5, retryCount: 0 },
  { id: "run-008", workflowId: "wf-invoice", status: "success", minutesAgo: 22, durationSec: 11, triggeredBy: "System", message: "Matched 9 invoice lines against PO #48198.", stepsCompleted: 4, stepsTotal: 4, retryCount: 0 },
  { id: "run-009", workflowId: "wf-ticket", status: "success", minutesAgo: 25, durationSec: 4, triggeredBy: "System", message: "Ticket #9039 classified as shipping and assigned to Marcus Lund.", stepsCompleted: 2, stepsTotal: 2, retryCount: 0 },
  { id: "run-010", workflowId: "wf-expense", status: "failed", minutesAgo: 27, durationSec: 19, triggeredBy: "Sana Deville", message: "Approver field missing cost-center code.", stepsCompleted: 4, stepsTotal: 6, retryCount: 1 },
  { id: "run-011", workflowId: "wf-lead", status: "success", minutesAgo: 29, durationSec: 4, triggeredBy: "System", message: "New lead \"Kestrel Outfitters\" routed to SMB queue.", stepsCompleted: 3, stepsTotal: 3, retryCount: 0 },
  { id: "run-012", workflowId: "wf-fulfill", status: "success", minutesAgo: 33, durationSec: 41, triggeredBy: "System", message: "Order #55189 handed off to warehouse pick queue.", stepsCompleted: 5, stepsTotal: 5, retryCount: 0 },
  { id: "run-013", workflowId: "wf-invoice", status: "success", minutesAgo: 36, durationSec: 13, triggeredBy: "System", message: "Matched 21 invoice lines against PO #48176.", stepsCompleted: 4, stepsTotal: 4, retryCount: 0 },
  { id: "run-014", workflowId: "wf-ticket", status: "success", minutesAgo: 38, durationSec: 3, triggeredBy: "System", message: "Ticket #9031 classified as billing and assigned to Marcus Lund.", stepsCompleted: 2, stepsTotal: 2, retryCount: 0 },
  { id: "run-015", workflowId: "wf-warehouse", status: "success", minutesAgo: 44, durationSec: 612, triggeredBy: "System", message: "Loaded 18 tables into the nightly warehouse snapshot.", stepsCompleted: 18, stepsTotal: 18, retryCount: 0 },
  { id: "run-016", workflowId: "wf-lead", status: "success", minutesAgo: 47, durationSec: 5, triggeredBy: "System", message: "New lead \"Palisade Freight\" routed to Enterprise queue.", stepsCompleted: 3, stepsTotal: 3, retryCount: 0 },
  { id: "run-017", workflowId: "wf-expense", status: "success", minutesAgo: 51, durationSec: 22, triggeredBy: "Rina Vance", message: "Expense report #ER-2231 approved and synced to payroll.", stepsCompleted: 6, stepsTotal: 6, retryCount: 0 },
  { id: "run-018", workflowId: "wf-fulfill", status: "failed", minutesAgo: 58, durationSec: 35, triggeredBy: "System", message: "Inventory service returned 503 on step \"Reserve stock\".", stepsCompleted: 2, stepsTotal: 5, retryCount: 3 },
  { id: "run-019", workflowId: "wf-contract", status: "success", minutesAgo: 66, durationSec: 8, triggeredBy: "System", message: "Renewal reminder sent for contract #CT-1180.", stepsCompleted: 2, stepsTotal: 2, retryCount: 0 },
  { id: "run-020", workflowId: "wf-lead", status: "success", minutesAgo: 74, durationSec: 4, triggeredBy: "System", message: "New lead \"Northrise Supply\" routed to SMB queue.", stepsCompleted: 3, stepsTotal: 3, retryCount: 0 },
  { id: "run-021", workflowId: "wf-ticket", status: "success", minutesAgo: 83, durationSec: 3, triggeredBy: "System", message: "Ticket #9015 classified as account access and assigned to Marcus Lund.", stepsCompleted: 2, stepsTotal: 2, retryCount: 0 },
  { id: "run-022", workflowId: "wf-invoice", status: "success", minutesAgo: 92, durationSec: 12, triggeredBy: "System", message: "Matched 7 invoice lines against PO #48150.", stepsCompleted: 4, stepsTotal: 4, retryCount: 0 },
  { id: "run-023", workflowId: "wf-vendor", status: "success", minutesAgo: 136, durationSec: 96, triggeredBy: "Theo Okafor", message: "Vendor \"Cedarline Materials\" onboarding checklist completed.", stepsCompleted: 7, stepsTotal: 7, retryCount: 0 },
  { id: "run-024", workflowId: "wf-hire", status: "success", minutesAgo: 194, durationSec: 54, triggeredBy: "System", message: "Provisioned accounts for new hire Dana Whitfield.", stepsCompleted: 9, stepsTotal: 9, retryCount: 0 },
];

export const RUN_STATUS_LABEL: Record<RunStatus, string> = {
  success: "Success",
  failed: "Failed",
  running: "Running",
  retrying: "Retrying",
  queued: "Queued",
};

export function runById(id: string): RunEvent | undefined {
  return RUN_EVENTS.find((r) => r.id === id);
}

export function openIncidentCount(): number {
  return RUN_EVENTS.filter((r) => r.status === "failed" || r.status === "retrying").length;
}

export function formatRelativeMinutes(minutesAgo: number): string {
  if (minutesAgo < 60) return `${minutesAgo}m`;
  const hours = Math.floor(minutesAgo / 60);
  const mins = minutesAgo % 60;
  if (hours < 24) return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

export function formatDuration(sec: number | null): string {
  if (sec === null) return "—";
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s === 0 ? `${m}m` : `${m}m ${s}s`;
}

export function clockTimeFor(minutesAgo: number): string {
  const d = new Date(NOW.getTime() - minutesAgo * 60_000);
  return new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "UTC" }).format(d);
}

// ---------------------------------------------------------------------------
// Severity analytics (left panel) — entirely independent of the run feed and
// workflow table above: a period toggle, not a pin or a filter selection.
// ---------------------------------------------------------------------------

export const SEVERITY_ORDER: Severity[] = ["critical", "error", "warning", "info"];

export const SEVERITY_LABEL: Record<Severity, string> = {
  critical: "Critical",
  error: "Error",
  warning: "Warning",
  info: "Info",
};

export const SEVERITY_BAR_CLASS: Record<Severity, string> = {
  critical: "bg-rose-600",
  error: "bg-orange-500",
  warning: "bg-amber-500",
  info: "bg-blue-500",
};

export const SEVERITY_TEXT_CLASS: Record<Severity, string> = {
  critical: "text-rose-700",
  error: "text-orange-700",
  warning: "text-amber-700",
  info: "text-blue-700",
};

interface SeverityCount {
  actual: number;
  target: number;
}

export const PERIOD_LABEL: Record<Period, string> = { today: "Today", "7d": "7 days", "30d": "30 days" };

export const PERIOD_SEVERITY: Record<Period, Record<Severity, SeverityCount>> = {
  today: { critical: { actual: 1, target: 0 }, error: { actual: 4, target: 2 }, warning: { actual: 7, target: 5 }, info: { actual: 15, target: 20 } },
  "7d": { critical: { actual: 3, target: 2 }, error: { actual: 19, target: 14 }, warning: { actual: 41, target: 35 }, info: { actual: 103, target: 120 } },
  "30d": { critical: { actual: 9, target: 8 }, error: { actual: 76, target: 60 }, warning: { actual: 168, target: 150 }, info: { actual: 430, target: 480 } },
};

export const THROUGHPUT_TODAY: number[] = [8, 6, 5, 4, 4, 6, 10, 18, 28, 50, 55, 60, 55, 52, 58, 62, 51, 45, 38, 30, 22, 16, 12, 9];

export const THROUGHPUT_7D: number[] = [588, 634, 701, 560, 622, 677, 704];

export const THROUGHPUT_30D: number[] = Array.from({ length: 30 }, (_, i) => {
  const base = 620 + 80 * Math.sin(i / 4) + 10 * Math.cos(i / 1.7);
  return Math.round(base);
});
THROUGHPUT_30D[THROUGHPUT_30D.length - 1] = totalRunsToday();

export function throughputFor(period: Period): number[] {
  if (period === "today") return THROUGHPUT_TODAY;
  if (period === "7d") return THROUGHPUT_7D;
  return THROUGHPUT_30D;
}

export function throughputLabelsFor(period: Period): string[] {
  if (period === "today") return THROUGHPUT_TODAY.map((_, i) => `${String(i).padStart(2, "0")}:00`);
  if (period === "7d") return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Today"];
  return THROUGHPUT_30D.map((_, i) => `Day ${i + 1}`);
}

export function throughputUnitFor(period: Period): string {
  return period === "today" ? "runs/hour" : "runs/day";
}

export const INT_FORMAT = new Intl.NumberFormat("en-US");
export const PCT_FORMAT = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

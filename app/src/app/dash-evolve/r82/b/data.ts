import type { EndpointRow, StepDef, WizardState } from "./types";

export const BRAND = "Hooksmith";
export const WORKSPACE = "Northfield Ledger";

export const STEPS: StepDef[] = [
  { id: 1, key: "events", title: "Trigger events", short: "Events" },
  { id: 2, key: "destination", title: "Destination", short: "Destination" },
  { id: 3, key: "auth", title: "Authentication", short: "Auth" },
  { id: 4, key: "payload", title: "Payload shape", short: "Payload" },
  { id: 5, key: "retry", title: "Retry policy", short: "Retry" },
  { id: 6, key: "filters", title: "Delivery filters", short: "Filters" },
  { id: 7, key: "review", title: "Review & test", short: "Review" },
  { id: 8, key: "activate", title: "Activate", short: "Activate" },
];

export interface EventDef {
  id: string;
  label: string;
  group: string;
}

export const EVENT_CATALOG: EventDef[] = [
  { id: "payment.created", label: "payment.created", group: "Payments" },
  { id: "payment.succeeded", label: "payment.succeeded", group: "Payments" },
  { id: "payment.failed", label: "payment.failed", group: "Payments" },
  { id: "payment.refunded", label: "payment.refunded", group: "Payments" },
  { id: "subscription.created", label: "subscription.created", group: "Subscriptions" },
  { id: "subscription.canceled", label: "subscription.canceled", group: "Subscriptions" },
  { id: "subscription.renewed", label: "subscription.renewed", group: "Subscriptions" },
  { id: "customer.created", label: "customer.created", group: "Customers" },
  { id: "customer.updated", label: "customer.updated", group: "Customers" },
  { id: "dispute.opened", label: "dispute.opened", group: "Disputes" },
  { id: "dispute.resolved", label: "dispute.resolved", group: "Disputes" },
];

export const EVENT_GROUPS = Array.from(new Set(EVENT_CATALOG.map((e) => e.group)));

export interface FieldDef {
  id: string;
  label: string;
}

export const PAYLOAD_FIELDS: FieldDef[] = [
  { id: "id", label: "Object ID" },
  { id: "amount", label: "Amount" },
  { id: "currency", label: "Currency" },
  { id: "customer", label: "Customer reference" },
  { id: "status", label: "Status" },
  { id: "created_at", label: "Created timestamp" },
  { id: "metadata", label: "Metadata map" },
];

export const DEFAULT_WIZARD_STATE: WizardState = {
  events: ["payment.succeeded"],
  endpointName: "",
  url: "",
  method: "POST",
  contentType: "application/json",
  authMode: "hmac",
  bearerToken: "",
  hmacSecret: "whsec_8f21a0c6e9b347",
  riskAcknowledged: false,
  payloadTemplate: "full",
  customFields: ["id", "amount", "status"],
  maxAttempts: 5,
  backoff: "exponential",
  timeoutSeconds: 30,
  filterCondition: "none",
  filterAmount: "",
  filterStatus: "succeeded",
  activateImmediately: true,
  testSent: false,
};

// Delivery latency benchmark across the workspace, last 14 days — deterministic, milliseconds.
export const LATENCY_SERIES: { day: string; ms: number }[] = [
  { day: "Dec 11", ms: 312 },
  { day: "Dec 12", ms: 298 },
  { day: "Dec 13", ms: 345 },
  { day: "Dec 14", ms: 289 },
  { day: "Dec 15", ms: 301 },
  { day: "Dec 16", ms: 412 },
  { day: "Dec 17", ms: 388 },
  { day: "Dec 18", ms: 276 },
  { day: "Dec 19", ms: 264 },
  { day: "Dec 20", ms: 295 },
  { day: "Dec 21", ms: 331 },
  { day: "Dec 22", ms: 309 },
  { day: "Dec 23", ms: 287 },
  { day: "Dec 24", ms: 268 },
];

export const INITIAL_ENDPOINTS: EndpointRow[] = [
  {
    id: "ep_01",
    name: "Billing sync — Finch ERP",
    url: "https://hooks.finch-erp.example/ingest",
    eventCount: 4,
    status: "active",
    successRate: 99.6,
    lastDelivery: "2m ago",
    lastDeliverySort: 2,
    owner: { name: "Priya Nair", initials: "PN" },
  },
  {
    id: "ep_02",
    name: "Churn alerts — Slack #billing",
    url: "https://hooks.slack.example/t/8841/billing",
    eventCount: 2,
    status: "active",
    successRate: 100,
    lastDelivery: "11m ago",
    lastDeliverySort: 11,
    owner: { name: "Omar Delgado", initials: "OD" },
  },
  {
    id: "ep_03",
    name: "Dispute escalation — Zendesk",
    url: "https://hooks.zendesk.example/webhooks/9a2",
    eventCount: 2,
    status: "failing",
    successRate: 61.2,
    lastDelivery: "34m ago",
    lastDeliverySort: 34,
    owner: { name: "Priya Nair", initials: "PN" },
  },
  {
    id: "ep_04",
    name: "Warehouse mirror — Snowflake loader",
    url: "https://ingest.snowloader.example/v2/events",
    eventCount: 9,
    status: "active",
    successRate: 98.1,
    lastDelivery: "1h ago",
    lastDeliverySort: 60,
    owner: { name: "Jana Kovac", initials: "JK" },
  },
  {
    id: "ep_05",
    name: "Legacy CRM bridge",
    url: "https://legacy-crm.internal.example/hook",
    eventCount: 3,
    status: "paused",
    successRate: 87.4,
    lastDelivery: "2d ago",
    lastDeliverySort: 2880,
    owner: { name: "Omar Delgado", initials: "OD" },
  },
  {
    id: "ep_06",
    name: "Finance warehouse — nightly batch",
    url: "https://batch.finwarehouse.example/intake",
    eventCount: 6,
    status: "active",
    successRate: 99.9,
    lastDelivery: "3h ago",
    lastDeliverySort: 180,
    owner: { name: "Jana Kovac", initials: "JK" },
  },
];

export const NOTIFICATIONS = [
  { id: "n1", text: "Dispute escalation — Zendesk dropped to 61% success over the last hour.", time: "6m ago" },
  { id: "n2", text: "Legacy CRM bridge has been paused for 2 days — review or archive.", time: "1h ago" },
  { id: "n3", text: "Warehouse mirror rotated its signing secret automatically.", time: "5h ago" },
];

export const CURRENT_USER = { initials: "RK", name: "Renata Kowalski", role: "Platform engineer", email: "renata.kowalski@northfield-ledger.example" };

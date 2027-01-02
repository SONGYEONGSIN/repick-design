// Deterministic dummy data for the Backstop trust & safety console.
// No Math.random / Date.now / new Date anywhere — every "relative time"
// and "countdown" string below is a fixed label, not a live computation.

export type DisputeType = "damaged" | "authenticity" | "late-shipment" | "payment-hold";
export type Severity = "critical" | "high" | "medium" | "low";
export type SlaState = "breached" | "at-risk" | "on-track";
export type TicketStatus = "open" | "investigating" | "awaiting-response" | "resolved";

export interface Party {
  name: string;
  role: string;
  photoId: string;
}

export interface Ticket {
  id: string;
  caseNumber: string;
  type: DisputeType;
  severity: Severity;
  slaState: SlaState;
  slaLabel: string;
  openedLabel: string;
  status: TicketStatus;
  escalated: boolean;
  buyer: Party;
  seller: Party;
  amountCents: number;
  orderId: string;
  itemTitle: string;
  summary: string;
}

export const WORKSPACES = ["NA Trust Queue", "EU Trust Queue", "APAC Trust Queue"];

export const TICKETS: Ticket[] = [
  {
    id: "t1",
    caseNumber: "CS-10482",
    type: "authenticity",
    severity: "critical",
    slaState: "breached",
    slaLabel: "Breached 3h 10m ago",
    openedLabel: "Opened 1d ago",
    status: "investigating",
    escalated: true,
    buyer: { name: "Mina Park", role: "Buyer", photoId: "1472099645785-5658abf4ff4e" },
    seller: { name: "Thread & Co.", role: "Seller", photoId: "1438761681033-6461ffad8d80" },
    amountCents: 48000,
    orderId: "ORD-88213",
    itemTitle: "Vintage leather tote, size M",
    summary: "Buyer flagged the serial tag as mismatched against the listing photos. Authentication partner review requested.",
  },
  {
    id: "t2",
    caseNumber: "CS-10479",
    type: "damaged",
    severity: "high",
    slaState: "at-risk",
    slaLabel: "4h 20m left",
    openedLabel: "Opened 6h ago",
    status: "open",
    escalated: false,
    buyer: { name: "Jordan Pike", role: "Buyer", photoId: "1500648767791-00dcc994a43e" },
    seller: { name: "Noelle Sato", role: "Seller", photoId: "1544005313-94ddf0286df2" },
    amountCents: 12500,
    orderId: "ORD-88190",
    itemTitle: "Ceramic table lamp",
    summary: "Buyer reports a cracked base on arrival. Photos uploaded; awaiting carrier damage-report cross-check.",
  },
  {
    id: "t3",
    caseNumber: "CS-10474",
    type: "payment-hold",
    severity: "medium",
    slaState: "on-track",
    slaLabel: "1d 2h left",
    openedLabel: "Opened 9h ago",
    status: "awaiting-response",
    escalated: false,
    buyer: { name: "Alicia Nolan", role: "Buyer", photoId: "1507003211169-0a1dd7228f2d" },
    seller: { name: "Dani Brooks", role: "Seller", photoId: "1527980965255-d3b416303d12" },
    amountCents: 21900,
    orderId: "ORD-88177",
    itemTitle: "Mechanical keyboard, hot-swap",
    summary: "Payout held pending a second ID check after a card-network risk signal on the buyer's original payment.",
  },
  {
    id: "t4",
    caseNumber: "CS-10468",
    type: "late-shipment",
    severity: "low",
    slaState: "on-track",
    slaLabel: "2d 4h left",
    openedLabel: "Opened 1d ago",
    status: "open",
    escalated: false,
    buyer: { name: "Grace Lindqvist", role: "Buyer", photoId: "1544723795-3fb6469f5b39" },
    seller: { name: "Omar Reyes", role: "Seller", photoId: "1534528741775-53994a69daeb" },
    amountCents: 6400,
    orderId: "ORD-88155",
    itemTitle: "Set of 4 enamel mugs",
    summary: "Tracking has not updated in 72 hours. Carrier escalation opened; buyer notified of the delay window.",
  },
  {
    id: "t5",
    caseNumber: "CS-10461",
    type: "authenticity",
    severity: "high",
    slaState: "at-risk",
    slaLabel: "1h 45m left",
    openedLabel: "Opened 11h ago",
    status: "investigating",
    escalated: true,
    buyer: { name: "Priya Chandran", role: "Buyer", photoId: "1506794778202-cad84cf45f1d" },
    seller: { name: "Relic Row", role: "Seller", photoId: "1601412436009-d964bd02edbc" },
    amountCents: 95000,
    orderId: "ORD-88142",
    itemTitle: "Mechanical wristwatch, steel",
    summary: "Movement serial does not match the manufacturer's registry entry supplied by the buyer's watchmaker.",
  },
  {
    id: "t6",
    caseNumber: "CS-10455",
    type: "damaged",
    severity: "medium",
    slaState: "breached",
    slaLabel: "Breached 40m ago",
    openedLabel: "Opened 1d ago",
    status: "investigating",
    escalated: false,
    buyer: { name: "Teo Vasquez", role: "Buyer", photoId: "1472099645785-5658abf4ff4e" },
    seller: { name: "Noelle Sato", role: "Seller", photoId: "1544005313-94ddf0286df2" },
    amountCents: 8900,
    orderId: "ORD-88131",
    itemTitle: "Hand-blown glass vase",
    summary: "Box arrived intact but item shattered in transit per buyer photos. Insurance claim drafted with carrier.",
  },
  {
    id: "t7",
    caseNumber: "CS-10449",
    type: "payment-hold",
    severity: "low",
    slaState: "on-track",
    slaLabel: "3d 1h left",
    openedLabel: "Opened 2d ago",
    status: "awaiting-response",
    escalated: false,
    buyer: { name: "Sana Okafor", role: "Buyer", photoId: "1438761681033-6461ffad8d80" },
    seller: { name: "Dani Brooks", role: "Seller", photoId: "1527980965255-d3b416303d12" },
    amountCents: 15300,
    orderId: "ORD-88109",
    itemTitle: "Wool overcoat, size S",
    summary: "Routine payout hold for a first-time seller account pending bank-detail verification.",
  },
  {
    id: "t8",
    caseNumber: "CS-10441",
    type: "late-shipment",
    severity: "medium",
    slaState: "at-risk",
    slaLabel: "5h 05m left",
    openedLabel: "Opened 1d ago",
    status: "open",
    escalated: false,
    buyer: { name: "Rosa Jiang", role: "Buyer", photoId: "1500648767791-00dcc994a43e" },
    seller: { name: "Omar Reyes", role: "Seller", photoId: "1534528741775-53994a69daeb" },
    amountCents: 9700,
    orderId: "ORD-88097",
    itemTitle: "Pair of brass candlesticks",
    summary: "Seller marked the order shipped but no carrier scan exists yet. Buyer requesting a refund or proof of drop-off.",
  },
  {
    id: "t9",
    caseNumber: "CS-10432",
    type: "damaged",
    severity: "critical",
    slaState: "at-risk",
    slaLabel: "55m left",
    openedLabel: "Opened 4h ago",
    status: "open",
    escalated: true,
    buyer: { name: "Felix Aubert", role: "Buyer", photoId: "1507003211169-0a1dd7228f2d" },
    seller: { name: "Relic Row", role: "Seller", photoId: "1601412436009-d964bd02edbc" },
    amountCents: 64000,
    orderId: "ORD-88082",
    itemTitle: "Mid-century armchair",
    summary: "Structural frame crack reported, buyer requests full refund without return due to shipping cost of the item.",
  },
  {
    id: "t10",
    caseNumber: "CS-10408",
    type: "authenticity",
    severity: "medium",
    slaState: "on-track",
    slaLabel: "1d 8h left",
    openedLabel: "Opened 3d ago",
    status: "resolved",
    escalated: false,
    buyer: { name: "Nadia Brennan", role: "Buyer", photoId: "1544723795-3fb6469f5b39" },
    seller: { name: "Thread & Co.", role: "Seller", photoId: "1438761681033-6461ffad8d80" },
    amountCents: 31000,
    orderId: "ORD-88041",
    itemTitle: "Silk scarf, archive print",
    summary: "Authentication partner confirmed the item as genuine. Case closed with no refund issued.",
  },
  {
    id: "t11",
    caseNumber: "CS-10401",
    type: "payment-hold",
    severity: "high",
    slaState: "on-track",
    slaLabel: "2d 0h left",
    openedLabel: "Opened 2d ago",
    status: "resolved",
    escalated: false,
    buyer: { name: "Louis Marchetti", role: "Buyer", photoId: "1506794778202-cad84cf45f1d" },
    seller: { name: "Dani Brooks", role: "Seller", photoId: "1527980965255-d3b416303d12" },
    amountCents: 52500,
    orderId: "ORD-88017",
    itemTitle: "Road bike frameset",
    summary: "Payout released after the seller completed two-factor bank verification ahead of schedule.",
  },
  {
    id: "t12",
    caseNumber: "CS-10396",
    type: "late-shipment",
    severity: "low",
    slaState: "on-track",
    slaLabel: "4d 2h left",
    openedLabel: "Opened 3d ago",
    status: "resolved",
    escalated: false,
    buyer: { name: "Esme Dufort", role: "Buyer", photoId: "1534528741775-53994a69daeb" },
    seller: { name: "Omar Reyes", role: "Seller", photoId: "1500648767791-00dcc994a43e" },
    amountCents: 4100,
    orderId: "ORD-87988",
    itemTitle: "Woven market basket",
    summary: "Package located at a regional depot and delivered the next morning. Buyer confirmed receipt.",
  },
];

export const DISPUTE_TYPE_ORDER: DisputeType[] = ["damaged", "authenticity", "late-shipment", "payment-hold"];

// 14-day inbound-volume series per dispute type, oldest first. Deterministic
// fixed integers standing in for a daily count — nothing is derived from
// the current date, so the chart renders identically on every load.
export const SPARKLINE_BY_TYPE: Record<DisputeType, number[]> = {
  damaged: [3, 4, 2, 5, 4, 6, 5, 7, 6, 8, 7, 9, 8, 9],
  authenticity: [1, 2, 1, 2, 3, 2, 4, 3, 5, 4, 6, 5, 6, 7],
  "late-shipment": [5, 6, 7, 6, 8, 7, 9, 8, 7, 9, 8, 10, 9, 8],
  "payment-hold": [2, 2, 3, 2, 2, 3, 3, 2, 3, 4, 3, 4, 3, 4],
};

export const SPARKLINE_DAY_LABELS = ["D-13", "D-12", "D-11", "D-10", "D-9", "D-8", "D-7", "D-6", "D-5", "D-4", "D-3", "D-2", "D-1", "Today"];

export interface TimelineEvent {
  timeLabel: string;
  actor: string;
  description: string;
}

export const EVENTS_BY_TICKET: Record<string, TimelineEvent[]> = {
  t1: [
    { timeLabel: "1d ago", actor: "Mina Park (buyer)", description: "Opened case citing a serial-number mismatch against the listing photos." },
    { timeLabel: "19h ago", actor: "Backstop system", description: "Routed to the authentication partner queue; SLA clock started at 24h." },
    { timeLabel: "4h ago", actor: "Jae-won Oh (trust agent)", description: "Requested high-resolution hardware photos from the seller." },
    { timeLabel: "3h 10m ago", actor: "Backstop system", description: "SLA breached — partner response still outstanding." },
  ],
  t2: [
    { timeLabel: "6h ago", actor: "Jordan Pike (buyer)", description: "Filed a damage claim with four photos of the cracked lamp base." },
    { timeLabel: "5h ago", actor: "Backstop system", description: "Matched against carrier scan history; no exception reported in transit." },
  ],
  t5: [
    { timeLabel: "11h ago", actor: "Priya Chandran (buyer)", description: "Submitted a watchmaker's letter disputing the movement serial." },
    { timeLabel: "7h ago", actor: "Relic Row (seller)", description: "Provided the original purchase invoice from 2019." },
    { timeLabel: "2h ago", actor: "Jae-won Oh (trust agent)", description: "Escalated to the authentication partner for a second serial lookup." },
  ],
  t9: [
    { timeLabel: "4h ago", actor: "Felix Aubert (buyer)", description: "Reported a frame crack and requested a no-return refund." },
    { timeLabel: "2h ago", actor: "Backstop system", description: "Flagged as high-value and auto-escalated for senior review." },
  ],
};

export interface RelatedCase {
  caseNumber: string;
  dateLabel: string;
  type: DisputeType;
  amountCents: number;
  outcome: string;
}

export const RELATED_CASES: Record<string, RelatedCase[]> = {
  t1: [
    { caseNumber: "CS-09812", dateLabel: "Mar 2026", type: "authenticity", amountCents: 29000, outcome: "Refunded" },
    { caseNumber: "CS-09340", dateLabel: "Jan 2026", type: "late-shipment", amountCents: 5200, outcome: "Resolved, no refund" },
  ],
  t5: [{ caseNumber: "CS-08991", dateLabel: "Dec 2025", type: "authenticity", amountCents: 71000, outcome: "Refunded" }],
  t6: [
    { caseNumber: "CS-10112", dateLabel: "Nov 2025", type: "damaged", amountCents: 7600, outcome: "Refunded" },
    { caseNumber: "CS-09702", dateLabel: "Sep 2025", type: "damaged", amountCents: 11200, outcome: "Refunded" },
  ],
  t9: [{ caseNumber: "CS-09955", dateLabel: "Feb 2026", type: "damaged", amountCents: 48500, outcome: "Refunded" }],
};

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timeLabel: string;
  read: boolean;
}

export const NOTIFICATIONS: NotificationItem[] = [
  { id: "n1", title: "SLA breached", detail: "CS-10482 passed its 24h authentication window.", timeLabel: "3h ago", read: false },
  { id: "n2", title: "New escalation", detail: "CS-10432 auto-escalated as a high-value damage claim.", timeLabel: "4h ago", read: false },
  { id: "n3", title: "Partner reply", detail: "Authentication partner responded on CS-10408.", timeLabel: "1d ago", read: true },
  { id: "n4", title: "Payout released", detail: "CS-10401 payment hold cleared after verification.", timeLabel: "2d ago", read: true },
];

// Deterministic dummy data for the Vantage vendor-benchmark cockpit.
// No Math.random / Date.now / bare `new Date()` anywhere in this file or any
// file that consumes it — every number below is a fixed literal.

export type EntityId = "nimbus" | "lighthouse" | "fathom";
export type CategoryId = "platform" | "trust" | "experience";
export type AttributeId =
  | "reliability"
  | "latency"
  | "scalability"
  | "security"
  | "compliance"
  | "integrations"
  | "support"
  | "costEfficiency";
export type WeightProfileId = "balanced" | "costConscious" | "enterprise";
export type LineStyle = "solid" | "dashed" | "dotted";
export type MarkerShape = "circle" | "square" | "diamond";

export interface Entity {
  id: EntityId;
  name: string;
  shortName: string;
  initial: string;
  /** Tailwind violet-scale stroke/text/fill tokens — single accent hue family only. */
  accent: string;
  accentSoftBg: string;
  accentBorder: string;
  swatchClass: string;
  strokeClass: string;
  fillClass: string;
  lineStyle: LineStyle;
  marker: MarkerShape;
  /** Weighted score, last 6 quarters, Balanced profile. For sparkline flavor only. */
  history: number[];
}

export const ENTITIES: Entity[] = [
  {
    id: "nimbus",
    name: "Nimbus Cloud",
    shortName: "Nimbus",
    initial: "NC",
    accent: "text-violet-400",
    accentSoftBg: "bg-violet-400/10",
    accentBorder: "border-violet-400/30",
    swatchClass: "bg-violet-400",
    strokeClass: "stroke-violet-400",
    fillClass: "fill-violet-400",
    lineStyle: "solid",
    marker: "circle",
    history: [74, 77, 79, 80, 82, 83],
  },
  {
    id: "lighthouse",
    name: "Lighthouse Ops",
    shortName: "Lighthouse",
    initial: "LO",
    accent: "text-violet-300",
    accentSoftBg: "bg-violet-300/10",
    accentBorder: "border-violet-300/30",
    swatchClass: "bg-violet-300",
    strokeClass: "stroke-violet-300",
    fillClass: "fill-violet-300",
    lineStyle: "dashed",
    marker: "square",
    history: [85, 83, 82, 81, 80, 80],
  },
  {
    id: "fathom",
    name: "Fathom Metrics",
    shortName: "Fathom",
    initial: "FM",
    accent: "text-violet-500",
    accentSoftBg: "bg-violet-500/10",
    accentBorder: "border-violet-500/30",
    swatchClass: "bg-violet-500",
    strokeClass: "stroke-violet-500",
    fillClass: "fill-violet-500",
    lineStyle: "dotted",
    marker: "diamond",
    history: [70, 73, 76, 79, 82, 84],
  },
];

export interface Category {
  id: CategoryId;
  label: string;
}

export const CATEGORIES: Category[] = [
  { id: "platform", label: "Platform" },
  { id: "trust", label: "Trust" },
  { id: "experience", label: "Experience" },
];

export interface Attribute {
  id: AttributeId;
  label: string;
  shortLabel: string;
  category: CategoryId;
  description: string;
  scores: Record<EntityId, number>;
}

export const ATTRIBUTES: Attribute[] = [
  {
    id: "reliability",
    label: "Reliability",
    shortLabel: "Reliability",
    category: "platform",
    description: "Trailing-12mo uptime against contracted SLA, normalized 0-100.",
    scores: { nimbus: 92, lighthouse: 81, fathom: 88 },
  },
  {
    id: "latency",
    label: "Latency",
    shortLabel: "Latency",
    category: "platform",
    description: "P95 response time converted to a normalized responsiveness score.",
    scores: { nimbus: 76, lighthouse: 90, fathom: 68 },
  },
  {
    id: "scalability",
    label: "Scalability",
    shortLabel: "Scalability",
    category: "platform",
    description: "Headroom under 10x traffic burst, from load-test results.",
    scores: { nimbus: 85, lighthouse: 72, fathom: 90 },
  },
  {
    id: "security",
    label: "Security",
    shortLabel: "Security",
    category: "trust",
    description: "Pen-test findings severity and patch cadence, normalized 0-100.",
    scores: { nimbus: 88, lighthouse: 94, fathom: 79 },
  },
  {
    id: "compliance",
    label: "Compliance",
    shortLabel: "Compliance",
    category: "trust",
    description: "Certification coverage (SOC 2, ISO 27001, HIPAA) weighted by scope.",
    scores: { nimbus: 90, lighthouse: 96, fathom: 74 },
  },
  {
    id: "integrations",
    label: "Integrations",
    shortLabel: "Integrations",
    category: "experience",
    description: "Depth of native connectors against our current stack.",
    scores: { nimbus: 82, lighthouse: 65, fathom: 93 },
  },
  {
    id: "support",
    label: "Support",
    shortLabel: "Support",
    category: "experience",
    description: "Median first-response time and resolution satisfaction score.",
    scores: { nimbus: 70, lighthouse: 84, fathom: 88 },
  },
  {
    id: "costEfficiency",
    label: "Cost Efficiency",
    shortLabel: "Cost Eff.",
    category: "experience",
    description: "Total cost of ownership per seat relative to the category median.",
    scores: { nimbus: 78, lighthouse: 60, fathom: 95 },
  },
];

export interface WeightProfile {
  id: WeightProfileId;
  label: string;
  description: string;
  weights: Record<AttributeId, number>;
}

export const WEIGHT_PROFILES: WeightProfile[] = [
  {
    id: "balanced",
    label: "Balanced",
    description: "Every attribute weighted equally — a neutral starting point.",
    weights: {
      reliability: 0.125,
      latency: 0.125,
      scalability: 0.125,
      security: 0.125,
      compliance: 0.125,
      integrations: 0.125,
      support: 0.125,
      costEfficiency: 0.125,
    },
  },
  {
    id: "costConscious",
    label: "Cost-conscious",
    description: "Favors total cost of ownership; everything else shares the rest evenly.",
    weights: {
      reliability: 0.1,
      latency: 0.1,
      scalability: 0.1,
      security: 0.1,
      compliance: 0.1,
      integrations: 0.1,
      support: 0.1,
      costEfficiency: 0.3,
    },
  },
  {
    id: "enterprise",
    label: "Enterprise",
    description: "Favors security, compliance and support for regulated rollouts.",
    weights: {
      reliability: 0.08,
      latency: 0.08,
      scalability: 0.08,
      security: 0.2,
      compliance: 0.2,
      integrations: 0.08,
      support: 0.2,
      costEfficiency: 0.08,
    },
  },
];

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  read: boolean;
  timestamp: string;
}

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "note-1",
    title: "Fathom Metrics renewed SOC 2 Type II",
    detail: "Compliance score updated for the current cycle.",
    read: false,
    timestamp: "2h ago",
  },
  {
    id: "note-2",
    title: "Enterprise profile weights changed",
    detail: "Support weight raised from 12% to 20% by your team.",
    read: false,
    timestamp: "Yesterday",
  },
  {
    id: "note-3",
    title: "Lighthouse Ops support SLA updated",
    detail: "First-response commitment moved to 4 hours.",
    read: true,
    timestamp: "3 days ago",
  },
];

export interface ActivityEntry {
  id: string;
  kind: "weight" | "score" | "support";
  title: string;
  detail: string;
  timestamp: string;
}

export const ACTIVITY_LOG: ActivityEntry[] = [
  {
    id: "activity-1",
    kind: "weight",
    title: "Weighting profile changed to Enterprise",
    detail: "Support weight raised from 12% to 20% by J. Rivera.",
    timestamp: "Yesterday, 4:12 PM",
  },
  {
    id: "activity-2",
    kind: "score",
    title: "Compliance score updated for Fathom Metrics",
    detail: "SOC 2 Type II renewal reflected in the Trust category.",
    timestamp: "2 days ago",
  },
  {
    id: "activity-3",
    kind: "support",
    title: "Support SLA revised for Lighthouse Ops",
    detail: "First-response commitment moved from 6h to 4h.",
    timestamp: "3 days ago",
  },
];

export interface Workspace {
  id: string;
  name: string;
  initial: string;
}

export const WORKSPACES: Workspace[] = [
  { id: "ws-platform", name: "Platform Team", initial: "PT" },
  { id: "ws-procurement", name: "Procurement Guild", initial: "PG" },
];

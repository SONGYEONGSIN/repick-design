// Headwater — multi-touch revenue attribution console.
//
// All figures below are deterministic (no Math.random / Date.now / new Date()). The dataset is
// built so dollar totals reconcile exactly across every join in the flow:
//   Channel -> Campaign -> Stage -> Revenue tier
// Campaign, Stage and Revenue-tier totals are FIXED regardless of attribution model — a model only
// changes how credit for a campaign's fixed value is split across the channels that touched it.
// That mirrors how attribution actually works: the deal's realized/pipeline value doesn't change
// when you change the model, only who gets credit for sourcing it.

export type ChannelId = "paid-search" | "organic-social" | "content-seo" | "partner-referral";
export type StageId = "qualified" | "proposal" | "negotiation" | "closed-won" | "closed-lost";
export type TierId = "enterprise" | "mid-market" | "smb";
export type Model = "first" | "last" | "linear";

export const MODEL_OPTIONS: { id: Model; label: string; hint: string }[] = [
  { id: "first", label: "First-touch", hint: "100% credit to the first touchpoint in the journey" },
  { id: "last", label: "Last-touch", hint: "100% credit to the touchpoint closest to conversion" },
  { id: "linear", label: "Linear", hint: "Credit split evenly across every touchpoint" },
];

export const CHANNEL_ORDER: ChannelId[] = ["paid-search", "organic-social", "content-seo", "partner-referral"];
export const STAGE_ORDER: StageId[] = ["qualified", "proposal", "negotiation", "closed-won", "closed-lost"];
export const TIER_ORDER: TierId[] = ["enterprise", "mid-market", "smb"];

export const CHANNELS: Record<ChannelId, { name: string; iconKey: string; momPct: number; trend: number[] }> = {
  "paid-search": { name: "Paid Search", iconKey: "megaphone", momPct: 6.2, trend: [41, 46, 44, 52, 58, 55, 63] },
  "organic-social": { name: "Organic Social", iconKey: "share2", momPct: -2.4, trend: [38, 36, 39, 35, 33, 34, 31] },
  "content-seo": { name: "Content / SEO", iconKey: "filetext", momPct: 4.1, trend: [29, 31, 30, 34, 36, 35, 38] },
  "partner-referral": { name: "Partner / Referral", iconKey: "handshake", momPct: 9.8, trend: [14, 15, 17, 19, 21, 24, 27] },
};

export const STAGES: Record<StageId, { name: string; iconKey: string }> = {
  qualified: { name: "Qualified", iconKey: "circledot" },
  proposal: { name: "Proposal", iconKey: "filesearch" },
  negotiation: { name: "Negotiation", iconKey: "handshake2" },
  "closed-won": { name: "Closed Won", iconKey: "checkcircle" },
  "closed-lost": { name: "Closed Lost", iconKey: "xcircle" },
};

export const TIERS: Record<TierId, { name: string; iconKey: string; range: string }> = {
  enterprise: { name: "Enterprise", iconKey: "building", range: "$50k+ ACV" },
  "mid-market": { name: "Mid-Market", iconKey: "store", range: "$10k–50k ACV" },
  smb: { name: "SMB", iconKey: "shoppingbag", range: "<$10k ACV" },
};

type Campaign = {
  id: string;
  name: string;
  touches: ChannelId[];
  linear: Partial<Record<ChannelId, number>>;
  stages: Record<StageId, number>;
  total: number;
};

export const CAMPAIGNS: Campaign[] = [
  {
    id: "c1",
    name: "Search: Branded Terms",
    touches: ["paid-search"],
    linear: { "paid-search": 186400 },
    stages: { qualified: 28000, proposal: 32000, negotiation: 41000, "closed-won": 65400, "closed-lost": 20000 },
    total: 186400,
  },
  {
    id: "c2",
    name: "Social: Thought Leadership",
    touches: ["organic-social", "content-seo"],
    linear: { "organic-social": 71450, "content-seo": 71450 },
    stages: { qualified: 22000, proposal: 25000, negotiation: 30000, "closed-won": 48900, "closed-lost": 17000 },
    total: 142900,
  },
  {
    id: "c3",
    name: "Content: Buyer's Guide",
    touches: ["content-seo", "paid-search", "partner-referral"],
    linear: { "content-seo": 70534, "paid-search": 70533, "partner-referral": 70533 },
    stages: { qualified: 35000, proposal: 38000, negotiation: 42000, "closed-won": 71600, "closed-lost": 25000 },
    total: 211600,
  },
  {
    id: "c4",
    name: "Partner: Co-sell Webinar",
    touches: ["partner-referral", "organic-social"],
    linear: { "partner-referral": 49375, "organic-social": 49375 },
    stages: { qualified: 15000, proposal: 18000, negotiation: 20000, "closed-won": 30750, "closed-lost": 15000 },
    total: 98750,
  },
  {
    id: "c5",
    name: "Search: Competitor Terms",
    touches: ["paid-search", "content-seo"],
    linear: { "paid-search": 67150, "content-seo": 67150 },
    stages: { qualified: 20000, proposal: 24000, negotiation: 28000, "closed-won": 42300, "closed-lost": 20000 },
    total: 134300,
  },
  {
    id: "c6",
    name: "Social: Community Launch",
    touches: ["organic-social"],
    linear: { "organic-social": 76850 },
    stages: { qualified: 12000, proposal: 14000, negotiation: 16000, "closed-won": 24850, "closed-lost": 10000 },
    total: 76850,
  },
];

// Stage -> revenue tier is a fixed fact of where each stage's dollar value currently sits. Closed
// Lost has no outgoing edge: it is a genuine terminal leak in the diagram, not a rendering bug.
export const STAGE_TIER_SPLIT: Record<Exclude<StageId, "closed-lost">, Record<TierId, number>> = {
  qualified: { enterprise: 40000, "mid-market": 52000, smb: 40000 },
  proposal: { enterprise: 48000, "mid-market": 61000, smb: 42000 },
  negotiation: { enterprise: 58000, "mid-market": 72000, smb: 47000 },
  "closed-won": { enterprise: 102800, "mid-market": 118000, smb: 63000 },
};

export const GRAND_TOTAL = CAMPAIGNS.reduce((sum, c) => sum + c.total, 0); // 850,800

export function stageTotal(stageId: StageId): number {
  return CAMPAIGNS.reduce((sum, c) => sum + c.stages[stageId], 0);
}

export function tierTotal(tierId: TierId): number {
  return (Object.keys(STAGE_TIER_SPLIT) as (keyof typeof STAGE_TIER_SPLIT)[]).reduce(
    (sum, stageId) => sum + STAGE_TIER_SPLIT[stageId][tierId],
    0,
  );
}

export const CLOSED_WON_TOTAL = stageTotal("closed-won");
export const CLOSED_LOST_TOTAL = stageTotal("closed-lost");
export const WIN_RATE = CLOSED_WON_TOTAL / (CLOSED_WON_TOTAL + CLOSED_LOST_TOTAL);

/** Per-campaign credit to each channel under a given attribution model. Zero entries omitted. */
export function campaignCredit(campaign: Campaign, model: Model): Partial<Record<ChannelId, number>> {
  if (model === "linear") return campaign.linear;
  const channelId = model === "first" ? campaign.touches[0] : campaign.touches[campaign.touches.length - 1];
  return { [channelId]: campaign.total } as Partial<Record<ChannelId, number>>;
}

export function channelCampaignLinks(model: Model): { channelId: ChannelId; campaignId: string; value: number }[] {
  const links: { channelId: ChannelId; campaignId: string; value: number }[] = [];
  for (const campaign of CAMPAIGNS) {
    const credit = campaignCredit(campaign, model);
    for (const channelId of CHANNEL_ORDER) {
      const value = credit[channelId];
      if (value) links.push({ channelId, campaignId: campaign.id, value });
    }
  }
  return links;
}

export function channelTotals(model: Model): Record<ChannelId, number> {
  const totals = { "paid-search": 0, "organic-social": 0, "content-seo": 0, "partner-referral": 0 } as Record<ChannelId, number>;
  for (const link of channelCampaignLinks(model)) totals[link.channelId] += link.value;
  return totals;
}

export function topChannel(model: Model): { id: ChannelId; value: number } {
  const totals = channelTotals(model);
  let best: ChannelId = CHANNEL_ORDER[0];
  for (const id of CHANNEL_ORDER) if (totals[id] > totals[best]) best = id;
  return { id: best, value: totals[best] };
}

export function campaignStageLinks(): { campaignId: string; stageId: StageId; value: number }[] {
  const links: { campaignId: string; stageId: StageId; value: number }[] = [];
  for (const campaign of CAMPAIGNS) {
    for (const stageId of STAGE_ORDER) {
      const value = campaign.stages[stageId];
      if (value) links.push({ campaignId: campaign.id, stageId, value });
    }
  }
  return links;
}

export function stageTierLinks(): { stageId: Exclude<StageId, "closed-lost">; tierId: TierId; value: number }[] {
  const links: { stageId: Exclude<StageId, "closed-lost">; tierId: TierId; value: number }[] = [];
  for (const stageId of Object.keys(STAGE_TIER_SPLIT) as (keyof typeof STAGE_TIER_SPLIT)[]) {
    for (const tierId of TIER_ORDER) {
      const value = STAGE_TIER_SPLIT[stageId][tierId];
      if (value) links.push({ stageId, tierId, value });
    }
  }
  return links;
}

export function campaignName(id: string): string {
  return CAMPAIGNS.find((c) => c.id === id)?.name ?? id;
}

export const usd = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);

export const usdCompact = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }).format(value);

export const pct = (value: number, digits = 1) =>
  new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);

export const BRAND = { name: "Headwater", iconKey: "waves" };

export const WORKSPACES = [
  { id: "ws-main", name: "Northfield Robotics", plan: "Growth plan" },
  { id: "ws-2", name: "Northfield (Sandbox)", plan: "Internal" },
];

export const CURRENT_USER = { name: "Priya Shenoy", role: "RevOps Lead", avatarId: "1580489944761-15a19d654956" };

export const CHANNEL_OWNERS: Record<ChannelId, { name: string; avatarId: string }> = {
  "paid-search": { name: "Jordan Pike", avatarId: "1500648767791-00dcc994a43e" },
  "organic-social": { name: "Mina Ross", avatarId: "1544005313-94ddf0286df2" },
  "content-seo": { name: "Theo Lindqvist", avatarId: "1507003211169-0a1dd7228f2d" },
  "partner-referral": { name: "Ava Chen", avatarId: "1573496359142-b8d87734a5a2" },
};

export const CHANNEL_DEALS: Record<ChannelId, number> = {
  "paid-search": 128,
  "organic-social": 94,
  "content-seo": 101,
  "partner-referral": 52,
};

export type NavItem = { id: string; label: string; iconKey: string; active?: boolean; disabled?: boolean };
export type NavSection = { id: string; title: string; items: NavItem[] };

export const NAV_SECTIONS: NavSection[] = [
  {
    id: "measure",
    title: "Measure",
    items: [
      { id: "overview", label: "Attribution", iconKey: "waves", active: true },
      { id: "pipeline", label: "Pipeline", iconKey: "trendingup" },
      { id: "channels", label: "Channels", iconKey: "layers" },
    ],
  },
  {
    id: "plan",
    title: "Plan",
    items: [
      { id: "budgets", label: "Budgets", iconKey: "wallet" },
      { id: "experiments", label: "Experiments", iconKey: "flaskconical", disabled: true },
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
  { id: "n1", title: "Linear model recomputed", detail: "Q4 attribution snapshot refreshed for all channels.", time: "12m ago" },
  { id: "n2", title: "Partner/Referral up 9.8%", detail: "Month-over-month lift driven by the co-sell webinar.", time: "1h ago" },
  { id: "n3", title: "3 deals moved to Closed Lost", detail: "Search: Competitor Terms cohort.", time: "3h ago" },
];

export type FlowRow = { layer: string; source: string; target: string; value: number; share: number };

export type NodeSummary = {
  id: string;
  label: string;
  columnLabel: string;
  value: number;
  columnTotal: number;
  incoming: { label: string; value: number }[];
  outgoing: { label: string; value: number }[];
};

/** Resolves a node id ("channel:paid-search", "campaign:c3", …) to a self-contained summary used
 *  by the pinned-node panel. Independent of the Sankey's pixel geometry on purpose — this reads
 *  straight from the source data so the panel never needs to import the SVG layout module. */
export function nodeSummary(nodeId: string, model: Model): NodeSummary | null {
  const [kind, raw] = nodeId.split(":");
  const sortDesc = (a: { value: number }, b: { value: number }) => b.value - a.value;

  if (kind === "channel") {
    const id = raw as ChannelId;
    const value = channelTotals(model)[id];
    const outgoing = channelCampaignLinks(model)
      .filter((l) => l.channelId === id)
      .map((l) => ({ label: campaignName(l.campaignId), value: l.value }))
      .sort(sortDesc);
    return { id: nodeId, label: CHANNELS[id].name, columnLabel: "Channel", value, columnTotal: GRAND_TOTAL, incoming: [], outgoing };
  }
  if (kind === "campaign") {
    const campaign = CAMPAIGNS.find((c) => c.id === raw);
    if (!campaign) return null;
    const incoming = channelCampaignLinks(model)
      .filter((l) => l.campaignId === raw)
      .map((l) => ({ label: CHANNELS[l.channelId].name, value: l.value }))
      .sort(sortDesc);
    const outgoing = STAGE_ORDER.map((id) => ({ label: STAGES[id].name, value: campaign.stages[id] }))
      .filter((x) => x.value > 0)
      .sort(sortDesc);
    return { id: nodeId, label: campaign.name, columnLabel: "Campaign", value: campaign.total, columnTotal: GRAND_TOTAL, incoming, outgoing };
  }
  if (kind === "stage") {
    const id = raw as StageId;
    const incoming = campaignStageLinks()
      .filter((l) => l.stageId === id)
      .map((l) => ({ label: campaignName(l.campaignId), value: l.value }))
      .sort(sortDesc);
    const outgoing =
      id === "closed-lost"
        ? []
        : TIER_ORDER.map((tierId) => ({ label: TIERS[tierId].name, value: STAGE_TIER_SPLIT[id][tierId] }))
            .filter((x) => x.value > 0)
            .sort(sortDesc);
    return { id: nodeId, label: STAGES[id].name, columnLabel: "Deal stage", value: stageTotal(id), columnTotal: GRAND_TOTAL, incoming, outgoing };
  }
  if (kind === "tier") {
    const id = raw as TierId;
    const incoming = stageTierLinks()
      .filter((l) => l.tierId === id)
      .map((l) => ({ label: STAGES[l.stageId].name, value: l.value }))
      .sort(sortDesc);
    const columnTotal = TIER_ORDER.reduce((sum, t) => sum + tierTotal(t), 0);
    return { id: nodeId, label: TIERS[id].name, columnLabel: "Revenue tier", value: tierTotal(id), columnTotal, incoming, outgoing: [] };
  }
  return null;
}

export function allFlowRows(model: Model): FlowRow[] {
  const rows: FlowRow[] = [];
  const cTotals = channelTotals(model);
  for (const link of channelCampaignLinks(model)) {
    rows.push({
      layer: "Channel → Campaign",
      source: CHANNELS[link.channelId].name,
      target: campaignName(link.campaignId),
      value: link.value,
      share: link.value / cTotals[link.channelId],
    });
  }
  for (const link of campaignStageLinks()) {
    const campaign = CAMPAIGNS.find((c) => c.id === link.campaignId)!;
    rows.push({
      layer: "Campaign → Stage",
      source: campaign.name,
      target: STAGES[link.stageId].name,
      value: link.value,
      share: link.value / campaign.total,
    });
  }
  for (const link of stageTierLinks()) {
    rows.push({
      layer: "Stage → Revenue tier",
      source: STAGES[link.stageId].name,
      target: TIERS[link.tierId].name,
      value: link.value,
      share: link.value / stageTotal(link.stageId),
    });
  }
  return rows;
}

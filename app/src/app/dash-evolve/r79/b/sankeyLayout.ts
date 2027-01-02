// Pure, deterministic Sankey geometry. No randomness — every coordinate is a function of the
// fixed dataset in data.ts and the active attribution model, and every number is rounded to 2
// decimals before it reaches an SVG attribute.
import {
  CAMPAIGNS,
  CHANNELS,
  CHANNEL_ORDER,
  campaignStageLinks,
  channelCampaignLinks,
  channelTotals,
  GRAND_TOTAL,
  Model,
  STAGES,
  STAGE_ORDER,
  stageTierLinks,
  stageTotal,
  TIERS,
  TIER_ORDER,
  tierTotal,
} from "./data";

export const VIEW_W = 1200;
export const VIEW_H = 700;
export const NODE_W = 140;
export const COL_X = [20, 350, 730, 1040];
export const PLOT_TOP = 92;
export const PLOT_BOTTOM = VIEW_H - 52;
export const NODE_GAP = 10;

export type LaidNode = {
  id: string;
  col: number;
  label: string;
  iconKey: string;
  value: number;
  y0: number;
  y1: number;
};

export type LaidLink = {
  key: string;
  layer: 0 | 1 | 2;
  sourceId: string;
  targetId: string;
  value: number;
  sy0: number;
  sy1: number;
  ty0: number;
  ty1: number;
};

const round2 = (n: number) => Math.round(n * 100) / 100;

function layoutColumn(items: { id: string; label: string; iconKey: string; value: number }[], col: number, scale: number): LaidNode[] {
  let cursor = PLOT_TOP;
  return items.map((item) => {
    const h = Math.max(item.value * scale, 4);
    const node: LaidNode = { id: item.id, col, label: item.label, iconKey: item.iconKey, value: item.value, y0: round2(cursor), y1: round2(cursor + h) };
    cursor = cursor + h + NODE_GAP;
    return node;
  });
}

type RawLink = { layer: 0 | 1 | 2; sourceId: string; targetId: string; value: number; sourceOrder: number; targetOrder: number };

function assignSlices(links: RawLink[], nodePos: Map<string, LaidNode>, scale: number): LaidLink[] {
  const bySource = new Map<string, RawLink[]>();
  const byTarget = new Map<string, RawLink[]>();
  for (const l of links) {
    if (!bySource.has(l.sourceId)) bySource.set(l.sourceId, []);
    bySource.get(l.sourceId)!.push(l);
    if (!byTarget.has(l.targetId)) byTarget.set(l.targetId, []);
    byTarget.get(l.targetId)!.push(l);
  }

  const sy: Map<RawLink, [number, number]> = new Map();
  const ty: Map<RawLink, [number, number]> = new Map();

  for (const [sourceId, group] of bySource) {
    const sorted = [...group].sort((a, b) => a.targetOrder - b.targetOrder);
    let cursor = nodePos.get(sourceId)!.y0;
    for (const l of sorted) {
      const h = l.value * scale;
      sy.set(l, [round2(cursor), round2(cursor + h)]);
      cursor += h;
    }
  }
  for (const [targetId, group] of byTarget) {
    const sorted = [...group].sort((a, b) => a.sourceOrder - b.sourceOrder);
    let cursor = nodePos.get(targetId)!.y0;
    for (const l of sorted) {
      const h = l.value * scale;
      ty.set(l, [round2(cursor), round2(cursor + h)]);
      cursor += h;
    }
  }

  return links.map((l) => ({
    key: `${l.sourceId}__${l.targetId}`,
    layer: l.layer,
    sourceId: l.sourceId,
    targetId: l.targetId,
    value: l.value,
    sy0: sy.get(l)![0],
    sy1: sy.get(l)![1],
    ty0: ty.get(l)![0],
    ty1: ty.get(l)![1],
  }));
}

export function computeSankeyLayout(model: Model): { nodes: LaidNode[]; links: LaidLink[] } {
  const campaignIdx = new Map(CAMPAIGNS.map((c, i) => [c.id, i]));
  const channelIdx = new Map(CHANNEL_ORDER.map((id, i) => [id, i]));
  const stageIdx = new Map(STAGE_ORDER.map((id, i) => [id, i]));
  const tierIdx = new Map(TIER_ORDER.map((id, i) => [id, i]));

  const counts = [CHANNEL_ORDER.length, CAMPAIGNS.length, STAGE_ORDER.length, TIER_ORDER.length];
  const maxCount = Math.max(...counts);
  const plotHeight = PLOT_BOTTOM - PLOT_TOP;
  const scale = (plotHeight - NODE_GAP * (maxCount - 1)) / GRAND_TOTAL;

  const cTotals = channelTotals(model);
  const channelNodes = layoutColumn(
    CHANNEL_ORDER.map((id) => ({ id: `channel:${id}`, label: CHANNELS[id].name, iconKey: CHANNELS[id].iconKey, value: cTotals[id] })),
    0,
    scale,
  );
  const campaignNodes = layoutColumn(
    CAMPAIGNS.map((c) => ({ id: `campaign:${c.id}`, label: c.name, iconKey: "layers", value: c.total })),
    1,
    scale,
  );
  const stageNodes = layoutColumn(
    STAGE_ORDER.map((id) => ({ id: `stage:${id}`, label: STAGES[id].name, iconKey: STAGES[id].iconKey, value: stageTotal(id) })),
    2,
    scale,
  );
  const tierNodes = layoutColumn(
    TIER_ORDER.map((id) => ({ id: `tier:${id}`, label: TIERS[id].name, iconKey: TIERS[id].iconKey, value: tierTotal(id) })),
    3,
    scale,
  );

  const nodes = [...channelNodes, ...campaignNodes, ...stageNodes, ...tierNodes];
  const nodePos = new Map(nodes.map((n) => [n.id, n]));

  const rawLinks: RawLink[] = [
    ...channelCampaignLinks(model).map((l) => ({
      layer: 0 as const,
      sourceId: `channel:${l.channelId}`,
      targetId: `campaign:${l.campaignId}`,
      value: l.value,
      sourceOrder: channelIdx.get(l.channelId)!,
      targetOrder: campaignIdx.get(l.campaignId)!,
    })),
    ...campaignStageLinks().map((l) => ({
      layer: 1 as const,
      sourceId: `campaign:${l.campaignId}`,
      targetId: `stage:${l.stageId}`,
      value: l.value,
      sourceOrder: campaignIdx.get(l.campaignId)!,
      targetOrder: stageIdx.get(l.stageId)!,
    })),
    ...stageTierLinks().map((l) => ({
      layer: 2 as const,
      sourceId: `stage:${l.stageId}`,
      targetId: `tier:${l.tierId}`,
      value: l.value,
      sourceOrder: stageIdx.get(l.stageId)!,
      targetOrder: tierIdx.get(l.tierId)!,
    })),
  ];

  const links = assignSlices(rawLinks, nodePos, scale);
  return { nodes, links };
}

export function ribbonPath(x0: number, sy0: number, sy1: number, x1: number, ty0: number, ty1: number): string {
  const mx = round2((x0 + x1) / 2);
  return `M${round2(x0)},${round2(sy0)} C${mx},${round2(sy0)} ${mx},${round2(ty0)} ${round2(x1)},${round2(ty0)} L${round2(x1)},${round2(ty1)} C${mx},${round2(ty1)} ${mx},${round2(sy1)} ${round2(x0)},${round2(sy1)} Z`;
}

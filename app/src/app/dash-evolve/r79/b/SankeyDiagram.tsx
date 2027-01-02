"use client";

import { Eye, GitBranch, Table2 } from "lucide-react";
import { useMemo, useState } from "react";
import { allFlowRows, campaignName, CHANNELS, FlowRow, Model, STAGES, TIERS, usd } from "./data";
import { computeSankeyLayout, COL_X, NODE_W, ribbonPath, VIEW_H, VIEW_W } from "./sankeyLayout";
import { ACCENT_RING, BORDER, cx, FOCUS, FOCUS_INSET, SURFACE_TINT, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_SECONDARY_TINT, TRANSITION } from "./tokens";
import { SortIcon, Tabs } from "./ui";

export type HoverTarget =
  | { kind: "node"; id: string; label: string; value: number; columnLabel: string }
  | { kind: "link"; sourceLabel: string; targetLabel: string; value: number; layerLabel: string };

const COLUMN_LABELS = ["Channel", "Campaign", "Deal stage", "Revenue tier"];
const LAYER_LABELS = ["Channel → Campaign", "Campaign → Stage", "Stage → Revenue tier"];
const LAYER_DASH = ["none", "3,3", "1,3"];

function nodeLabel(id: string): string {
  const [kind, raw] = id.split(":");
  if (kind === "channel") return CHANNELS[raw as keyof typeof CHANNELS]?.name ?? raw;
  if (kind === "campaign") return campaignName(raw);
  if (kind === "stage") return STAGES[raw as keyof typeof STAGES]?.name ?? raw;
  if (kind === "tier") return TIERS[raw as keyof typeof TIERS]?.name ?? raw;
  return raw;
}

function nodeRadius(col: number, y0: number, y1: number): number {
  if (col === 3) return (y1 - y0) / 2;
  if (col === 0) return 10;
  return 4;
}

type SortKey = "layer" | "source" | "target" | "value" | "share";

export default function SankeyDiagram({
  model,
  pinnedId,
  onPinToggle,
  onHoverChange,
}: {
  model: Model;
  pinnedId: string | null;
  onPinToggle: (nodeId: string) => void;
  onHoverChange: (target: HoverTarget | null) => void;
}) {
  const [view, setView] = useState<"diagram" | "table">("diagram");
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [hoveredLinkKey, setHoveredLinkKey] = useState<string | null>(null);
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "value", dir: "desc" });

  const { nodes, links } = useMemo(() => computeSankeyLayout(model), [model]);

  const pinnedLinkKeys = useMemo(() => {
    if (!pinnedId) return new Set<string>();
    return new Set(links.filter((l) => l.sourceId === pinnedId || l.targetId === pinnedId).map((l) => l.key));
  }, [links, pinnedId]);

  const rows = useMemo(() => allFlowRows(model), [model]);
  const sortedRows = useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sort.key === "value" || sort.key === "share") cmp = a[sort.key] - b[sort.key];
      else cmp = a[sort.key].localeCompare(b[sort.key]);
      return sort.dir === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [rows, sort]);

  function toggleSort(key: SortKey) {
    setSort((prev) => (prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" }));
  }

  function hoverNode(node: { id: string; label: string; value: number; col: number }) {
    setHoveredNodeId(node.id);
    onHoverChange({ kind: "node", id: node.id, label: node.label, value: node.value, columnLabel: COLUMN_LABELS[node.col] });
  }
  function clearNodeHover() {
    setHoveredNodeId(null);
    onHoverChange(null);
  }
  function hoverLink(key: string, sourceId: string, targetId: string, value: number, layer: number) {
    setHoveredLinkKey(key);
    onHoverChange({ kind: "link", sourceLabel: nodeLabel(sourceId), targetLabel: nodeLabel(targetId), value, layerLabel: LAYER_LABELS[layer] });
  }
  function clearLinkHover() {
    setHoveredLinkKey(null);
    onHoverChange(null);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          ariaLabel="Flow view"
          idPrefix="sankey"
          value={view}
          onChange={setView}
          options={[
            { id: "diagram", label: "Flow diagram" },
            { id: "table", label: "Flow data" },
          ]}
        />
        <p className={cx("flex items-center gap-1.5 text-xs font-normal", TEXT_SECONDARY)}>
          {view === "diagram" ? <GitBranch size={13} aria-hidden="true" /> : <Table2 size={13} aria-hidden="true" />}
          {view === "diagram"
            ? "Click a node to pin it. Hover or tab through nodes for detail."
            : "Same data as the diagram — sortable, and fully keyboard-navigable."}
        </p>
      </div>

      {view === "diagram" ? (
        <div id="sankey-panel-diagram" role="tabpanel" aria-labelledby="sankey-tab-diagram" tabIndex={-1}>
          <div className="mt-4 hidden sm:block">
            <svg
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              role="img"
              aria-label={`Sankey diagram of attributed pipeline value flowing from channel to campaign to deal stage to revenue tier, under the ${model}-touch attribution model.`}
              className="w-full"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              {COLUMN_LABELS.map((label, i) => (
                <text key={label} x={COL_X[i] + (i === 3 ? NODE_W : 0)} y={54} textAnchor={i === 3 ? "end" : "start"} className="fill-zinc-500 text-[12px] font-medium uppercase tracking-[0.07em]">
                  {label}
                </text>
              ))}

              {links.map((link) => {
                const isPinned = pinnedLinkKeys.has(link.key);
                const isHovered = hoveredLinkKey === link.key;
                const x0 = COL_X[link.layer] + NODE_W;
                const x1 = COL_X[link.layer + 1];
                const d = ribbonPath(x0, link.sy0, link.sy1, x1, link.ty0, link.ty1);
                const dim = pinnedId !== null && !isPinned && !isHovered;
                return (
                  <path
                    key={link.key}
                    d={d}
                    fill={isHovered || isPinned ? "#0d9488" : "#a1a1aa"}
                    fillOpacity={isHovered ? 0.55 : isPinned ? 0.4 : dim ? 0.08 : 0.22}
                    stroke={isHovered || isPinned ? "#0d9488" : "#d4d4d8"}
                    strokeOpacity={dim ? 0.2 : 0.6}
                    strokeWidth={1}
                    strokeDasharray={LAYER_DASH[link.layer]}
                    className="cursor-pointer transition-[fill-opacity,stroke-opacity] duration-150 ease-out motion-reduce:transition-none"
                    onMouseEnter={() => hoverLink(link.key, link.sourceId, link.targetId, link.value, link.layer)}
                    onMouseLeave={clearLinkHover}
                  />
                );
              })}

              {nodes.map((node) => {
                const isPinned = node.id === pinnedId;
                const isHoveredNode = node.id === hoveredNodeId;
                const dim = pinnedId !== null && !isPinned && !pinnedLinkKeys.has(`${pinnedId}__${node.id}`) && !pinnedLinkKeys.has(`${node.id}__${pinnedId}`);
                const label = nodeLabel(node.id);
                const x = COL_X[node.col];
                const h = node.y1 - node.y0;
                const r = nodeRadius(node.col, node.y0, node.y1);
                const textX = node.col === 3 ? x - 10 : x + NODE_W + 10;
                const anchor = node.col === 3 ? "end" : "start";
                const midY = (node.y0 + node.y1) / 2;

                return (
                  <g key={node.id}>
                    {node.col === 2 ? (
                      <rect x={x} y={node.y0} width={4} height={h} fill={isPinned ? "#0d9488" : "#a1a1aa"} />
                    ) : null}
                    <rect
                      x={node.col === 2 ? x + 5 : x}
                      y={node.y0}
                      width={node.col === 2 ? NODE_W - 5 : NODE_W}
                      height={h}
                      rx={r}
                      fill={isPinned ? "#0d9488" : isHoveredNode ? "#5eead4" : "#d4d4d8"}
                      fillOpacity={dim ? 0.35 : 1}
                      role="button"
                      tabIndex={0}
                      aria-pressed={isPinned}
                      aria-label={`${label}, ${COLUMN_LABELS[node.col]}, ${usd(node.value)}${isPinned ? ", pinned" : ""}`}
                      className="cursor-pointer transition-[fill] duration-150 ease-out motion-reduce:transition-none"
                      style={{ outline: isHoveredNode ? `2px solid ${ACCENT_RING}` : "none", outlineOffset: 2 }}
                      onMouseEnter={() => hoverNode(node)}
                      onMouseLeave={clearNodeHover}
                      onFocus={() => hoverNode(node)}
                      onBlur={clearNodeHover}
                      onClick={() => onPinToggle(node.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onPinToggle(node.id);
                        }
                      }}
                    />
                    {/* Labels stay fully legible even when the node is "dim" (deselected while
                        something else is pinned) — only the shape's fill/stroke opacity carries
                        that de-emphasis, never the text color, so no rendered text ever drops
                        below the zinc-500-on-white contrast floor. */}
                    <text x={textX} y={midY - 3} textAnchor={anchor} className="fill-zinc-800 text-[12px] font-medium">
                      {label}
                    </text>
                    <text x={textX} y={midY + 12} textAnchor={anchor} className="fill-zinc-500 text-[11px] font-normal tabular-nums">
                      {usd(node.value)}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5">
              {LAYER_LABELS.map((label, i) => (
                <span key={label} className={cx("flex items-center gap-1.5 text-[11px] font-normal", TEXT_SECONDARY)}>
                  <svg width={18} height={8} aria-hidden="true">
                    <line x1={0} y1={4} x2={18} y2={4} stroke="#a1a1aa" strokeWidth={2} strokeDasharray={LAYER_DASH[i]} />
                  </svg>
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* Mobile fallback (<640px): the same data as a stacked, tap-to-pin list rather than a
              shrunk illegible diagram — the Sankey still "reflows" at 390px, it just changes shape
              instead of forcing a horizontal scroller. */}
          <div className="mt-4 flex flex-col gap-4 sm:hidden">
            {[0, 1, 2, 3].map((col) => (
              <div key={col}>
                <p className={cx("mb-1.5 text-[11px] font-medium uppercase tracking-[0.07em]", TEXT_SECONDARY_TINT)}>{COLUMN_LABELS[col]}</p>
                <ul className="flex flex-col gap-1">
                  {nodes
                    .filter((n) => n.col === col)
                    .map((node) => {
                      const isPinned = node.id === pinnedId;
                      const label = nodeLabel(node.id);
                      const total = nodes.filter((n) => n.col === col).reduce((s, n) => s + n.value, 0);
                      return (
                        <li key={node.id}>
                          <button
                            type="button"
                            aria-pressed={isPinned}
                            onClick={() => onPinToggle(node.id)}
                            className={cx(
                              "flex min-h-11 w-full items-center gap-2.5 rounded-lg border px-2.5 py-1.5 text-left",
                              BORDER,
                              TRANSITION,
                              FOCUS,
                              isPinned ? "border-teal-600 bg-teal-50" : "hover:bg-zinc-50",
                            )}
                          >
                            <span className="min-w-0 flex-1">
                              <span className={cx("block truncate text-[13px] font-medium", isPinned ? "text-teal-700" : TEXT_PRIMARY)}>{label}</span>
                            </span>
                            <span className={cx("shrink-0 text-xs font-normal tabular-nums", TEXT_SECONDARY)}>{usd(node.value)}</span>
                            <span className={cx("shrink-0 text-[11px] font-normal tabular-nums", TEXT_SECONDARY_TINT)}>{((node.value / total) * 100).toFixed(0)}%</span>
                          </button>
                        </li>
                      );
                    })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div id="sankey-panel-table" role="tabpanel" aria-labelledby="sankey-tab-table" tabIndex={-1} className="mt-4 overflow-hidden rounded-xl border" style={{ borderColor: "#e4e4e7" }}>
          <table className="w-full border-collapse text-sm">
            <caption className="sr-only">
              Every flow in the attribution diagram as source, target and attributed dollar value, under the {model}-touch model.
            </caption>
            <thead>
              <tr className={SURFACE_TINT}>
                {([
                  ["layer", "Layer", "hidden sm:table-cell"],
                  ["source", "Source", ""],
                  ["target", "Target", ""],
                  ["value", "Value", ""],
                  ["share", "Share", "hidden sm:table-cell"],
                ] as [SortKey, string, string][]).map(([key, label, hideCls]) => {
                  const active = sort.key === key;
                  const dir: "asc" | "desc" | false = active ? sort.dir : false;
                  return (
                    <th key={key} scope="col" aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"} className={cx("p-0", hideCls)}>
                      <button
                        type="button"
                        onClick={() => toggleSort(key)}
                        className={cx(
                          "flex min-h-11 w-full items-center gap-1 px-2 py-2 text-left text-[11px] font-medium uppercase tracking-[0.05em] sm:px-3",
                          TEXT_SECONDARY_TINT,
                          TRANSITION,
                          FOCUS_INSET,
                          "hover:text-zinc-900",
                        )}
                      >
                        {label}
                        <SortIcon direction={dir} />
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((row, i) => (
                <FlowTableRow key={`${row.layer}-${row.source}-${row.target}-${i}`} row={row} onHoverChange={onHoverChange} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function FlowTableRow({ row, onHoverChange }: { row: FlowRow; onHoverChange: (t: HoverTarget | null) => void }) {
  function show() {
    onHoverChange({ kind: "link", sourceLabel: row.source, targetLabel: row.target, value: row.value, layerLabel: row.layer });
  }
  function hide() {
    onHoverChange(null);
  }
  return (
    <tr className={cx("border-t", "border-zinc-100", "hover:bg-zinc-50")}>
      <td className="hidden px-3 py-2 text-xs font-normal text-zinc-500 sm:table-cell">
        <span className="block max-w-[150px] truncate">{row.layer}</span>
      </td>
      <td className="px-2 py-2 text-[13px] font-medium text-zinc-900 sm:px-3">
        <span className="block max-w-[76px] truncate sm:max-w-[200px]">{row.source}</span>
      </td>
      <td className="px-2 py-2 text-[13px] font-normal text-zinc-700 sm:px-3">
        <span className="block max-w-[76px] truncate sm:max-w-[200px]">{row.target}</span>
      </td>
      <td className="whitespace-nowrap px-2 py-2 text-right text-[13px] font-medium tabular-nums text-zinc-900 sm:px-3">{usd(row.value)}</td>
      <td className="hidden px-3 py-2 text-right sm:table-cell">
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-normal tabular-nums text-zinc-500">
          {(row.share * 100).toFixed(0)}%
          <button
            type="button"
            onMouseEnter={show}
            onMouseLeave={hide}
            onFocus={show}
            onBlur={hide}
            aria-label={`Preview ${row.source} to ${row.target} flow on the inspector`}
            className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-zinc-500 transition duration-200 ease-out motion-reduce:transition-none hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-600"
          >
            <Eye size={13} aria-hidden="true" />
          </button>
        </span>
      </td>
    </tr>
  );
}

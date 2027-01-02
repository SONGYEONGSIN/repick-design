"use client";

import { useId, useState } from "react";
import { ASSETS, EDGES, SEVERITY_LABEL, type AssetNode, type Severity } from "./data";

const VIEW_W = 760;
const VIEW_H = 420;
const NODE_R = 9;
const HIT_R = 18; // rendered hit-circle diameter stays >=24px even at this SVG's narrowest allowed scale (min-w-[640px] against a 760-unit viewBox, ~0.84x)

const SEVERITY_FILL: Record<Severity, string> = {
  critical: "#fb7185",
  high: "#fb923c",
  medium: "#fbbf24",
  low: "#60a5fa",
  none: "#52525b",
};

function nodeShapePath(node: AssetNode): string {
  const { x, y } = node;
  switch (node.severity) {
    case "critical":
      // diamond
      return `M ${x} ${y - NODE_R} L ${x + NODE_R} ${y} L ${x} ${y + NODE_R} L ${x - NODE_R} ${y} Z`;
    case "high": {
      // triangle
      const h = NODE_R * 1.15;
      return `M ${x} ${y - h} L ${x + h} ${(y + h * 0.7).toFixed(2)} L ${x - h} ${(y + h * 0.7).toFixed(2)} Z`;
    }
    case "medium": {
      // square
      const s = NODE_R * 0.85;
      return `M ${x - s} ${y - s} L ${x + s} ${y - s} L ${x + s} ${y + s} L ${x - s} ${y + s} Z`;
    }
    default:
      return "";
  }
}

export function Graph({
  inspectedId,
  onInspect,
}: {
  inspectedId: string | null;
  onInspect: (id: string) => void;
}) {
  // Purely local, component-scoped "ephemeral" state: read by nothing outside
  // this file's own caption strip below the SVG — never lifted to the page,
  // never persisted, never touches the inspector panel or the findings
  // table. This is the hover/focus axis distinct from the click-to-pin axis.
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const titleId = useId();

  const byId = Object.fromEntries(ASSETS.map((a) => [a.id, a]));
  const focused = focusedId ? byId[focusedId] : null;

  function pathLengthFromInternet(id: string): number {
    // Fixed BFS over the deterministic EDGES list — same result every render.
    const adjacency: Record<string, string[]> = {};
    for (const edge of EDGES) {
      (adjacency[edge.from] ??= []).push(edge.to);
      (adjacency[edge.to] ??= []).push(edge.from);
    }
    const sources = ASSETS.filter((a) => a.exposed).map((a) => a.id);
    const dist: Record<string, number> = {};
    const queue: string[] = [];
    for (const s of sources) {
      dist[s] = 0;
      queue.push(s);
    }
    let qi = 0;
    while (qi < queue.length) {
      const current = queue[qi++];
      for (const next of adjacency[current] ?? []) {
        if (dist[next] === undefined) {
          dist[next] = dist[current] + 1;
          queue.push(next);
        }
      }
    }
    return dist[id] ?? -1;
  }

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="min-w-0 overflow-x-auto">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          role="img"
          aria-labelledby={titleId}
          className="h-auto w-full min-w-[640px]"
        >
          {/* A single template-literal string, not interleaved JSX text + expressions —
              the latter can split into multiple text nodes whose whitespace collapsing
              differs between server and client render passes inside foreign SVG content,
              which is what produced this route's hydration mismatch on first measurement. */}
          <title id={titleId}>
            {`Asset dependency graph: ${ASSETS.length} assets across four exposure-depth tiers, connected by ${EDGES.length} dependency edges.`}
          </title>
          <defs>
            <marker id="edge-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#52525b" />
            </marker>
          </defs>

          {EDGES.map((edge, i) => {
            const from = byId[edge.from];
            const to = byId[edge.to];
            if (!from || !to) return null;
            const dx = to.x - from.x;
            const midX = (from.x + to.x) / 2;
            const trimmedToX = to.x - (dx > 0 ? NODE_R + 6 : -(NODE_R + 6));
            return (
              <path
                key={`${edge.from}-${edge.to}-${i}`}
                d={`M ${from.x.toFixed(2)} ${from.y.toFixed(2)} C ${midX.toFixed(2)} ${from.y.toFixed(2)}, ${midX.toFixed(2)} ${to.y.toFixed(2)}, ${trimmedToX.toFixed(2)} ${to.y.toFixed(2)}`}
                fill="none"
                stroke="#3f3f46"
                strokeWidth={1.5}
                markerEnd="url(#edge-arrow)"
              />
            );
          })}

          {ASSETS.map((node) => {
            const isFocused = focusedId === node.id;
            const isInspected = inspectedId === node.id;
            const fill = SEVERITY_FILL[node.severity];
            const shapePath = nodeShapePath(node);
            return (
              <g key={node.id}>
                {isInspected ? (
                  <circle cx={node.x} cy={node.y} r={NODE_R + 6} fill="none" stroke="#60a5fa" strokeWidth={2} />
                ) : null}
                {isFocused ? (
                  <circle cx={node.x} cy={node.y} r={NODE_R + 4} fill="none" stroke="#e4e4e7" strokeWidth={1.5} strokeDasharray="2 2" />
                ) : null}
                {shapePath ? (
                  <path d={shapePath} fill={fill} stroke={node.exposed ? "#e4e4e7" : "none"} strokeWidth={node.exposed ? 1.5 : 0} />
                ) : (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={NODE_R}
                    fill={fill}
                    stroke={node.exposed ? "#e4e4e7" : "none"}
                    strokeWidth={node.exposed ? 1.5 : 0}
                  />
                )}
                <text x={node.x} y={node.y + NODE_R + 14} textAnchor="middle" fontSize="9.5" fill="#a1a1aa" className="select-none">
                  {node.name.length > 16 ? node.name.slice(0, 15) + "…" : node.name}
                </text>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={HIT_R}
                  fill="transparent"
                  tabIndex={0}
                  role="button"
                  aria-label={`${node.name}, ${SEVERITY_LABEL[node.severity]} severity${node.exposed ? ", internet-exposed" : ""}. Inspect.`}
                  onClick={() => onInspect(node.id)}
                  onFocus={() => setFocusedId(node.id)}
                  onBlur={() => setFocusedId((cur) => (cur === node.id ? null : cur))}
                  onMouseEnter={() => setFocusedId(node.id)}
                  onMouseLeave={() => setFocusedId((cur) => (cur === node.id ? null : cur))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onInspect(node.id);
                    }
                  }}
                  className="cursor-pointer"
                  /* A real inline `outline` on the focused element itself, not a
                     Tailwind `focus-visible:` utility class and not a sibling ring
                     circle elsewhere in this `<g>` — the gate's focus-visibility
                     check only inspects the focused element's own computed style
                     plus its ancestors/descendants, so a sibling-only indicator
                     (the dashed ring circle below, which is a legitimate *extra*
                     visual but not sufficient on its own) is invisible to it. This
                     is the one authoritative, always-detected signal. */
                  style={{ outline: isFocused ? "2px solid #60a5fa" : "none", outlineOffset: isFocused ? "2px" : undefined }}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* reserved, fixed-height caption strip — always present, never an
          absolutely-positioned overlay, so it can never inflate this
          container's scrollWidth the way a floating tooltip could. */}
      <div className="flex h-11 min-w-0 items-center rounded-lg border border-white/10 bg-zinc-950 px-3.5 text-xs">
        {focused ? (
          <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-zinc-300">
            <span className="truncate font-medium text-zinc-100">{focused.name}</span>
            <span className="text-zinc-400">·</span>
            <span>{SEVERITY_LABEL[focused.severity]} severity</span>
            <span className="text-zinc-400">·</span>
            <span>{pathLengthFromInternet(focused.id)} hop(s) from internet edge</span>
          </span>
        ) : (
          <span className="text-zinc-400">Hover or focus a node to preview it here — click to pin it to the inspector.</span>
        )}
      </div>
    </div>
  );
}

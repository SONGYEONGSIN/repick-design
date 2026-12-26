"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";

interface FlowNode {
  id: string;
  title: string;
  detail: string;
  valid: boolean;
}

// Fixed layout grid — four stacked nodes joined by straight connectors. No randomization; every
// coordinate below is a literal so the diagram renders identically on every pass.
const NODE_Y = [16, 76, 136, 196];
const NODE_H = 48;
const NODE_X = 8;
const NODE_W = 240;
const CENTER_X = NODE_X + NODE_W / 2;

export function FlowDiagram({ nodes }: { nodes: [FlowNode, FlowNode, FlowNode, FlowNode] }) {
  return (
    <svg
      viewBox="0 0 256 252"
      role="img"
      aria-label={`Delivery flow: ${nodes.map((n) => `${n.title} — ${n.detail}`).join(", then ")}`}
      className="w-full"
    >
      {NODE_Y.slice(0, 3).map((y, i) => (
        <line
          key={i}
          x1={CENTER_X}
          y1={y + NODE_H}
          x2={CENTER_X}
          y2={NODE_Y[i + 1]}
          stroke="currentColor"
          className="text-white/15"
          strokeWidth={2}
          markerEnd="url(#flow-arrow)"
        />
      ))}
      <defs>
        <marker id="flow-arrow" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" className="fill-white/25" />
        </marker>
      </defs>
      {nodes.map((node, i) => {
        const y = NODE_Y[i];
        return (
          <g key={node.id}>
            <rect
              x={NODE_X}
              y={y}
              width={NODE_W}
              height={NODE_H}
              rx={10}
              className={node.valid ? "fill-zinc-900 stroke-white/15" : "fill-zinc-900 stroke-rose-500/50"}
              strokeWidth={1.5}
            />
            <text x={NODE_X + 14} y={y + 20} className="fill-zinc-50 text-[11px] font-medium" fontFamily="var(--font-sans)">
              {node.title}
            </text>
            <text x={NODE_X + 14} y={y + 36} className="fill-zinc-400 text-[10px]" fontFamily="var(--font-sans)">
              {node.detail.length > 30 ? `${node.detail.slice(0, 29)}…` : node.detail}
            </text>
          </g>
        );
      })}
      {nodes.map((node, i) => {
        const y = NODE_Y[i];
        const Icon = node.valid ? CheckCircle2 : AlertCircle;
        return (
          <foreignObject key={`${node.id}-icon`} x={NODE_X + NODE_W - 28} y={y + 10} width={18} height={18}>
            <Icon
              aria-hidden="true"
              className={node.valid ? "size-[18px] text-emerald-400" : "size-[18px] text-rose-400"}
            />
          </foreignObject>
        );
      })}
    </svg>
  );
}

export type { FlowNode };

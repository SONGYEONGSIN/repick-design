"use client";

import { useId, useState } from "react";
import type { Attribute, Entity } from "../data";
import { round2 } from "../lib/geometry";
import { FOCUS_RING } from "../lib/focus";

// Independently-scoped hover axis, same discipline as RadarChart: `hoveredId`
// is local to this component and read only in this file's tooltip block.
const WIDTH = 760;
const HEIGHT = 320;
const TOP_PAD = 28;
const BOTTOM_PAD = 36;
const PLOT_HEIGHT = HEIGHT - TOP_PAD - BOTTOM_PAD;
const GRID_RATIOS = [0, 0.25, 0.5, 0.75, 1];

export function BarChart({ axes, entities }: { axes: Attribute[]; entities: Entity[] }) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const patternBase = useId();
  const bandWidth = WIDTH / axes.length;
  const groupPad = bandWidth * 0.14;
  const barGap = 3;
  const barWidth = round2((bandWidth - groupPad * 2 - barGap * (entities.length - 1)) / entities.length);

  function patternIdFor(lineStyle: Entity["lineStyle"]) {
    return `${patternBase}-${lineStyle}`;
  }

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Grouped bar comparison across ${axes.length} attributes for ${entities
          .map((e) => e.name)
          .join(", ")}`}
      >
        <defs>
          <pattern id={patternIdFor("dashed")} width={6} height={6} patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
            <rect width={6} height={6} className="fill-violet-300" opacity={0.9} />
            <rect width={6} height={3} className="fill-violet-200" opacity={0.55} />
          </pattern>
          <pattern id={patternIdFor("dotted")} width={6} height={6} patternUnits="userSpaceOnUse">
            <rect width={6} height={6} className="fill-violet-500" opacity={0.9} />
            <circle cx={1.5} cy={1.5} r={1.1} className="fill-violet-200" opacity={0.7} />
            <circle cx={4.5} cy={4.5} r={1.1} className="fill-violet-200" opacity={0.7} />
          </pattern>
        </defs>

        {GRID_RATIOS.map((ratio) => {
          const y = round2(TOP_PAD + PLOT_HEIGHT * (1 - ratio));
          return (
            <line
              key={ratio}
              x1={0}
              y1={y}
              x2={WIDTH}
              y2={y}
              className="stroke-white/10"
              strokeWidth={1}
            />
          );
        })}

        {axes.map((axis, groupIndex) => {
          const groupX = groupIndex * bandWidth + groupPad;
          const isHovered = hoveredId === axis.id;
          return (
            <g key={axis.id}>
              {entities.map((entity, entityIndex) => {
                const value = axis.scores[entity.id];
                const barHeight = round2(PLOT_HEIGHT * (value / 100));
                const x = round2(groupX + entityIndex * (barWidth + barGap));
                const y = round2(TOP_PAD + PLOT_HEIGHT - barHeight);
                const fill =
                  entity.lineStyle === "solid" ? entity.fillClass : undefined;
                return (
                  <g key={entity.id}>
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={Math.max(barHeight, 1.5)}
                      rx={2}
                      className={fill}
                      fill={fill ? undefined : `url(#${patternIdFor(entity.lineStyle)})`}
                    />
                    <text
                      x={round2(x + barWidth / 2)}
                      y={round2(y - 6)}
                      textAnchor="middle"
                      fontSize={10}
                      className={isHovered ? "fill-zinc-50" : "fill-zinc-400"}
                    >
                      {value}
                    </text>
                  </g>
                );
              })}
              <text
                x={round2(groupX + (bandWidth - groupPad * 2) / 2)}
                y={HEIGHT - 14}
                textAnchor="middle"
                fontSize={10.5}
                className={isHovered ? "fill-zinc-50" : "fill-zinc-400"}
              >
                {axis.shortLabel}
              </text>
              <rect
                x={groupIndex * bandWidth}
                y={0}
                width={bandWidth}
                height={HEIGHT}
                fill="transparent"
                tabIndex={0}
                role="img"
                aria-label={`${axis.label}: ${entities
                  .map((e) => `${e.name} ${axis.scores[e.id]}`)
                  .join(", ")}`}
                className={`${FOCUS_RING} cursor-pointer`}
                onMouseEnter={() => setHoveredId(axis.id)}
                onMouseLeave={() => setHoveredId((cur) => (cur === axis.id ? null : cur))}
                onFocus={() => setHoveredId(axis.id)}
                onBlur={() => setHoveredId((cur) => (cur === axis.id ? null : cur))}
              />
            </g>
          );
        })}
      </svg>

      {hoveredId ? (
        <div
          role="tooltip"
          className="pointer-events-none absolute left-1/2 top-2 z-10 w-48 -translate-x-1/2 rounded-lg border border-white/10 bg-zinc-950 p-2.5 text-xs shadow-xl shadow-black/50"
        >
          {(() => {
            const axis = axes.find((a) => a.id === hoveredId);
            if (!axis) return null;
            return (
              <>
                <p className="mb-1.5 font-medium text-zinc-100">{axis.label}</p>
                <ul className="space-y-1">
                  {entities.map((entity) => (
                    <li key={entity.id} className="flex items-center justify-between gap-2 text-zinc-300">
                      <span className="flex items-center gap-1.5 font-normal">
                        <span className={`h-1.5 w-1.5 rounded-full ${entity.swatchClass}`} aria-hidden="true" />
                        {entity.shortName}
                      </span>
                      <span className="font-medium tabular-nums text-zinc-50">{axis.scores[entity.id]}</span>
                    </li>
                  ))}
                </ul>
              </>
            );
          })()}
        </div>
      ) : null}
    </div>
  );
}

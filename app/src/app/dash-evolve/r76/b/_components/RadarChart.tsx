"use client";

import { useState } from "react";
import type { Attribute, Entity } from "../data";
import { axisAngleDeg, buildPolygonPoints, polarPoint, round2 } from "../lib/geometry";
import { ChartMarker } from "./ChartMarker";
import { FOCUS_RING } from "../lib/focus";

// Independently-scoped hover axis: `hoveredAxisId` is local React state owned
// by this component only. It is read exclusively inside this file's own JSX
// (the tooltip block below) — no sibling widget (table, leaderboard, header)
// imports or reads it. The entity-selection and category-filter state that
// decides WHICH axes/entities this component receives come from the parent
// page as props, and are a separate, intentionally wider axis (see page.tsx).
const SIZE = 500;
const CENTER = 250;
const GRID_RADIUS = 138;
const LABEL_RADIUS = 160;
const RINGS = [0.25, 0.5, 0.75, 1];
const DASH: Record<Entity["lineStyle"], string | undefined> = {
  solid: undefined,
  dashed: "9 6",
  dotted: "2.5 5",
};

export function RadarChart({ axes, entities }: { axes: Attribute[]; entities: Entity[] }) {
  const [hoveredAxisId, setHoveredAxisId] = useState<string | null>(null);
  const total = axes.length;
  const outerHitRadius = SIZE / 2 - 1;

  const hoveredAxis = axes.find((a) => a.id === hoveredAxisId) ?? null;
  const hoveredAxisIndex = hoveredAxis ? axes.indexOf(hoveredAxis) : -1;
  const hoveredPoint =
    hoveredAxisIndex >= 0 ? polarPoint(CENTER, CENTER, LABEL_RADIUS, axisAngleDeg(hoveredAxisIndex, total)) : null;

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Radar comparison across ${total} attributes for ${entities.map((e) => e.name).join(", ")}`}
      >
        {/* Grid rings */}
        {RINGS.map((ratio) => (
          <polygon
            key={ratio}
            points={buildPolygonPoints(CENTER, CENTER, GRID_RADIUS, axes.map(() => ratio))}
            fill="none"
            className="stroke-white/10"
            strokeWidth={1}
          />
        ))}
        {/* Spokes */}
        {axes.map((axis, i) => {
          const p = polarPoint(CENTER, CENTER, GRID_RADIUS, axisAngleDeg(i, total));
          return (
            <line
              key={axis.id}
              x1={CENTER}
              y1={CENTER}
              x2={p.x}
              y2={p.y}
              className="stroke-white/10"
              strokeWidth={1}
            />
          );
        })}

        {/* Dataset polygons */}
        {entities.map((entity) => {
          const ratios = axes.map((a) => a.scores[entity.id] / 100);
          const points = buildPolygonPoints(CENTER, CENTER, GRID_RADIUS, ratios);
          return (
            <g key={entity.id}>
              <polygon
                points={points}
                className={`${entity.fillClass} ${entity.strokeClass}`}
                fillOpacity={0.08}
                strokeWidth={2}
                strokeDasharray={DASH[entity.lineStyle]}
                strokeLinejoin="round"
              />
              {axes.map((axis, i) => {
                const r = round2((GRID_RADIUS * axis.scores[entity.id]) / 100);
                const p = polarPoint(CENTER, CENTER, r, axisAngleDeg(i, total));
                return (
                  <ChartMarker
                    key={axis.id}
                    shape={entity.marker}
                    x={p.x}
                    y={p.y}
                    size={3.5}
                    className={entity.fillClass}
                  />
                );
              })}
            </g>
          );
        })}

        {/* Axis labels */}
        {axes.map((axis, i) => {
          const angle = axisAngleDeg(i, total);
          const rad = (angle * Math.PI) / 180;
          const cos = round2(Math.cos(rad));
          const p = polarPoint(CENTER, CENTER, LABEL_RADIUS, angle);
          const anchor = cos > 0.3 ? "start" : cos < -0.3 ? "end" : "middle";
          return (
            <text
              key={axis.id}
              x={p.x}
              y={p.y}
              textAnchor={anchor}
              dominantBaseline="central"
              fontSize={10.5}
              className={hoveredAxisId === axis.id ? "fill-zinc-50" : "fill-zinc-400"}
            >
              {axis.shortLabel}
            </text>
          );
        })}

        {/* Keyboard + pointer accessible hit wedges, one per axis (crosshair) */}
        {axes.map((axis, i) => {
          const angle = axisAngleDeg(i, total);
          const halfGap = 360 / total / 2;
          const a = polarPoint(CENTER, CENTER, outerHitRadius, angle - halfGap);
          const b = polarPoint(CENTER, CENTER, outerHitRadius, angle + halfGap);
          return (
            <path
              key={axis.id}
              d={`M ${CENTER} ${CENTER} L ${a.x} ${a.y} L ${b.x} ${b.y} Z`}
              fill="transparent"
              tabIndex={0}
              role="img"
              aria-label={`${axis.label}: ${entities
                .map((e) => `${e.name} ${axis.scores[e.id]}`)
                .join(", ")}`}
              className={`${FOCUS_RING} cursor-pointer`}
              onMouseEnter={() => setHoveredAxisId(axis.id)}
              onMouseLeave={() => setHoveredAxisId((cur) => (cur === axis.id ? null : cur))}
              onFocus={() => setHoveredAxisId(axis.id)}
              onBlur={() => setHoveredAxisId((cur) => (cur === axis.id ? null : cur))}
            />
          );
        })}
      </svg>

      {hoveredAxis && hoveredPoint ? (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-10 w-44 -translate-x-1/2 rounded-lg border border-white/10 bg-zinc-950 p-2.5 text-xs shadow-xl shadow-black/50"
          style={{
            left: `${round2((hoveredPoint.x / SIZE) * 100)}%`,
            top: `${round2((hoveredPoint.y / SIZE) * 100)}%`,
          }}
        >
          <p className="mb-1.5 font-medium text-zinc-100">{hoveredAxis.label}</p>
          <ul className="space-y-1">
            {entities.map((entity) => (
              <li key={entity.id} className="flex items-center justify-between gap-2 text-zinc-300">
                <span className="flex items-center gap-1.5 font-normal">
                  <span className={`h-1.5 w-1.5 rounded-full ${entity.swatchClass}`} aria-hidden="true" />
                  {entity.shortName}
                </span>
                <span className="font-medium tabular-nums text-zinc-50">
                  {hoveredAxis.scores[entity.id]}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

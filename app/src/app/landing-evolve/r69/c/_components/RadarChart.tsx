"use client";

import { motion, useReducedMotion } from "framer-motion";
import { AXES, type AxisId } from "../lib/data";

const SIZE = 300;
const CENTER = SIZE / 2;
const MAX_RADIUS = 100;
const LABEL_RADIUS = 128;
const RING_LEVELS = [1, 2, 3, 4];

/**
 * Point for one axis at a given value on the 1–4 ladder. Angles and radii are rounded to 2
 * decimal places per the SVG-coordinate rule, computed from first principles each render rather
 * than cached, so the shape always reflects the exact props it was called with.
 */
function point(index: number, total: number, radius: number): { x: number; y: number } {
  const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
  const x = CENTER + radius * Math.cos(angle);
  const y = CENTER + radius * Math.sin(angle);
  return { x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 };
}

function valueToRadius(value: number): number {
  const clamped = Math.min(4, Math.max(0, value));
  return Math.round(((clamped / 4) * MAX_RADIUS) * 100) / 100;
}

function polygonPoints(values: Record<AxisId, number>): string {
  return AXES.map((axis, i) => {
    const { x, y } = point(i, AXES.length, valueToRadius(values[axis.id]));
    return `${x},${y}`;
  }).join(" ");
}

export interface RadarChartProps {
  yourValues: Record<AxisId, number>;
  baselineValues: Record<AxisId, number>;
}

export default function RadarChart({ yourValues, baselineValues }: RadarChartProps) {
  const reduceMotion = useReducedMotion();
  const yourPoints = polygonPoints(yourValues);
  const baselinePoints = polygonPoints(baselineValues);

  return (
    <div className="aspect-square w-full min-w-0">
      {/* viewBox + percentage sizing (no fixed px width/height) so this scales down to any
          column width, including a single stacked column at 390px. */}
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        preserveAspectRatio="xMidYMid meet"
        className="h-auto w-full"
        role="img"
        aria-label="Radar chart comparing your unit's condition grade against the batch average across battery, frame, drivetrain, and electrical."
      >
        {/* Grid rings, 1 per ladder level */}
        {RING_LEVELS.map((level) => (
          <polygon
            key={level}
            points={AXES.map((_, i) => {
              const { x, y } = point(i, AXES.length, (level / 4) * MAX_RADIUS);
              return `${x},${y}`;
            }).join(" ")}
            fill="none"
            stroke="#27272a"
            strokeWidth={1}
          />
        ))}

        {/* Spokes */}
        {AXES.map((axis, i) => {
          const { x, y } = point(i, AXES.length, MAX_RADIUS);
          return (
            <line
              key={axis.id}
              x1={CENTER}
              y1={CENTER}
              x2={x}
              y2={y}
              stroke="#27272a"
              strokeWidth={1}
            />
          );
        })}

        {/* Batch baseline polygon — fixed, dashed */}
        <polygon
          points={baselinePoints}
          fill="none"
          stroke="#a1a1aa"
          strokeWidth={1.5}
          strokeDasharray="4 3"
        />

        {/* Your unit polygon — recomputes with every step, solid, animated nudge on change */}
        <motion.g
          key={yourPoints}
          initial={reduceMotion ? false : { opacity: 0.35 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduceMotion ? 0 : 0.3, ease: "easeOut" }}
        >
          <polygon points={yourPoints} fill="#10b981" fillOpacity={0.22} stroke="#10b981" strokeWidth={2} />
        </motion.g>

        {/* Axis labels — SVG-internal text, exempt from the page's 3-weight count */}
        {AXES.map((axis, i) => {
          const { x, y } = point(i, AXES.length, LABEL_RADIUS);
          return (
            <text
              key={axis.id}
              x={x}
              y={y}
              fill="#a1a1aa"
              fontSize="11"
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {axis.label}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

"use client";

import { useState } from "react";
import type { Department, FiveNumberSummary } from "./data";
import { DEPARTMENT_SPEND, usd } from "./data";
import { FOCUS_RING_INSET } from "./focus";
import { Card } from "./ui";

const W = 480;
const ROW_CENTER = [30, 76];
const BOX_HALF_H = 9;

type HandleKey = "min" | "q1" | "median" | "q3" | "max";
const HANDLE_KEYS: HandleKey[] = ["min", "q1", "median", "q3", "max"];
const HANDLE_LABEL: Record<HandleKey, string> = { min: "Min", q1: "Q1", median: "Median", q3: "Q3", max: "Max" };

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

export default function SpendBoxPlot({
  submitterName,
  submitter,
  department,
}: {
  submitterName: string;
  submitter: FiveNumberSummary;
  department: Department;
}) {
  // Ephemeral, box-plot-local only: lives in a different dominant widget than TrendChart's
  // point-hover state and is never read by (or written from) the queue selection or the chart
  // above — a second, independently-scoped hover/focus inspector.
  const [hovered, setHovered] = useState<{ row: 0 | 1; key: HandleKey } | null>(null);

  const peers = DEPARTMENT_SPEND[department];
  const domainMax = Math.max(submitter.max, peers.max) * 1.08;
  const x = (v: number) => round2((v / domainMax) * W);

  const ratio = submitter.median / peers.median;
  const above = ratio >= 1;

  const rows: Array<{ label: string; stats: FiveNumberSummary; color: string }> = [
    { label: submitterName, stats: submitter, color: "#22d3ee" },
    { label: `${department} peers`, stats: peers, color: "#a1a1aa" },
  ];

  return (
    <Card as="section" aria-labelledby="boxplot-heading">
      <h3 id="boxplot-heading" className="text-sm font-semibold text-zinc-50">
        Spend vs. department peers
      </h3>

      <p className="mt-3 text-sm font-normal text-zinc-300">
        <span style={{ fontFamily: "var(--font-display-mono)" }} className="text-xl font-semibold tabular-nums text-zinc-50">
          {ratio.toFixed(1)}×
        </span>{" "}
        the {department} peer-group median — {submitterName.split(" ")[0]}&apos;s median report is{" "}
        <span className="font-medium text-zinc-100">{usd(submitter.median)}</span> against a department median of{" "}
        <span className="font-medium text-zinc-100">{usd(peers.median)}</span>
        {above ? "." : " (below the peer group)."}
      </p>

      <div className="relative mt-5">
        <svg viewBox={`0 0 ${W} 100`} preserveAspectRatio="none" className="h-24 w-full overflow-visible" role="img" aria-label={`Box plot comparing ${submitterName}'s spend distribution to the ${department} department peer group.`}>
          {rows.map((row, ri) => {
            const cy = ROW_CENTER[ri];
            const s = row.stats;
            return (
              <g key={row.label}>
                <line x1={x(s.min)} x2={x(s.max)} y1={cy} y2={cy} stroke={row.color} strokeOpacity={0.5} strokeWidth={2} />
                <rect
                  x={x(s.q1)}
                  y={cy - BOX_HALF_H}
                  width={Math.max(1, x(s.q3) - x(s.q1))}
                  height={BOX_HALF_H * 2}
                  fill={row.color}
                  fillOpacity={0.22}
                  stroke={row.color}
                  strokeWidth={1.25}
                  rx={2}
                />
                <line x1={x(s.median)} x2={x(s.median)} y1={cy - BOX_HALF_H} y2={cy + BOX_HALF_H} stroke={row.color} strokeWidth={2} />
                {HANDLE_KEYS.map((key) => (
                  <circle
                    key={key}
                    cx={x(s[key])}
                    cy={cy}
                    r={hovered?.row === ri && hovered.key === key ? 5.5 : 3}
                    fill={hovered?.row === ri && hovered.key === key ? "#fff" : row.color}
                    stroke={hovered?.row === ri && hovered.key === key ? row.color : "none"}
                    strokeWidth={hovered?.row === ri && hovered.key === key ? 2 : 0}
                  />
                ))}
              </g>
            );
          })}
        </svg>

        {rows.map((row, ri) => (
          <div
            key={row.label}
            className="absolute inset-x-0 flex"
            style={{ top: `${ROW_CENTER[ri] - 14}%`, height: "28%" }}
          >
            {HANDLE_KEYS.map((key) => {
              const v = row.stats[key];
              const leftPct = (x(v) / W) * 100;
              return (
                <button
                  key={key}
                  type="button"
                  onMouseEnter={() => setHovered({ row: ri as 0 | 1, key })}
                  onFocus={() => setHovered({ row: ri as 0 | 1, key })}
                  onMouseLeave={() => setHovered((h) => (h && h.row === ri && h.key === key ? null : h))}
                  onBlur={() => setHovered((h) => (h && h.row === ri && h.key === key ? null : h))}
                  aria-label={`${row.label}, ${HANDLE_LABEL[key]}: ${usd(v)}`}
                  className={`absolute size-6 -translate-x-1/2 -translate-y-1/2 rounded-full ${FOCUS_RING_INSET}`}
                  style={{ left: `${leftPct}%`, top: "50%" }}
                />
              );
            })}
          </div>
        ))}
      </div>

      <p aria-live="polite" className="mt-1 min-h-5 text-xs font-normal text-zinc-400">
        {hovered
          ? `${rows[hovered.row].label}, ${HANDLE_LABEL[hovered.key]}: ${usd(rows[hovered.row].stats[hovered.key])}`
          : "Hover or focus a marker to read its exact dollar value."}
      </p>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label} className="min-w-0 rounded-lg border border-white/10 bg-white/5 p-3">
            <div className="mb-1.5 flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: row.color }} />
              <span className="truncate text-xs font-medium text-zinc-300">{row.label}</span>
            </div>
            <dl className="grid grid-cols-5 gap-1 text-center">
              {HANDLE_KEYS.map((key) => (
                <div key={key} className="min-w-0">
                  <dt className="text-[10px] font-medium uppercase tracking-wide text-zinc-400">{HANDLE_LABEL[key]}</dt>
                  <dd className="truncate text-xs font-normal tabular-nums text-zinc-200">{usd(row.stats[key])}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </Card>
  );
}

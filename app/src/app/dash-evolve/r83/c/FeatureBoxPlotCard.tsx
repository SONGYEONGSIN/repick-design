"use client";

import { useState } from "react";
import { Pin } from "lucide-react";
import { driftScoreOf, formatDrift, formatValue, severityOf, type Feature } from "./data";
import { BoxPlotMark } from "./BoxPlotMark";
import { FOCUS_RING, SeverityBadge } from "./ui";

/**
 * One grid card. Clicking/activating it PINS the feature — a persistent selection that updates
 * the single detail panel below the grid (visibly marked with a "Pinned" chip and a cyan ring).
 * Hovering or keyboard-focusing any card, pinned or not, additionally shows a purely local,
 * ephemeral tooltip with its exact numbers; that tooltip touches no state outside this card and
 * vanishes the instant the pointer leaves or focus moves on — it never itself pins anything.
 */
export function FeatureBoxPlotCard({
  feature,
  pinned,
  onTogglePin,
}: {
  feature: Feature;
  pinned: boolean;
  onTogglePin: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const showTooltip = hovered || focused;

  const severity = severityOf(feature);
  const score = driftScoreOf(feature);

  return (
    <button
      type="button"
      aria-pressed={pinned}
      onClick={onTogglePin}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      className={`relative flex min-w-0 min-h-44 flex-col gap-2.5 rounded-xl border bg-zinc-900/60 p-3.5 text-left transition-colors duration-150 sm:p-4 ${FOCUS_RING} ${
        pinned ? "border-cyan-400/70 bg-cyan-400/5" : "border-zinc-800 hover:border-zinc-700"
      }`}
    >
      <span className="flex min-w-0 items-start justify-between gap-2">
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-100">{feature.name}</span>
        {pinned ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-cyan-400/50 bg-cyan-400/15 px-2 py-0.5 text-xs font-medium text-cyan-300">
            <Pin className="h-3 w-3 shrink-0" aria-hidden="true" />
            Pinned
          </span>
        ) : null}
      </span>

      <SeverityBadge severity={severity} className="self-start" />

      <span className="relative block">
        <BoxPlotMark baseline={feature.baseline} current={feature.current} severity={severity} />

        {/* Ephemeral, sighted-only tooltip: local to this card, mounted only while hovered or
            keyboard-focused, gone the instant that ends. It never writes to any shared state. */}
        {showTooltip ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-full z-20 mt-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-2 text-xs text-zinc-300 shadow-lg"
          >
            <span className="block font-medium text-zinc-100">Current window</span>
            <span className="block tabular-nums">
              min {formatValue(feature.unit, feature.current.min)} · max {formatValue(feature.unit, feature.current.max)}
            </span>
            <span className="mt-1 block font-medium text-zinc-100">Baseline window</span>
            <span className="block tabular-nums">
              Q1 {formatValue(feature.unit, feature.baseline.q1)} · med {formatValue(feature.unit, feature.baseline.median)} · Q3{" "}
              {formatValue(feature.unit, feature.baseline.q3)}
            </span>
          </span>
        ) : null}
      </span>

      <span className="flex min-w-0 items-baseline justify-between gap-1 text-xs text-zinc-400">
        <span className="min-w-0 truncate tabular-nums">Q1 {formatValue(feature.unit, feature.current.q1)}</span>
        <span className="min-w-0 shrink-0 truncate text-sm font-bold tabular-nums text-zinc-50">
          {formatValue(feature.unit, feature.current.median)}
        </span>
        <span className="min-w-0 truncate tabular-nums">Q3 {formatValue(feature.unit, feature.current.q3)}</span>
      </span>

      <span className="sr-only">
        {feature.name}: current median {formatValue(feature.unit, feature.current.median)}, Q1{" "}
        {formatValue(feature.unit, feature.current.q1)}, Q3 {formatValue(feature.unit, feature.current.q3)}, range{" "}
        {formatValue(feature.unit, feature.current.min)} to {formatValue(feature.unit, feature.current.max)}. Baseline
        median {formatValue(feature.unit, feature.baseline.median)}, Q1 {formatValue(feature.unit, feature.baseline.q1)}, Q3{" "}
        {formatValue(feature.unit, feature.baseline.q3)}. Drift score {formatDrift(score)}. {pinned ? "Pinned." : "Press to pin and open the detail panel."}
      </span>
    </button>
  );
}

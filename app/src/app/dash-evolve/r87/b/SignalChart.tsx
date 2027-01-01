"use client";

import { useState } from "react";
import type { Bucket, Severity } from "./data";
import { SEVERITY_LABEL } from "./data";
import { FOCUS_RING } from "./lib";

/**
 * Hand-written SVG stacked bar chart — 35 bars maximum (well under the
 * ~1000-point threshold for a charting library) and no real-time streaming,
 * so a plain SVG is the right tool.
 *
 * The SVG itself stays non-interactive (no `tabIndex`, no ARIA role) —
 * outline support on raw SVG shapes is inconsistent, and painting a
 * substitute ring as a sibling shape would not register as a real
 * `outline`/`box-shadow` change on the focused element, which is exactly
 * the signature this route's own focus audit checks for. Instead, one real
 * HTML `<button>` per bucket sits on top of the bars, absolutely positioned
 * to match each bar's column, sharing the page's ordinary `FOCUS_RING`
 * (outline-based) treatment. Hover is handled the same way by CSS
 * `:hover`/`:focus-visible` on that button; the crosshair fill and tooltip
 * both key off this component's own local `activeIndex` state.
 *
 * That local state is never lifted to the page. It is one of this page's
 * two independently-scoped reactive axes — the other is the review queue
 * table's own sort/filter state — that stay untouched when a feed item is
 * pinned (see page.tsx header comment for the full fan-out trace).
 */

const SEVERITY_ORDER: Severity[] = ["low", "medium", "high", "critical"];
const SEVERITY_COLOR: Record<Severity, string> = {
  critical: "#fb7185", // rose-400
  high: "#fb923c", // orange-400
  medium: "#fbbf24", // amber-400
  low: "#38bdf8", // sky-400
};

const WIDTH = 640;
const HEIGHT = 220;
const PAD_LEFT = 8;
const PAD_RIGHT = 8;
const PAD_TOP = 28;
const PAD_BOTTOM = 28;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function SignalChart({ buckets, windowLabel }: { buckets: Bucket[]; windowLabel: string }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const plotW = WIDTH - PAD_LEFT - PAD_RIGHT;
  const plotH = HEIGHT - PAD_TOP - PAD_BOTTOM;
  const maxTotal = Math.max(1, ...buckets.map((b) => b.total));
  const gap = 6;
  const barW = round2((plotW - gap * (buckets.length - 1)) / buckets.length);

  const active = activeIndex !== null ? buckets[activeIndex] : null;

  return (
    <div className="min-w-0">
      <div role="group" aria-label="Signal volume by severity" aria-describedby="signal-chart-caption" className="relative">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-auto w-full" aria-hidden="true">
          {/* gridlines — decorative, counts are read from the persistent labels below, not from gridline position */}
          {[0.25, 0.5, 0.75].map((f) => {
            const y = round2(PAD_TOP + plotH * (1 - f));
            return <line key={f} x1={PAD_LEFT} x2={WIDTH - PAD_RIGHT} y1={y} y2={y} stroke="white" strokeOpacity={0.06} strokeWidth={1} />;
          })}

          {buckets.map((bucket, i) => {
            const x = round2(PAD_LEFT + i * (barW + gap));
            let yCursor = round2(PAD_TOP + plotH);
            const segments = SEVERITY_ORDER.map((sev) => {
              const count = bucket.bySeverity[sev];
              const h = round2((count / maxTotal) * plotH);
              const y = round2(yCursor - h);
              yCursor = y;
              return { sev, count, x, y, h };
            });
            const isActive = activeIndex === i;
            const totalY = round2(PAD_TOP + plotH - (bucket.total / maxTotal) * plotH - 6);
            return (
              <g key={bucket.label}>
                {isActive ? (
                  <rect
                    x={round2(x - 1)}
                    y={PAD_TOP - 5}
                    width={round2(barW + 2)}
                    height={round2(plotH + 6)}
                    fill="white"
                    fillOpacity={0.04}
                  />
                ) : null}
                {segments.map(
                  (seg) =>
                    seg.h > 0 && (
                      <rect
                        key={seg.sev}
                        x={seg.x}
                        y={seg.y}
                        width={barW}
                        height={Math.max(seg.h, 1)}
                        fill={SEVERITY_COLOR[seg.sev]}
                        opacity={isActive ? 1 : 0.85}
                      />
                    )
                )}
                {/* persistent total label above every bar — values are legible without hovering */}
                <text x={round2(x + barW / 2)} y={Math.max(totalY, 12)} textAnchor="middle" fontSize="9" fill="#a1a1aa" className="tabular-nums">
                  {bucket.total}
                </text>
                <text x={round2(x + barW / 2)} y={HEIGHT - 10} textAnchor="middle" fontSize="9" fill="#71717a" className="tabular-nums">
                  {bucket.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Real HTML hit targets layered over the bars — one per bucket, each a
            genuine focusable <button> using the page's ordinary outline-based
            FOCUS_RING, matched by position (in %) to the SVG column beneath it. */}
        <div className="absolute inset-0 flex gap-1.5 px-[1.3%]">
          {buckets.map((bucket, i) => (
            <button
              key={bucket.label}
              type="button"
              onMouseEnter={() => setActiveIndex(i)}
              onMouseLeave={() => setActiveIndex((cur) => (cur === i ? null : cur))}
              onFocus={() => setActiveIndex(i)}
              onBlur={() => setActiveIndex((cur) => (cur === i ? null : cur))}
              aria-label={`${bucket.label}: ${bucket.total} signal${bucket.total === 1 ? "" : "s"} — ${SEVERITY_ORDER.map(
                (s) => `${bucket.bySeverity[s]} ${SEVERITY_LABEL[s].toLowerCase()}`
              ).join(", ")}`}
              className={`${FOCUS_RING} h-full flex-1`}
            />
          ))}
        </div>

        {active ? (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute top-0 right-2 rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-xs shadow-lg"
          >
            <p className="font-medium text-zinc-100">{active.label} from now</p>
            <p className="mt-1 font-normal tabular-nums text-zinc-400">
              {active.total} total signal{active.total === 1 ? "" : "s"}
            </p>
            <ul className="mt-1 flex flex-col gap-0.5">
              {SEVERITY_ORDER.slice()
                .reverse()
                .map((sev) => (
                  <li key={sev} className="flex items-center gap-1.5 font-normal tabular-nums text-zinc-300">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: SEVERITY_COLOR[sev] }} />
                    {SEVERITY_LABEL[sev]}: {active.bySeverity[sev]}
                  </li>
                ))}
            </ul>
          </div>
        ) : null}
      </div>

      <p id="signal-chart-caption" className="sr-only">
        Signal volume by severity, {buckets.length} intervals across the {windowLabel.toLowerCase()}. Tab through the chart to hear each
        interval&apos;s exact counts.
      </p>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-normal text-zinc-400" aria-label="Severity legend">
        {SEVERITY_ORDER.slice()
          .reverse()
          .map((sev) => (
            <li key={sev} className="flex items-center gap-1.5">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: SEVERITY_COLOR[sev] }} />
              {SEVERITY_LABEL[sev]}
            </li>
          ))}
      </ul>
    </div>
  );
}

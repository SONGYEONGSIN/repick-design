"use client";

import { useId, useState } from "react";
import { FOCUS_RING } from "./ui";

const CX = 130;
const CY = 118;
const RADIUS = 96;
const STROKE = 16;

function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Point on the gauge's semicircle for a 0–100 value: 0 sits at the left spring, 100 at the right. */
function pointForValue(value: number): { x: number; y: number } {
  const angleDeg = 180 - (Math.max(0, Math.min(100, value)) / 100) * 180;
  const rad = (angleDeg * Math.PI) / 180;
  return { x: r2(CX + RADIUS * Math.cos(rad)), y: r2(CY - RADIUS * Math.sin(rad)) };
}

const TRACK_START = pointForValue(0);
const TRACK_END = pointForValue(100);
const TRACK_PATH = `M ${TRACK_START.x} ${TRACK_START.y} A ${RADIUS} ${RADIUS} 0 1 1 ${TRACK_END.x} ${TRACK_END.y}`;
const FULL_LENGTH = r2(Math.PI * RADIUS); // 180° of a circle's circumference
const THRESHOLD = 75;

interface SubScore {
  key: "usage" | "support" | "renewal";
  label: string;
  value: number;
  weightPct: number;
  description: string;
}

export function HealthGauge({
  score,
  tierLabel,
  usage,
  support,
  renewalReadiness,
}: {
  score: number;
  tierLabel: string;
  usage: number;
  support: number;
  renewalReadiness: number;
}) {
  const uid = useId();
  const [active, setActive] = useState<SubScore["key"] | null>(null);

  const offset = r2(FULL_LENGTH - FULL_LENGTH * (Math.max(0, Math.min(100, score)) / 100));
  const thresholdPoint = pointForValue(THRESHOLD);

  const subScores: SubScore[] = [
    {
      key: "usage",
      label: "Usage",
      value: usage,
      weightPct: 40,
      description: "Weekly active seats and feature adoption relative to this account's own baseline.",
    },
    {
      key: "support",
      label: "Support",
      value: support,
      weightPct: 35,
      description: "Open ticket volume, severity mix, and time-to-resolution over the last 30 days.",
    },
    {
      key: "renewal",
      label: "Renewal readiness",
      value: renewalReadiness,
      weightPct: 25,
      description: "Contract-term progress, procurement engagement, and sponsor contact recency.",
    },
  ];

  let cumulative = 0;
  const segments = subScores.map((s) => {
    const left = cumulative;
    cumulative += s.weightPct;
    return { ...s, left, right: cumulative };
  });
  const activeScore = segments.find((s) => s.key === active) ?? null;

  return (
    <figure className="min-w-0">
      <div className="relative mx-auto w-full max-w-[280px]">
        <svg viewBox="0 0 260 150" className="w-full" role="img" aria-label={`Composite health score ${score} out of 100, ${tierLabel}`}>
          <path d={TRACK_PATH} fill="none" stroke="#e4e4e7" strokeWidth={STROKE} strokeLinecap="round" />
          <path
            d={TRACK_PATH}
            fill="none"
            stroke="#6d28d9"
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={`${FULL_LENGTH} ${FULL_LENGTH}`}
            strokeDashoffset={offset}
          />
          {/* healthy-threshold reference tick at 75 — a bullet-chart target mark, paired with the caption below */}
          <line
            x1={thresholdPoint.x}
            y1={r2(thresholdPoint.y - STROKE / 2 - 5)}
            x2={thresholdPoint.x}
            y2={r2(thresholdPoint.y + STROKE / 2 + 5)}
            stroke="#71717a"
            strokeWidth={2}
            strokeDasharray="2 2"
          />
        </svg>

        <div className="absolute inset-x-0 bottom-[6px] flex flex-col items-center text-center">
          <span
            className="tabular-nums leading-none text-zinc-900"
            style={{ fontFamily: "var(--font-display-grotesk)", fontWeight: 700, fontSize: "44px" }}
          >
            {score}
          </span>
          <span className="mt-0.5 text-[11px] font-medium uppercase tracking-wide text-zinc-500">/ 100 composite</span>
        </div>
      </div>
      <figcaption className="mt-1 text-center text-xs text-zinc-500">
        Healthy threshold is <span className="font-medium text-zinc-700">{THRESHOLD}</span> — this account is {score} ({tierLabel}).
      </figcaption>

      <div className="relative mt-4" onMouseLeave={() => setActive(null)}>
        <div className="flex h-2 w-full gap-px overflow-hidden rounded-full" role="presentation">
          {segments.map((s) => (
            <div key={s.key} className="h-full bg-zinc-100" style={{ width: `${s.weightPct}%` }}>
              <div
                className="h-full rounded-full bg-violet-700 transition-opacity duration-150"
                style={{ width: `${Math.max(0, Math.min(100, s.value))}%`, opacity: active === null || active === s.key ? 1 : 0.35 }}
              />
            </div>
          ))}
        </div>

        <div className="absolute inset-0 flex">
          {segments.map((s) => (
            <button
              key={s.key}
              type="button"
              onMouseEnter={() => setActive(s.key)}
              onFocus={() => setActive(s.key)}
              onBlur={() => setActive(null)}
              aria-describedby={`${uid}-tip`}
              aria-label={`${s.label}: ${s.value} out of 100, weighted ${s.weightPct}% of the composite score. ${s.description}`}
              className={`h-6 -translate-y-2 bg-transparent ${FOCUS_RING}`}
              style={{ width: `${s.weightPct}%` }}
            />
          ))}
        </div>

        {activeScore && (
          <div
            id={`${uid}-tip`}
            role="tooltip"
            className="pointer-events-none absolute left-0 top-0 z-10 whitespace-nowrap rounded-md border border-zinc-200 bg-zinc-900 px-2.5 py-1.5 text-xs text-white shadow-md"
            style={{
              left: `${(activeScore.left + activeScore.weightPct / 2).toFixed(2)}%`,
              transform: "translateX(-50%) translateY(calc(-100% - 10px))",
            }}
          >
            <div className="font-bold tabular-nums">
              {activeScore.label} · {activeScore.value}/100
            </div>
            <div className="max-w-[220px] whitespace-normal text-zinc-300">{activeScore.description}</div>
          </div>
        )}

        <div className="mt-2 flex text-[11px] font-medium text-zinc-600">
          {segments.map((s) => (
            <span key={s.key} className="truncate" style={{ width: `${s.weightPct}%` }}>
              {s.label}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}

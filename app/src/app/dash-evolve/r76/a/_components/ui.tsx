"use client";

import type { ReactNode } from "react";
import { Info, TriangleAlert, OctagonAlert } from "lucide-react";
import type { Level } from "../data";

// ---------------------------------------------------------------------------
// Font-weight discipline: the whole route renders exactly three computed
// weights — font-normal (400) for body copy, font-medium (500) for labels /
// nav / table headers / badges, font-semibold (600) for headlines, the
// wordmark and primary actions. Every text node below carries one of these
// three classes explicitly so Tailwind's 400 preflight default never leaks
// through as an unintended fourth value.
// ---------------------------------------------------------------------------

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-zinc-200 bg-white shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}

const LEVEL_STYLES: Record<Level, { bg: string; text: string; Icon: typeof Info; word: string }> = {
  info: { bg: "bg-zinc-100", text: "text-zinc-700", Icon: Info, word: "Info" },
  warn: { bg: "bg-amber-50", text: "text-amber-700", Icon: TriangleAlert, word: "Warn" },
  error: { bg: "bg-red-50", text: "text-red-700", Icon: OctagonAlert, word: "Error" },
};

export function LevelBadge({ level }: { level: Level }) {
  const { bg, text, Icon, word } = LEVEL_STYLES[level];
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${bg} ${text}`}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {word}
    </span>
  );
}

export function ServiceBadge({ initials, name }: { initials: string; name: string }) {
  return (
    <span className="flex w-full min-w-0 items-center gap-2">
      <span
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-[11px] font-medium text-zinc-700"
        aria-hidden="true"
      >
        {initials}
      </span>
      <span className="min-w-0 flex-1 truncate font-normal text-zinc-700">{name}</span>
    </span>
  );
}

export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  "aria-label": ariaLabel,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  "aria-label": string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="inline-flex items-center gap-0.5 rounded-lg bg-zinc-100 p-0.5"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2 ${
              active
                ? "bg-white text-zinc-900 shadow-sm"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function Tabs<T extends string>({
  value,
  tabs,
  onChange,
}: {
  value: T;
  tabs: { value: T; label: string; panelId: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="tablist" aria-label="View" className="flex items-center gap-1 border-b border-zinc-200">
      {tabs.map((t) => {
        const active = t.value === value;
        return (
          <button
            key={t.value}
            id={`tab-${t.value}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={t.panelId}
            onClick={() => onChange(t.value)}
            className={`relative px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2 ${
              active ? "text-blue-700" : "text-zinc-500 hover:text-zinc-900"
            }`}
          >
            {t.label}
            {active && <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-t bg-blue-600" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}

export function ProgressBar({
  pct,
  tone = "blue",
}: {
  pct: number;
  tone?: "blue" | "red";
}) {
  const clamped = Math.max(0, Math.min(100, pct));
  const fill = tone === "red" ? "bg-red-500" : "bg-blue-500";
  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100"
    >
      <div
        className={`h-full rounded-full ${fill} motion-safe:transition-[width] motion-safe:duration-300`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function Sparkline({ values }: { values: number[] }) {
  const w = 120;
  const h = 32;
  const max = Math.max(1, ...values);
  const min = Math.min(...values);
  const range = Math.max(1, max - min);
  const step = values.length > 1 ? w / (values.length - 1) : w;
  const points = values
    .map((v, i) => {
      const x = Number((i * step).toFixed(2));
      const y = Number((h - ((v - min) / range) * h).toFixed(2));
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="h-8 w-28"
      role="img"
      aria-label={`Trend sparkline across ${values.length} hourly buckets, from ${min} to ${max}`}
    >
      <polyline points={points} fill="none" stroke="#2563eb" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border border-zinc-300 bg-zinc-50 px-1.5 py-0.5 text-[11px] font-medium text-zinc-600">
      {children}
    </kbd>
  );
}

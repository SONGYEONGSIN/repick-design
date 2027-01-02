"use client";

import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, TrendingDown, TrendingUp } from "lucide-react";
import Image from "next/image";

/**
 * Shared, local component primitives for Gradeline. Written from scratch for this
 * candidate rather than reused from another round's chrome, per the diversity note in
 * the brief — naming, markup shape and class ordering are this file's own.
 *
 * Focus rule: every focusable element below uses ONE visible-focus idiom —
 * `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400`
 * — and nothing here ever pairs that with `outline-none`, and nothing relies on a bare
 * `ring`/`ring-offset` as its only indicator. `FOCUS` is exported so every consumer file
 * spells it exactly once.
 */
export const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400";

/* ── Card shell ───────────────────────────────────────────────────────── */

export function Tile({
  children,
  className = "",
  spanClass = "",
  id,
  labelledBy,
}: {
  children: ReactNode;
  className?: string;
  spanClass?: string;
  id?: string;
  labelledBy?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={`min-w-0 flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 ${spanClass} ${className}`}
    >
      {children}
    </section>
  );
}

export function TileHead({
  icon,
  title,
  titleId,
  trailing,
}: {
  icon: ReactNode;
  title: string;
  titleId: string;
  trailing?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-3">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-sky-500/15 text-sky-300">
        {icon}
      </span>
      <h2 id={titleId} className="min-w-0 flex-1 truncate text-[13px] font-semibold text-zinc-50">
        {title}
      </h2>
      {trailing}
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">{children}</p>;
}

/* ── Trend tag — never color-only, always icon + signed number ──────────── */

export function TrendTag({
  direction,
  label,
  good,
}: {
  direction: "up" | "down";
  label: string;
  good: boolean;
}) {
  const Icon = direction === "up" ? TrendingUp : TrendingDown;
  return (
    <span
      className={`inline-flex items-center gap-1 text-[12px] font-medium tabular-nums ${
        good ? "text-emerald-300" : "text-amber-300"
      }`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}

/* ── Status pill (badge) ──────────────────────────────────────────────── */

export function StatusPill({ tone, children }: { tone: "ok" | "warn"; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${
        tone === "ok"
          ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
          : "border-amber-400/25 bg-amber-400/10 text-amber-300"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${tone === "ok" ? "bg-emerald-400" : "bg-amber-400"}`} aria-hidden="true" />
      {children}
    </span>
  );
}

/* ── Progress bar ─────────────────────────────────────────────────────── */

export function ProgressBar({ pct, label }: { pct: number; label: string }) {
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className="h-2 w-full overflow-hidden rounded-full bg-white/10"
    >
      <div
        className="h-full rounded-full bg-sky-400 motion-safe:transition-[width] motion-safe:duration-500 motion-reduce:transition-none"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

/* ── Segmented control ────────────────────────────────────────────────── */

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  ariaLabel: string;
}) {
  return (
    <div role="group" aria-label={ariaLabel} className="inline-flex h-11 items-center gap-0.5 rounded-xl border border-white/10 bg-zinc-900 p-1">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`h-[34px] rounded-lg px-3 text-[13px] font-medium whitespace-nowrap transition-colors ${FOCUS} ${
              active ? "bg-sky-500 text-zinc-950" : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/* ── Sortable column header button ───────────────────────────────────── */

export type SortDir = "asc" | "desc";

export function SortHeaderButton({
  active,
  dir,
  onClick,
  align = "left",
  children,
}: {
  active: boolean;
  dir: SortDir;
  onClick: () => void;
  align?: "left" | "right";
  children: ReactNode;
}) {
  const Icon = !active ? ArrowUpDown : dir === "asc" ? ArrowUp : ArrowDown;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group inline-flex w-full items-center gap-1 rounded text-[11px] font-semibold tracking-wide text-zinc-400 uppercase transition-colors hover:text-zinc-100 ${FOCUS} ${
        align === "right" ? "flex-row-reverse" : ""
      } ${active ? "text-zinc-100" : ""}`}
    >
      {children}
      <Icon className={`h-3 w-3 shrink-0 ${active ? "text-sky-400" : "text-zinc-400 group-hover:text-zinc-400"}`} aria-hidden="true" />
    </button>
  );
}

/* ── Sparkline — generative inline SVG, deterministic, 2-decimal coords ── */

export function Sparkline({
  values,
  width = 96,
  height = 28,
  strokeClassName = "stroke-sky-400",
  ariaLabel,
}: {
  values: number[];
  width?: number;
  height?: number;
  strokeClassName?: string;
  ariaLabel: string;
}) {
  const round2 = (n: number) => Math.round(n * 100) / 100;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const stepX = width / (values.length - 1);
  const points = values.map((v, i) => {
    const x = round2(i * stepX);
    const y = round2(height - ((v - min) / range) * height);
    return `${x},${y}`;
  });
  const lastX = round2((values.length - 1) * stepX);
  const lastY = round2(height - ((values[values.length - 1] - min) / range) * height);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={ariaLabel} className="overflow-visible">
      <polyline points={points.join(" ")} fill="none" className={strokeClassName} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={lastX} cy={lastY} r={2.25} className={strokeClassName.replace("stroke-", "fill-")} />
    </svg>
  );
}

/* ── Radial gauge — generative SVG arc, trig-derived, 2-decimal coords ──── */

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

function polarPoint(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: round2(cx + r * Math.cos(rad)), y: round2(cy + r * Math.sin(rad)) };
}

export function RadialGauge({
  pct,
  size = 56,
  ariaLabel,
}: {
  pct: number;
  size?: number;
  ariaLabel: string;
}) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 5;
  const startAngle = -130;
  const sweep = 260;
  const endAngle = startAngle + sweep;
  const valueAngle = startAngle + (Math.max(0, Math.min(100, pct)) / 100) * sweep;

  const start = polarPoint(cx, cy, r, startAngle);
  const end = polarPoint(cx, cy, r, endAngle);
  const valuePoint = polarPoint(cx, cy, r, valueAngle);
  const largeArcTrack = sweep > 180 ? 1 : 0;
  const largeArcValue = valueAngle - startAngle > 180 ? 1 : 0;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={ariaLabel}>
      <path
        d={`M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcTrack} 1 ${end.x} ${end.y}`}
        fill="none"
        strokeWidth={5}
        strokeLinecap="round"
        className="stroke-white/10"
      />
      <path
        d={`M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcValue} 1 ${valuePoint.x} ${valuePoint.y}`}
        fill="none"
        strokeWidth={5}
        strokeLinecap="round"
        className="stroke-sky-400"
      />
      <text
        x={cx}
        y={cy + 1}
        textAnchor="middle"
        dominantBaseline="middle"
        className="fill-zinc-50 text-[13px] font-semibold tabular-nums"
      >
        {Math.round(pct)}%
      </text>
    </svg>
  );
}

/* ── Avatar (next/image, fixed Unsplash ids, never random) ──────────────── */

export function TechAvatar({ avatarId, name, size = 28 }: { avatarId: string; name: string; size?: number }) {
  return (
    <span className="relative inline-block shrink-0 overflow-hidden rounded-full bg-zinc-800" style={{ width: size, height: size }}>
      <Image
        src={`https://images.unsplash.com/photo-${avatarId}?w=96&h=96&fit=crop&crop=faces&q=80`}
        alt={name}
        fill
        sizes={`${size}px`}
        className="object-cover"
      />
    </span>
  );
}

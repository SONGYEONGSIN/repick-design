"use client";

import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Clock, Loader2, RotateCw } from "lucide-react";
import { FOCUS_RING } from "./focus";
import type { RunStatus, WorkflowStatus } from "./data";

/**
 * Font-weight budget for this whole route is exactly three rendered weights: 400 (body copy,
 * table cells, captions, feed messages), 500 (labels, nav, buttons, badges, tab/segmented-control
 * text) and 600 (headings, headline numbers, the wordmark). 700/`font-bold` never appears, and
 * every element browsers bold by default (`<th>`) carries an explicit weight override instead.
 */

export const ACCENT_SOLID = "bg-blue-600 hover:bg-blue-700 text-white";

export function Card({
  children,
  className = "",
  padded = true,
  id,
  as: Tag = "div",
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
  id?: string;
  as?: "div" | "section";
  "aria-label"?: string;
  "aria-labelledby"?: string;
}) {
  return (
    <Tag
      id={id}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      className={`min-w-0 rounded-2xl border border-zinc-200 bg-white shadow-sm ${padded ? "p-4 sm:p-5" : ""} ${className}`}
    >
      {children}
    </Tag>
  );
}

const RUN_STATUS_STYLE: Record<RunStatus, { text: string; bg: string; border: string; icon: typeof CheckCircle2; spin?: boolean }> = {
  success: { text: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200", icon: CheckCircle2 },
  failed: { text: "text-rose-700", bg: "bg-rose-50", border: "border-rose-200", icon: AlertTriangle },
  running: { text: "text-blue-700", bg: "bg-blue-50", border: "border-blue-200", icon: Loader2, spin: true },
  retrying: { text: "text-amber-700", bg: "bg-amber-50", border: "border-amber-200", icon: RotateCw },
  queued: { text: "text-zinc-600", bg: "bg-zinc-100", border: "border-zinc-200", icon: Clock },
};

export function RunStatusBadge({ status, label }: { status: RunStatus; label: string }) {
  const s = RUN_STATUS_STYLE[status];
  const Icon = s.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium ${s.text} ${s.bg} ${s.border}`}
    >
      <Icon aria-hidden="true" className={`size-3 shrink-0 ${s.spin ? "motion-safe:animate-spin" : ""}`} />
      {label}
    </span>
  );
}

const WORKFLOW_STATUS_STYLE: Record<WorkflowStatus, { text: string; bg: string; border: string; dashed?: boolean }> = {
  active: { text: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200" },
  degraded: { text: "text-amber-700", bg: "bg-amber-50", border: "border-amber-200", dashed: true },
  paused: { text: "text-zinc-600", bg: "bg-zinc-100", border: "border-zinc-200", dashed: true },
};

export function WorkflowStatusBadge({ status, label }: { status: WorkflowStatus; label: string }) {
  const s = WORKFLOW_STATUS_STYLE[status];
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium ${s.text} ${s.bg} ${
        s.dashed ? "border-dashed" : ""
      } ${s.border}`}
    >
      {label}
    </span>
  );
}

export function ProgressBar({ value, label, tone = "bg-blue-600" }: { value: number; label: string; tone?: string }) {
  const safe = Math.min(100, Math.max(0, value));
  return (
    <div role="img" aria-label={label} className="h-1.5 w-full min-w-0 overflow-hidden rounded-full bg-zinc-100">
      <div className={`h-full rounded-full ${tone}`} style={{ width: `${safe}%` }} />
    </div>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex min-w-0 flex-wrap items-center gap-0.5 rounded-full border border-zinc-200 bg-zinc-100 p-1">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`${FOCUS_RING} flex h-7 items-center whitespace-nowrap rounded-full px-3 text-xs font-medium transition-colors motion-reduce:transition-none ${
              active ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function Avatar({ name, size = 20 }: { name: string; size?: number }) {
  // A generative initials avatar (no raw image tag, no stock photography) — appropriate for a
  // B2B automation console where "whose run is this" matters more than a portrait.
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: Math.max(9, size * 0.4) }}
      className="flex shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700"
    >
      {initials}
    </span>
  );
}

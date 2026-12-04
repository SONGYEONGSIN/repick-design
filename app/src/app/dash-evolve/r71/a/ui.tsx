"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { ReactNode } from "react";
import type { Category, Severity, Status } from "./data";

export const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-700";

export function Card({
  children,
  className = "",
  padded = true,
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border border-zinc-200 bg-white shadow-sm ${padded ? "p-5" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

const SEVERITY_TONE: Record<Severity, string> = {
  critical: "bg-rose-50 text-rose-700 ring-rose-200",
  high: "bg-amber-50 text-amber-700 ring-amber-200",
  medium: "bg-sky-50 text-sky-700 ring-sky-200",
  low: "bg-zinc-100 text-zinc-600 ring-zinc-200",
};

const SEVERITY_DOT: Record<Severity, string> = {
  critical: "bg-rose-600",
  high: "bg-amber-600",
  medium: "bg-sky-600",
  low: "bg-zinc-500",
};

export function SeverityBadge({ severity, label }: { severity: Severity; label: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${SEVERITY_TONE[severity]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${SEVERITY_DOT[severity]}`} aria-hidden="true" />
      {label}
    </span>
  );
}

const STATUS_TONE: Record<Status, string> = {
  open: "bg-blue-50 text-blue-700 ring-blue-200",
  in_review: "bg-violet-50 text-violet-700 ring-violet-200",
  escalated: "bg-rose-50 text-rose-700 ring-rose-300 font-semibold",
  resolved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  snoozed: "bg-zinc-100 text-zinc-600 ring-zinc-200",
};

export function StatusBadge({ status, label }: { status: Status; label: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS_TONE[status]}`}
    >
      {label}
    </span>
  );
}

const CATEGORY_TONE: Record<Category, string> = {
  chargeback: "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200",
  kyc: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  account_hold: "bg-orange-50 text-orange-700 ring-orange-200",
  fraud_signal: "bg-rose-50 text-rose-700 ring-rose-200",
  support_escalation: "bg-teal-50 text-teal-700 ring-teal-200",
};

export function CategoryBadge({ category, label }: { category: Category; label: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${CATEGORY_TONE[category]}`}
    >
      {label}
    </span>
  );
}

// Deterministic (no Math.random) generated avatar: a fixed dark swatch, chosen by a stable
// string hash of `seed`, with the person's initials in white — no external image host involved,
// so there is never an unrelated photo subject behind someone's name.
const AVATAR_SWATCHES = [
  "#0f766e", // teal-700
  "#4338ca", // indigo-700
  "#be123c", // rose-700
  "#b45309", // amber-700
  "#0369a1", // sky-700
  "#7e22ce", // purple-700
  "#15803d", // green-700
  "#a21caf", // fuchsia-700
];

function hashSeed(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function initialsOf(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function Avatar({
  seed,
  name,
  size = 28,
}: {
  seed: string;
  name: string;
  size?: number;
}) {
  const swatch = AVATAR_SWATCHES[hashSeed(seed) % AVATAR_SWATCHES.length];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role="img"
      aria-label={name}
      className="shrink-0 rounded-full ring-1 ring-zinc-200"
    >
      <rect width="40" height="40" rx="20" fill={swatch} />
      <text
        x="20"
        y="21"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="16"
        fontWeight="600"
        fontFamily="var(--font-sans)"
        fill="#ffffff"
      >
        {initialsOf(name)}
      </text>
    </svg>
  );
}

export function IconButton({
  label,
  onClick,
  children,
  active = false,
  className = "",
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  active?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`flex h-11 w-11 items-center justify-center rounded-lg border transition-colors motion-reduce:transition-none ${
        active
          ? "border-teal-200 bg-teal-50 text-teal-700"
          : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
      } ${FOCUS_RING} ${className}`}
    >
      {children}
    </button>
  );
}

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
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex items-center gap-0.5 rounded-lg bg-zinc-100 p-1"
    >
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(opt.value)}
            className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
              isActive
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

export function CapacityBar({ pct, tone = "teal" }: { pct: number; tone?: "teal" | "amber" | "rose" }) {
  const clamped = Math.min(100, pct);
  const overflow = Math.max(0, Math.min(40, pct - 100));
  const barTone =
    tone === "rose" ? "bg-rose-600" : tone === "amber" ? "bg-amber-500" : "bg-teal-600";
  return (
    <div className="relative h-2 w-full overflow-hidden rounded-full bg-zinc-100" aria-hidden="true">
      <div className={`absolute inset-y-0 left-0 rounded-full ${barTone}`} style={{ width: `${clamped}%` }} />
      {overflow > 0 && (
        <div
          className="absolute inset-y-0 rounded-r-full bg-[repeating-linear-gradient(135deg,#be123c_0,#be123c_3px,transparent_3px,transparent_6px)]"
          style={{ left: `${100 - overflow}%`, right: 0 }}
        />
      )}
    </div>
  );
}

export function SortIcon({ direction }: { direction: "asc" | "desc" | "none" }) {
  if (direction === "asc") return <ArrowUpIcon />;
  if (direction === "desc") return <ArrowDownIcon />;
  return <ArrowUpDownIcon />;
}

function ArrowUpIcon() {
  return <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />;
}
function ArrowDownIcon() {
  return <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />;
}
function ArrowUpDownIcon() {
  return <ArrowUpDown className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />;
}

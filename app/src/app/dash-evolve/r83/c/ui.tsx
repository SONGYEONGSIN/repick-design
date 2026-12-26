"use client";

import type { ButtonHTMLAttributes, HTMLAttributes, KeyboardEvent, ReactNode } from "react";
import { useRef } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2 } from "lucide-react";
import type { Severity } from "./data";
import { SEVERITY_LABEL } from "./data";

/**
 * Real `outline`, never `outline-none` first and never ring-only — a v3-style `ring` +
 * `ring-offset` pair is fully transparent under this project's Tailwind v4, so every focusable
 * element here paints a visible 2px cyan outline with its own offset instead.
 */
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400";

export function Card({ className = "", children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-xl border border-zinc-800 bg-zinc-900/60 shadow-sm ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-800 p-4 sm:p-5">
      <div className="min-w-0">
        <h2 className="truncate text-sm font-medium text-zinc-100">{title}</h2>
        {subtitle ? <p className="mt-0.5 text-xs text-zinc-400">{subtitle}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

const SEVERITY_ICON: Record<Severity, typeof CheckCircle2> = {
  stable: CheckCircle2,
  watch: AlertCircle,
  drift: AlertTriangle,
};

const SEVERITY_TONE: Record<Severity, string> = {
  stable: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  watch: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  drift: "border-rose-500/30 bg-rose-500/10 text-rose-300",
};

/** Severity is always paired with a visible icon + word — never a bare color dot. */
export function SeverityBadge({ severity, className = "" }: { severity: Severity; className?: string }) {
  const Icon = SEVERITY_ICON[severity];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium leading-5 ${SEVERITY_TONE[severity]} ${className}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      {SEVERITY_LABEL[severity]}
    </span>
  );
}

export function IconButton({ className = "", children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 transition-colors duration-150 hover:bg-zinc-800 hover:text-zinc-100 ${FOCUS_RING} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function PrimaryButton({ className = "", children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`inline-flex h-11 items-center gap-2 rounded-lg bg-cyan-400 px-4 text-sm font-medium text-zinc-950 transition-colors duration-150 hover:bg-cyan-300 ${FOCUS_RING} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({ className = "", children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`inline-flex h-11 items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-4 text-sm font-medium text-zinc-300 transition-colors duration-150 hover:bg-zinc-800 hover:text-zinc-100 ${FOCUS_RING} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export interface SegmentedOption {
  value: string;
  label: string;
}

/** Segmented control on a muted zinc-800 track — inactive labels clear the zinc-400 text floor. */
export function SegmentedControl({
  options,
  value,
  onChange,
  ariaLabel,
  className = "",
}: {
  options: SegmentedOption[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  className?: string;
}) {
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const delta = event.key === "ArrowRight" ? 1 : -1;
    const next = (index + delta + options.length) % options.length;
    const nextValue = options[next].value;
    onChange(nextValue);
    tabRefs.current[nextValue]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={`inline-flex items-center gap-0.5 rounded-full bg-zinc-800/80 p-1 ${className}`}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(node) => {
              tabRefs.current[option.value] = node;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${FOCUS_RING} ${
              selected ? "bg-zinc-100 text-zinc-900" : "text-zinc-400 hover:text-zinc-100"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/** A single toggle-chip for non-exclusive filters (severity multi-filter row above the table). */
export function FilterChip({
  selected,
  onClick,
  children,
  className = "",
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`rounded-full border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${FOCUS_RING} ${
        selected
          ? "border-cyan-400 bg-cyan-400/10 text-cyan-300"
          : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-zinc-100"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function SectionEyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">{children}</p>;
}

"use client";

import type { ButtonHTMLAttributes, HTMLAttributes, KeyboardEvent, ReactNode } from "react";
import { useRef } from "react";

/**
 * Shared focus style for ordinary DOM elements (buttons, links, inputs). Real `outline`, never
 * `outline-none` first and never ring-only — a v3-style `ring`+`ring-offset` pair turns fully
 * transparent under this catalogue's Tailwind v4, so every focusable element here paints a
 * visible 2px outline with its own offset instead.
 */
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700";

export function Card({ className = "", children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`rounded-xl border border-zinc-200 bg-white shadow-sm ${className}`} {...rest}>
      {children}
    </div>
  );
}

export type SeverityTone = "critical" | "high" | "medium" | "low" | "good" | "neutral";

const SEVERITY_TONES: Record<SeverityTone, string> = {
  critical: "bg-white text-rose-700 border-rose-300",
  high: "bg-white text-orange-700 border-orange-300",
  medium: "bg-white text-amber-700 border-amber-300",
  low: "bg-white text-zinc-600 border-zinc-300",
  good: "bg-white text-emerald-700 border-emerald-300",
  neutral: "bg-white text-zinc-700 border-zinc-300",
};

export function SeverityBadge({
  tone,
  children,
  icon,
  className = "",
}: {
  tone: SeverityTone;
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-5 ${SEVERITY_TONES[tone]} ${className}`}
    >
      {icon}
      {children}
    </span>
  );
}

export function IconButton({ className = "", children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors duration-150 hover:bg-zinc-50 hover:text-zinc-900 ${FOCUS_RING} ${className}`}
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
      className={`inline-flex h-11 items-center gap-2 rounded-lg bg-violet-700 px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-violet-800 ${FOCUS_RING} ${className}`}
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
      className={`inline-flex h-11 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 transition-colors duration-150 hover:bg-zinc-50 hover:text-zinc-900 ${FOCUS_RING} ${className}`}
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

/** Segmented control living on a muted (zinc-100) track — inactive labels must clear zinc-600. */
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
      className={`inline-flex items-center gap-0.5 rounded-full bg-zinc-100 p-1 ${className}`}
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
            className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition-colors duration-150 ${FOCUS_RING} ${
              selected ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/** A single multi-select-style toggle chip, for filters that are not mutually exclusive. */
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
      className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${FOCUS_RING} ${
        selected
          ? "border-violet-700 bg-violet-700 text-white"
          : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function SectionEyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">{children}</p>;
}

export function InlineStat({
  label,
  value,
  mono = true,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
      <span className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">{label}</span>
      <span
        className={`text-sm font-bold text-zinc-900 ${mono ? "tabular-nums" : ""}`}
        style={{ fontFamily: "var(--font-display-grotesk)" }}
      >
        {value}
      </span>
    </span>
  );
}

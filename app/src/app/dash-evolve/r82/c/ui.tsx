"use client";

import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  KeyboardEvent,
  ReactNode,
} from "react";
import { forwardRef, useRef } from "react";

/**
 * Shared focus style. A real `outline` + explicit offset, never `ring`+`ring-offset` (that pair
 * renders fully transparent under this catalogue's Tailwind v4) and never `outline-none` on its
 * own. Every one of the eight module-card buttons below reuses this exact string, so auditing one
 * audits all eight.
 */
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Minimal Tab/Shift+Tab focus trap for the two full-screen overlays (`CommandPalette`,
 * `DetailDrawer`) — without it, Tab would walk a keyboard user straight into the page content
 * sitting behind the backdrop, even though `aria-modal="true"` says it shouldn't be reachable.
 */
export function trapTabKey(
  e: KeyboardEvent<HTMLElement>,
  container: HTMLElement | null,
) {
  if (e.key !== "Tab" || !container) return;
  const focusable = Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  ).filter((el) => el.offsetParent !== null);
  if (focusable.length === 0) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

export function Card({
  className = "",
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-2xl border border-zinc-200 bg-white shadow-sm ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export type Tone =
  "connected" | "error" | "syncing" | "urgent" | "high" | "normal" | "neutral";

const TONE_CLASSES: Record<Tone, string> = {
  connected: "bg-emerald-50 text-emerald-700",
  error: "bg-rose-50 text-rose-700",
  syncing: "bg-amber-50 text-amber-800",
  urgent: "bg-rose-50 text-rose-700",
  high: "bg-amber-50 text-amber-800",
  normal: "bg-zinc-100 text-zinc-700",
  neutral: "bg-zinc-100 text-zinc-700",
};

const TONE_DOT: Record<Tone, string> = {
  connected: "bg-emerald-500",
  error: "bg-rose-500",
  syncing: "bg-amber-500",
  urgent: "bg-rose-500",
  high: "bg-amber-500",
  normal: "bg-zinc-400",
  neutral: "bg-zinc-400",
};

export function Badge({
  tone,
  children,
  className = "",
  dotOnly = false,
  label,
}: {
  tone: Tone;
  children?: ReactNode;
  className?: string;
  dotOnly?: boolean;
  label?: string;
}) {
  return (
    <span
      role={dotOnly ? "img" : undefined}
      aria-label={dotOnly ? label : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold leading-5 ${TONE_CLASSES[tone]} ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${TONE_DOT[tone]}`}
        aria-hidden="true"
      />
      {!dotOnly && children}
    </span>
  );
}

export function ProgressBar({
  pct,
  className = "",
  trackClassName = "bg-zinc-100",
  barClassName = "bg-sky-600",
  label,
}: {
  pct: number;
  className?: string;
  trackClassName?: string;
  barClassName?: string;
  label: string;
}) {
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={`h-1.5 w-full overflow-hidden rounded-full ${trackClassName} ${className}`}
    >
      <div
        className={`h-full rounded-full ${barClassName} transition-[width] duration-300 motion-reduce:transition-none`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export const IconButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(function IconButton({ className = "", children, ...rest }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors duration-150 hover:bg-zinc-50 hover:text-zinc-900 ${FOCUS_RING} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
});

export function PrimaryButton({
  className = "",
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`inline-flex h-11 items-center gap-2 rounded-lg bg-sky-600 px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-sky-700 ${FOCUS_RING} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function SectionEyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
      {children}
    </p>
  );
}

export interface SegmentedOption {
  value: string;
  label: string;
}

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
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const delta = e.key === "ArrowRight" ? 1 : -1;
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
            className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold transition-colors duration-150 ${FOCUS_RING} ${
              selected
                ? "bg-white text-zinc-900 shadow-sm"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { FOCUS_RING, FOCUS_RING_INSET } from "./focus";
import { SEVERITY_LABEL, SEVERITY_LABEL_SHORT, type Severity } from "./data";

/**
 * Font-weight budget for this whole route is exactly three rendered weights: 400 (body copy,
 * table cells, captions), 500 (labels, nav, buttons, badges, tabs, segmented control text) and
 * 600 (headings, headline numbers, the wordmark). 700/`font-bold` never appears, and elements
 * browsers bold by default (`<th>`) carry an explicit weight override instead.
 */

export const ACCENT_SOLID = "bg-cyan-500 hover:bg-cyan-400 text-zinc-950";

export function Card({
  children,
  className = "",
  padded = true,
  as: Tag = "div",
  ...rest
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
  as?: "div" | "section";
} & ComponentPropsWithoutRef<"section">) {
  return (
    <Tag {...rest} className={`min-w-0 rounded-2xl border border-white/10 bg-zinc-900/60 ${padded ? "p-4 sm:p-5" : ""} ${className}`}>
      {children}
    </Tag>
  );
}

const SEVERITY_CLASS: Record<Severity, { text: string; bg: string; border: string; dot: string }> = {
  low: { text: "text-emerald-300", bg: "bg-emerald-400/15", border: "border-emerald-400/30", dot: "bg-emerald-400" },
  medium: { text: "text-amber-300", bg: "bg-amber-400/15", border: "border-amber-400/30 border-dashed", dot: "bg-amber-400" },
  high: { text: "text-orange-300", bg: "bg-orange-400/15", border: "border-orange-400/40 border-dashed", dot: "bg-orange-400" },
  critical: { text: "text-rose-300", bg: "bg-rose-400/15", border: "border-rose-400/50 border-dashed", dot: "bg-rose-400" },
};

export function severityClass(s: Severity) {
  return SEVERITY_CLASS[s];
}

export function SeverityBadge({ severity, short = false }: { severity: Severity; short?: boolean }) {
  const c = SEVERITY_CLASS[severity];
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide ${c.text} ${c.bg} ${c.border}`}
    >
      <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${c.dot}`} />
      {short ? SEVERITY_LABEL_SHORT[severity] : SEVERITY_LABEL[severity]}
    </span>
  );
}

export function StatusPill({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-zinc-300">
      {label}
    </span>
  );
}

export function SortIcon({ direction }: { direction: "asc" | "desc" | null }) {
  if (direction === "asc") return <ArrowUp aria-hidden="true" className="size-3.5 shrink-0 text-cyan-400" />;
  if (direction === "desc") return <ArrowDown aria-hidden="true" className="size-3.5 shrink-0 text-cyan-400" />;
  return <ChevronsUpDown aria-hidden="true" className="size-3.5 shrink-0 text-zinc-500" />;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: Array<{ value: T; label: string; icon?: LucideIcon }>;
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex min-w-0 flex-wrap items-center gap-0.5 rounded-full border border-white/10 bg-zinc-950/60 p-1">
      {options.map((opt) => {
        const active = opt.value === value;
        const Icon = opt.icon;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`${FOCUS_RING} flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-medium transition-colors motion-reduce:transition-none ${
              active ? "bg-cyan-500 text-zinc-950" : "text-zinc-300 hover:text-zinc-50"
            }`}
          >
            {Icon && <Icon aria-hidden="true" className="size-3.5 shrink-0" />}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function DropdownMenu<T extends string>({
  label,
  icon: Icon,
  options,
  value,
  onChange,
  open,
  onOpenChange,
  buttonLabel,
}: {
  label: string;
  icon?: LucideIcon;
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  buttonLabel: string;
}) {
  const current = options.find((o) => o.value === value);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDocPointerDown(e: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) onOpenChange(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onOpenChange(false);
    }
    document.addEventListener("pointerdown", onDocPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onDocPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onOpenChange]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
        className={`${FOCUS_RING} flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md border border-white/10 bg-white/5 px-3 text-sm font-normal text-zinc-200 hover:bg-white/10`}
      >
        {Icon && <Icon aria-hidden="true" className="size-3.5 shrink-0 text-zinc-400" />}
        <span className="text-zinc-400">{buttonLabel}:</span> <span className="font-medium text-zinc-50">{current?.label}</span>
      </button>
      {open && (
        <ul role="listbox" aria-label={label} className="absolute left-0 top-full z-20 mt-2 w-48 overflow-hidden rounded-md border border-white/10 bg-zinc-900 shadow-xl">
          {options.map((opt) => (
            <li key={opt.value}>
              <button
                type="button"
                role="option"
                aria-selected={opt.value === value}
                onClick={() => {
                  onChange(opt.value);
                  onOpenChange(false);
                }}
                className={`${FOCUS_RING_INSET} flex w-full items-center px-3 py-2 text-left text-sm font-normal ${
                  opt.value === value ? "bg-cyan-500/20 text-cyan-200" : "text-zinc-200 hover:bg-white/10"
                }`}
              >
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { AlertTriangle, ArrowUpCircle, CheckCircle2, ChevronDown, XCircle } from "lucide-react";
import { FOCUS_RING, FOCUS_RING_INSET } from "./focus";
import type { StockStatus } from "./data";

/**
 * Font-weight budget for this whole route is exactly three rendered weights: 400 (body copy,
 * table cells, captions, menu items), 500 (field labels, nav items, buttons, badges, segmented
 * control / sort text) and 600 (headings, headline numbers, the wordmark). 700/`font-bold` never
 * appears anywhere, and every element a browser bolds by default (`<th>`) carries an explicit
 * weight override instead.
 */

export const ACCENT_SOLID = "bg-rose-600 hover:bg-rose-700 text-white";

export function Card({
  children,
  className = "",
  padded = true,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
  as?: "div" | "section";
}) {
  return (
    <Tag className={`min-w-0 rounded-2xl border border-white/10 bg-zinc-900/60 shadow-sm shadow-black/20 ${padded ? "p-4 sm:p-5" : ""} ${className}`}>
      {children}
    </Tag>
  );
}

const STATUS_STYLE: Record<StockStatus, { text: string; bg: string; border: string; icon: typeof CheckCircle2 }> = {
  healthy: { text: "text-emerald-300", bg: "bg-emerald-400/15", border: "border-emerald-400/30", icon: CheckCircle2 },
  low: { text: "text-amber-300", bg: "bg-amber-400/15", border: "border-amber-400/40 border-dashed", icon: AlertTriangle },
  stockout: { text: "text-red-300", bg: "bg-red-400/15", border: "border-red-400/40 border-dashed", icon: XCircle },
  overstock: { text: "text-sky-300", bg: "bg-sky-400/15", border: "border-sky-400/30", icon: ArrowUpCircle },
};

export function StatusBadge({ stockStatus, label }: { stockStatus: StockStatus; label: string }) {
  const s = STATUS_STYLE[stockStatus];
  const Icon = s.icon;
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide ${s.text} ${s.bg} ${s.border}`}>
      <Icon aria-hidden="true" className="size-3 shrink-0" />
      {label}
    </span>
  );
}

export function Tag({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-zinc-300">
      {label}
    </span>
  );
}

export function ProgressBar({ value, className = "", barClassName = "bg-rose-500" }: { value: number; className?: string; barClassName?: string }) {
  const safe = Math.min(100, Math.max(0, value));
  return (
    <div className={`h-1.5 w-full min-w-0 overflow-hidden rounded-full bg-white/10 ${className}`}>
      <div className={`h-full rounded-full ${barClassName}`} style={{ width: `${safe}%` }} />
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
    <div role="group" aria-label={label} className="inline-flex min-w-0 flex-wrap items-center gap-0.5 rounded-full border border-white/10 bg-zinc-950/60 p-1">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`${FOCUS_RING} flex h-7 items-center whitespace-nowrap rounded-full px-2.5 text-xs font-medium transition-colors motion-reduce:transition-none ${
              active ? "bg-rose-600 text-white" : "text-zinc-300 hover:text-zinc-50"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function DropdownMenu<T extends string>({
  label,
  options,
  value,
  onChange,
  open,
  onOpenChange,
}: {
  label: string;
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
  open: boolean;
  onOpenChange: (v: boolean) => void;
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
        <span className="font-medium text-zinc-400">{label}:</span> {current?.label}
        <ChevronDown aria-hidden="true" className="size-3.5 shrink-0 text-zinc-400" />
      </button>
      {open && (
        <ul role="listbox" aria-label={label} className="absolute right-0 top-full z-20 mt-2 w-52 overflow-hidden rounded-md border border-white/10 bg-zinc-900 shadow-xl">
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
                  opt.value === value ? "bg-rose-600/20 text-rose-200" : "text-zinc-200 hover:bg-white/10"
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

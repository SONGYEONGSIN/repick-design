"use client";

import { useEffect, useId, useRef, type ReactNode, type RefObject } from "react";

/** Card-equivalent surface: one radius/border/shadow recipe reused everywhere. */
export function Surface({
  children,
  className = "",
  padded = true,
  as: As = "div",
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
  as?: "div" | "section";
}) {
  return (
    <As className={`rounded-xl border border-zinc-200 bg-white shadow-sm ${padded ? "p-4" : ""} ${className}`}>
      {children}
    </As>
  );
}

export function SurfaceHeader({
  title,
  description,
  action,
  as: As = "h2",
  headingId,
  className = "mb-3",
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  as?: "h2" | "h3";
  headingId?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-start justify-between gap-3 ${className}`}>
      <div className="min-w-0">
        <As id={headingId} className="text-[13px] font-semibold text-zinc-900">
          {title}
        </As>
        {description ? <p className="mt-0.5 text-[12px] text-zinc-600">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`text-[11px] font-medium uppercase tracking-wider text-zinc-500 ${className}`}>
      {children}
    </span>
  );
}

export function StatusBadge({ dotClassName, textClassName, label }: { dotClassName: string; textClassName: string; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium ${textClassName}`}>
      <span className={`size-1.5 rounded-full ${dotClassName}`} aria-hidden="true" />
      {label}
    </span>
  );
}

export function ProgressBar({ pct, label }: { pct: number; label: string }) {
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <div>
      <div className="flex items-center justify-between text-[11px] text-zinc-600">
        <span>{label}</span>
        <span className="font-medium tabular-nums text-zinc-900">{clamped}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100"
      >
        <div className="h-full rounded-full bg-indigo-600 transition-[width] duration-300" style={{ width: `${clamped}%` }} />
      </div>
    </div>
  );
}

export function Segmented<T extends string>({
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
    <div role="radiogroup" aria-label={ariaLabel} className="inline-flex items-center gap-0.5 rounded-lg bg-zinc-100 p-0.5">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={`rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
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

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  idPrefix,
}: {
  tabs: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  idPrefix: string;
}) {
  return (
    <div role="tablist" aria-label="Vehicle detail" className="flex items-center gap-1 border-b border-zinc-200">
      {tabs.map((t) => {
        const active = t.value === value;
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${t.value}`}
            aria-selected={active}
            aria-controls={`${idPrefix}-panel-${t.value}`}
            onClick={() => onChange(t.value)}
            className={`relative px-3 py-2 text-[12.5px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
              active ? "text-indigo-700" : "text-zinc-500 hover:text-zinc-800"
            }`}
          >
            {t.label}
            {active ? <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-indigo-600" aria-hidden="true" /> : null}
          </button>
        );
      })}
    </div>
  );
}

/** Closes an open dropdown/popover on outside click or Escape. */
export function useOutsideClose(open: boolean, onClose: () => void): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
  return ref;
}

export function DropdownPanel({
  open,
  children,
  align = "left",
  label,
  width = "w-64",
}: {
  open: boolean;
  children: ReactNode;
  align?: "left" | "right";
  label: string;
  width?: string;
}) {
  const id = useId();
  if (!open) return null;
  return (
    <div
      id={id}
      role="menu"
      aria-label={label}
      className={`absolute top-[calc(100%+6px)] z-30 ${width} overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg shadow-zinc-900/10 motion-safe:animate-[rise_120ms_ease-out] motion-reduce:animate-none ${
        align === "right" ? "right-0" : "left-0"
      }`}
    >
      {children}
    </div>
  );
}

export function DropdownItem({ children, onClick, icon }: { children: ReactNode; onClick?: () => void; icon?: ReactNode }) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className="flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-indigo-600"
    >
      {icon}
      {children}
    </button>
  );
}

"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown, CheckCircle2, AlertTriangle, XCircle, PauseCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { FOCUS_RING, FOCUS_RING_INSET } from "./focus";
import type { EndpointStatus } from "./types";

/**
 * Font-weight budget for this route: exactly three rendered weights.
 * 400 — body copy, table cells, descriptions, input text.
 * 500 — labels, nav items, buttons, badges, step titles, tab/segment text.
 * 600 — the page's single h1 only (display face stays off the repeated sidebar wordmark on
 * purpose — it is small, repeated chrome, not a headline).
 * Nothing on this route renders 700; `<th>`/`<caption>` default bold is overridden explicitly.
 */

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

export function CardHeader({
  title,
  description,
  action,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h2 className="text-[13px] font-medium text-zinc-50">{title}</h2>
        {description ? <p className="mt-0.5 text-xs text-zinc-400">{description}</p> : null}
      </div>
      {action ? <div className="min-w-0 sm:shrink-0">{action}</div> : null}
    </div>
  );
}

export function EyebrowLabel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`text-[11px] font-medium uppercase tracking-wider text-zinc-400 ${className}`}>{children}</span>
  );
}

export function PrimaryButton({
  children,
  className = "",
  ...rest
}: { children: ReactNode; className?: string } & ComponentPropsWithoutRef<"button">) {
  return (
    <button
      type="button"
      {...rest}
      className={`${FOCUS_RING} inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-rose-600 px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-rose-500 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-zinc-500 ${className}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  className = "",
  ...rest
}: { children: ReactNode; className?: string } & ComponentPropsWithoutRef<"button">) {
  return (
    <button
      type="button"
      {...rest}
      className={`${FOCUS_RING} inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-transparent px-3.5 text-[13px] font-medium text-zinc-200 transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:text-zinc-500 ${className}`}
    >
      {children}
    </button>
  );
}

export function TextInput({
  invalid,
  className = "",
  ...rest
}: { invalid?: boolean; className?: string } & ComponentPropsWithoutRef<"input">) {
  return (
    <input
      {...rest}
      aria-invalid={invalid || undefined}
      className={`${FOCUS_RING} h-9 w-full rounded-lg border bg-zinc-950 px-3 text-[13px] text-zinc-50 placeholder:text-zinc-500 ${
        invalid ? "border-rose-500/70" : "border-white/15"
      } ${className}`}
    />
  );
}

export function Select({
  className = "",
  children,
  ...rest
}: { className?: string; children: ReactNode } & ComponentPropsWithoutRef<"select">) {
  return (
    <select
      {...rest}
      className={`${FOCUS_RING} h-9 w-full rounded-lg border border-white/15 bg-zinc-950 px-3 text-[13px] text-zinc-50 ${className}`}
    >
      {children}
    </select>
  );
}

export function FieldLabel({ children, htmlFor }: { children: ReactNode; htmlFor: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-[12.5px] font-medium text-zinc-300">
      {children}
    </label>
  );
}

export function FieldError({ children }: { children: ReactNode }) {
  return (
    <p className="mt-1.5 flex items-start gap-1.5 text-[12px] text-rose-300">
      <AlertTriangle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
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
            className={`${FOCUS_RING_INSET} flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-medium transition-colors motion-reduce:transition-none ${
              active ? "bg-rose-600 text-white" : "text-zinc-300 hover:text-zinc-50"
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

export function Tabs<T extends string>({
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
    <div role="tablist" aria-label={label} className="flex items-center gap-1 border-b border-white/10">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`${FOCUS_RING_INSET} relative h-9 px-3 text-[12.5px] font-medium transition-colors ${
              active ? "text-zinc-50" : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {opt.label}
            <span
              aria-hidden="true"
              className={`absolute inset-x-1 -bottom-px h-0.5 rounded-full transition-colors ${active ? "bg-rose-500" : "bg-transparent"}`}
            />
          </button>
        );
      })}
    </div>
  );
}

export function Progress({ value, className = "" }: { value: number; className?: string }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`h-1.5 w-full overflow-hidden rounded-full bg-white/10 ${className}`}
    >
      <div
        className="h-full rounded-full bg-rose-500 transition-[width] duration-300 motion-reduce:transition-none"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function Checkbox({
  checked,
  onChange,
  label,
  id,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: ReactNode;
  id: string;
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-2.5 text-[13px] text-zinc-200">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className={`${FOCUS_RING} mt-0.5 size-4 shrink-0 rounded border-white/25 bg-zinc-950 text-rose-600 accent-rose-600`}
      />
      <span>{label}</span>
    </label>
  );
}

const STATUS_CLASS: Record<EndpointStatus, { text: string; bg: string; icon: LucideIcon; label: string }> = {
  active: { text: "text-emerald-300", bg: "bg-emerald-400/15", icon: CheckCircle2, label: "Active" },
  paused: { text: "text-zinc-300", bg: "bg-white/10", icon: PauseCircle, label: "Paused" },
  failing: { text: "text-rose-300", bg: "bg-rose-400/15", icon: XCircle, label: "Failing" },
  draft: { text: "text-amber-300", bg: "bg-amber-400/15", icon: AlertTriangle, label: "Draft" },
};

export function StatusBadge({ status }: { status: EndpointStatus }) {
  const c = STATUS_CLASS[status];
  const Icon = c.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ${c.text} ${c.bg}`}>
      <Icon aria-hidden="true" className="size-3 shrink-0" />
      {c.label}
    </span>
  );
}

export function Avatar({ initials, name }: { initials: string; name: string }) {
  return (
    <span
      aria-hidden="true"
      title={name}
      className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-[10px] font-medium text-zinc-200"
    >
      {initials}
    </span>
  );
}

export function SortIcon({ direction }: { direction: "asc" | "desc" | null }) {
  if (direction === "asc") return <ArrowUp aria-hidden="true" className="size-3.5 shrink-0 text-rose-400" />;
  if (direction === "desc") return <ArrowDown aria-hidden="true" className="size-3.5 shrink-0 text-rose-400" />;
  return <ChevronsUpDown aria-hidden="true" className="size-3.5 shrink-0 text-zinc-500" />;
}

export function useOutsideClose<T extends HTMLElement>(open: boolean, onClose: () => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!open) return;
    function onPointer(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
  return ref;
}

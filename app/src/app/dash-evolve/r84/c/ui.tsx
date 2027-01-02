"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { CheckCircle2, AlertTriangle, XCircle, Circle, CircleDashed } from "lucide-react";
import type { VendorStatus, ShipmentStatus } from "./data";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-white/10 bg-zinc-900 shadow-sm shadow-black/20 ${className}`}>
      {children}
    </div>
  );
}

const VENDOR_STATUS_STYLE: Record<VendorStatus, { classes: string; icon: typeof CheckCircle2; label: string }> = {
  active: { classes: "bg-emerald-400/10 text-emerald-300", icon: CheckCircle2, label: "Active" },
  expiring: { classes: "bg-amber-400/10 text-amber-300", icon: AlertTriangle, label: "Expiring soon" },
  lapsed: { classes: "bg-rose-400/10 text-rose-300", icon: XCircle, label: "Lapsed" },
};

export function VendorStatusBadge({ status, className = "" }: { status: VendorStatus; className?: string }) {
  const { classes, icon: Icon, label } = VENDOR_STATUS_STYLE[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${classes} ${className}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}

const SHIPMENT_STATUS_STYLE: Record<ShipmentStatus, { classes: string; icon: typeof Circle; label: string }> = {
  cleared: { classes: "bg-emerald-400/10 text-emerald-300", icon: CheckCircle2, label: "Cleared" },
  pending: { classes: "bg-zinc-400/10 text-zinc-300", icon: CircleDashed, label: "Pending" },
  rejected: { classes: "bg-rose-400/10 text-rose-300", icon: XCircle, label: "Rejected" },
};

export function ShipmentStatusBadge({ status }: { status: ShipmentStatus }) {
  const { classes, icon: Icon, label } = SHIPMENT_STATUS_STYLE[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${classes}`}>
      <Icon className="h-3 w-3" aria-hidden="true" />
      {label}
    </span>
  );
}

export function InitialMark({
  name,
  text,
  tone = "neutral",
  className = "",
}: {
  name: string;
  text: string;
  tone?: "neutral" | "accent";
  className?: string;
}) {
  const toneClasses =
    tone === "accent"
      ? "bg-indigo-500/15 text-indigo-300 ring-1 ring-inset ring-indigo-400/30"
      : "bg-zinc-800 text-zinc-300 ring-1 ring-inset ring-white/10";
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-lg font-semibold ${toneClasses} ${className}`}
      aria-hidden="true"
      title={name}
    >
      {text}
    </span>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-lg border border-white/10 bg-zinc-950 p-0.5">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => {
              if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
              event.preventDefault();
              const currentIndex = options.findIndex((o) => o.value === value);
              const delta = event.key === "ArrowRight" ? 1 : -1;
              const next = options[(currentIndex + delta + options.length) % options.length];
              onChange(next.value);
            }}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 ${
              selected ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-100"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function IconButton({
  children,
  label,
  className = "",
  ...rest
}: { children: ReactNode; label: string; className?: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition-colors hover:bg-white/5 hover:text-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function DefinitionRow({ term, value, icon }: { term: string; value: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <dt className="flex shrink-0 items-center gap-1.5 text-xs text-zinc-400">
        {icon}
        {term}
      </dt>
      <dd className="min-w-0 truncate text-right text-sm font-medium whitespace-nowrap text-zinc-100">{value}</dd>
    </div>
  );
}

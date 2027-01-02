"use client";

import { CircleAlert, Clock, TriangleAlert, type LucideIcon } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import {
  HAIRLINE,
  CARD,
  FOCUS,
  INK_FAINT,
  INK_PRIMARY,
  INK_QUIET,
  MOTION,
  round2,
  STATUS_BADGE,
  STATUS_LABEL,
  SURFACE_SOFT,
  type QueueStatus,
  cls,
} from "./theme";

export function Panel({ children, className, pad = true, id }: { children: ReactNode; className?: string; pad?: boolean; id?: string }) {
  return (
    <section id={id} className={cls(CARD, pad && "p-4 sm:p-5", className)}>
      {children}
    </section>
  );
}

export function PanelHeader({ title, hint, action, Icon }: { title: ReactNode; hint?: ReactNode; action?: ReactNode; Icon?: LucideIcon }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          {Icon ? <Icon size={14} aria-hidden="true" className={INK_FAINT} /> : null}
          <h2 className={cls("text-sm font-semibold tracking-tight", INK_PRIMARY)}>{title}</h2>
        </div>
        {hint ? <p className={cls("mt-1 text-xs font-normal leading-relaxed", INK_FAINT)}>{hint}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cls("text-[11px] font-medium uppercase tracking-[0.08em]", INK_FAINT, className)}>{children}</span>;
}

export function Pill({ children, className, Icon }: { children: ReactNode; className?: string; Icon?: LucideIcon }) {
  return (
    <span className={cls("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-none whitespace-nowrap", HAIRLINE, SURFACE_SOFT, INK_QUIET, className)}>
      {Icon ? <Icon size={11} aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

const STATUS_ICON: Record<QueueStatus, LucideIcon> = {
  pending: Clock,
  escalated: TriangleAlert,
  disputed: CircleAlert,
};

export function StatusPill({ status }: { status: QueueStatus }) {
  const Icon = STATUS_ICON[status];
  return (
    <span className={cls("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-none whitespace-nowrap", STATUS_BADGE[status])}>
      <Icon size={11} aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  ariaLabel: string;
}) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className={cls("inline-flex items-center gap-0.5 rounded-xl border p-0.5", HAIRLINE, SURFACE_SOFT)}>
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.id)}
            className={cls(
              "h-9 rounded-lg px-3 text-xs",
              MOTION,
              FOCUS,
              active ? "bg-[#14B8A6] font-medium text-[#09090B]" : cls("font-normal", INK_QUIET, "hover:bg-white/[0.06] hover:text-zinc-50"),
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function MeterBar({ pct, label }: { pct: number; label: string }) {
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <div
      className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]"
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="h-full rounded-full bg-[#14B8A6]" style={{ width: `${clamped}%` }} />
    </div>
  );
}

export function TrendLine({ values, ariaLabel }: { values: number[]; ariaLabel: string }) {
  const w = 88;
  const h = 26;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const pts = values.map((v, i) => {
    const x = round2((i / (values.length - 1)) * w);
    const y = round2(h - ((v - min) / range) * (h - 4) - 2);
    return { x, y };
  });
  const line = pts.map((p) => `${p.x},${p.y}`).join(" ");
  const last = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-label={ariaLabel} className="text-[#14B8A6]">
      <polyline points={line} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last.x} cy={last.y} r={2} fill="currentColor" />
    </svg>
  );
}

export function PersonAvatar({ photoId, alt, size = 28 }: { photoId: string; alt: string; size?: number }) {
  return (
    <span className="inline-block shrink-0 overflow-hidden rounded-full ring-1 ring-white/10" style={{ width: size, height: size }}>
      <Image
        src={`https://images.unsplash.com/photo-${photoId}?w=${size * 2}&h=${size * 2}&fit=crop&crop=faces&auto=format&q=80`}
        alt={alt}
        width={size}
        height={size}
        className="h-full w-full object-cover"
      />
    </span>
  );
}

export function useClickAway<T extends HTMLElement>(open: boolean, onClose: () => void) {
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

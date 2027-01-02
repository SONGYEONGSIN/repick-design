"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import {
  ACCENT_SURFACE,
  ACCENT_TEXT_STRONG,
  CARD,
  FOCUS,
  FOCUS_INSET,
  NUM,
  SURFACE_INSET,
  TEXT_AUX,
  TEXT_PRIMARY,
  TRANSITION,
  cx,
  r2,
} from "../lib/tokens";

export function Card({ children, className, padded = true }: { children: ReactNode; className?: string; padded?: boolean }) {
  return <section className={cx(CARD, padded && "p-4 sm:p-5", className)}>{children}</section>;
}

export function CardHead({ title, hint, action, Icon, id }: { title: ReactNode; hint?: ReactNode; action?: ReactNode; Icon?: LucideIcon; id?: string }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          {Icon ? <Icon size={14} aria-hidden="true" className={TEXT_AUX} /> : null}
          <h2 id={id} className={cx("text-sm font-semibold tracking-tight", TEXT_PRIMARY)}>
            {title}
          </h2>
        </div>
        {hint ? <p className={cx("mt-1 text-xs font-normal leading-relaxed", TEXT_AUX)}>{hint}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cx("text-[11px] font-medium uppercase tracking-[0.08em]", TEXT_AUX, className)}>{children}</span>;
}

export function Badge({ children, className, Icon }: { children: ReactNode; className?: string; Icon?: LucideIcon }) {
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-none", "border-zinc-200", SURFACE_INSET, TEXT_AUX, className)}>
      {Icon ? <Icon size={11} aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

export function Segmented<T extends string>({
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
    <div role="radiogroup" aria-label={ariaLabel} className={cx("inline-flex items-center gap-0.5 rounded-xl border p-0.5", "border-zinc-200", SURFACE_INSET)}>
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.id)}
            className={cx(
              "h-9 rounded-lg px-3 text-xs",
              TRANSITION,
              FOCUS,
              active ? "bg-white font-semibold text-indigo-700 shadow-sm" : "font-medium text-zinc-500 hover:text-zinc-900",
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function Tabs({
  tabs,
  activeId,
  onChange,
  idBase,
}: {
  tabs: { id: string; label: string }[];
  activeId: string;
  onChange: (id: string) => void;
  idBase: string;
}) {
  return (
    <div role="tablist" aria-label="Batch detail sections" className="flex items-center gap-1 border-b border-zinc-200">
      {tabs.map((tab) => {
        const active = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`${idBase}-tab-${tab.id}`}
            aria-selected={active}
            aria-controls={`${idBase}-panel-${tab.id}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.id)}
            className={cx(
              "-mb-px border-b-2 px-3 py-2 text-sm",
              TRANSITION,
              FOCUS_INSET,
              active ? "border-indigo-600 font-semibold text-indigo-700" : "border-transparent font-medium text-zinc-500 hover:text-zinc-900",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export function InitialsAvatar({ initials, size = 32, tone = "neutral" }: { initials: string; size?: number; tone?: "neutral" | "accent" }) {
  return (
    <span
      aria-hidden="true"
      style={{ height: size, width: size, fontSize: Math.max(10, Math.round(size * 0.36)) }}
      className={cx(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold",
        tone === "accent" ? cx(ACCENT_SURFACE, ACCENT_TEXT_STRONG) : "bg-zinc-100 text-zinc-700",
      )}
    >
      {initials}
    </span>
  );
}

export function InlineStat({ Icon, label, value, sub, accent = false }: { Icon: LucideIcon; label: string; value: ReactNode; sub?: ReactNode; accent?: boolean }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className={cx("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", accent ? cx(ACCENT_SURFACE, ACCENT_TEXT_STRONG) : cx(SURFACE_INSET, TEXT_AUX, "border border-zinc-200"))}>
        <Icon size={15} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className={cx("text-base font-semibold leading-none", NUM, accent ? ACCENT_TEXT_STRONG : TEXT_PRIMARY)}>{value}</p>
        <p className={cx("mt-1.5 text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_AUX)}>{label}</p>
        {sub ? <div className="mt-1">{sub}</div> : null}
      </div>
    </div>
  );
}

export function Progress({ label, valuePct, detail }: { label: string; valuePct: number; detail: string }) {
  const pct = Math.max(0, Math.min(100, r2(valuePct)));
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className={cx("text-xs font-medium", TEXT_PRIMARY)}>{label}</span>
        <span className={cx("text-xs font-normal", NUM, TEXT_AUX)}>{detail}</span>
      </div>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
        <div className="h-full rounded-full bg-indigo-600" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/** Tiny hand-written trend line — not a library, deterministic data, coordinates rounded to 2dp. */
export function Sparkline({ values, width = 64, height = 22, label }: { values: number[]; width?: number; height?: number; label: string }) {
  const max = Math.max(1, ...values);
  const min = Math.min(0, ...values);
  const span = Math.max(1, max - min);
  const points = values.map((v, i) => {
    const x = r2(values.length > 1 ? (i / (values.length - 1)) * width : width / 2);
    const y = r2(height - ((v - min) / span) * height);
    return `${x},${y}`;
  });
  const titleId = `spark-${label.replace(/\s+/g, "-").toLowerCase()}`;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-labelledby={titleId} className="shrink-0 overflow-visible">
      <title id={titleId}>{label}</title>
      <polyline points={points.join(" ")} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="text-indigo-500" />
    </svg>
  );
}

export function EmptyState({ Icon, title, body }: { Icon: LucideIcon; title: string; body: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-zinc-200 px-4 py-8 text-center">
      <Icon size={20} aria-hidden="true" className={TEXT_AUX} />
      <p className={cx("text-sm font-medium", TEXT_PRIMARY)}>{title}</p>
      <p className={cx("max-w-xs text-xs font-normal leading-relaxed", TEXT_AUX)}>{body}</p>
    </div>
  );
}

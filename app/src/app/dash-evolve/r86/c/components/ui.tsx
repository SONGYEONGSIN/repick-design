"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { CARD, FOCUS, SURFACE_INSET, TEXT_AUX, TEXT_PRIMARY, TRANSITION, cx } from "../lib/tokens";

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
    <span className={cx("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-none", "border-white/10", SURFACE_INSET, TEXT_AUX, className)}>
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
    <div role="radiogroup" aria-label={ariaLabel} className={cx("inline-flex items-center gap-0.5 rounded-xl border p-0.5", "border-white/10", SURFACE_INSET)}>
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
              active ? "bg-rose-500/15 font-semibold text-rose-300" : "font-medium text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-50",
            )}
          >
            {opt.label}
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
        tone === "accent" ? "bg-rose-500/15 text-rose-300" : "bg-zinc-800 text-zinc-200",
      )}
    >
      {initials}
    </span>
  );
}

export function InlineStat({ Icon, label, value, accent = false }: { Icon: LucideIcon; label: string; value: ReactNode; accent?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className={cx("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", accent ? "bg-rose-500/15 text-rose-300" : cx(SURFACE_INSET, TEXT_AUX))}>
        <Icon size={15} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className={cx("text-base font-semibold leading-none tabular-nums", accent ? "text-rose-300" : TEXT_PRIMARY)}>{value}</p>
        <p className={cx("mt-1 text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_AUX)}>{label}</p>
      </div>
    </div>
  );
}

export function EmptyState({ Icon, title, body }: { Icon: LucideIcon; title: string; body: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-white/10 px-4 py-8 text-center">
      <Icon size={20} aria-hidden="true" className={TEXT_AUX} />
      <p className={cx("text-sm font-medium", TEXT_PRIMARY)}>{title}</p>
      <p className={cx("max-w-xs text-xs font-normal leading-relaxed", TEXT_AUX)}>{body}</p>
    </div>
  );
}

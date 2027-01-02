"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { BORDER, CARD, FOCUS, SURFACE_INSET, TEXT_AUX, TEXT_ON_INSET, TEXT_PRIMARY, TRANSITION, cx } from "./tokens";

export function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function Card({ children, className, padded = true }: { children: ReactNode; className?: string; padded?: boolean }) {
  return <section className={cx(CARD, padded && "p-4 sm:p-5", className)}>{children}</section>;
}

export function CardHead({ title, hint, action, Icon }: { title: ReactNode; hint?: ReactNode; action?: ReactNode; Icon?: LucideIcon }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          {Icon ? <Icon size={14} aria-hidden="true" className={TEXT_AUX} /> : null}
          <h2 className={cx("truncate text-sm font-semibold tracking-tight", TEXT_PRIMARY)}>{title}</h2>
        </div>
        {hint ? <p className={cx("mt-1 text-xs font-medium leading-relaxed", TEXT_AUX)}>{hint}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Badge({ children, className, Icon }: { children: ReactNode; className?: string; Icon?: LucideIcon }) {
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold leading-none", BORDER, SURFACE_INSET, TEXT_ON_INSET, className)}>
      {Icon ? <Icon size={11} aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

/** Button-group toggle. Used for period selection, status filters and the mobile pane switcher —
 * each call site owns its own state; this component never shares state across call sites. */
export function ToggleGroup<T extends string | number>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { id: T; label: string; Icon?: LucideIcon }[];
  value: T;
  onChange: (id: T) => void;
  ariaLabel: string;
}) {
  return (
    <div role="group" aria-label={ariaLabel} className={cx("inline-flex items-center gap-0.5 rounded-lg border p-0.5", BORDER, SURFACE_INSET)}>
      {options.map((opt) => {
        const active = opt.id === value;
        const OptIcon = opt.Icon;
        return (
          <button
            key={String(opt.id)}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
            className={cx(
              "inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px]",
              TRANSITION,
              FOCUS,
              active ? "bg-white font-semibold text-sky-700 shadow-sm" : cx("font-semibold", TEXT_ON_INSET, "hover:text-zinc-900"),
            )}
          >
            {OptIcon ? <OptIcon size={12} aria-hidden="true" /> : null}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

/**
 * Shared visual primitives for the Kestrel settings page.
 * Theme: true light (white / zinc-50 canvas). Accent: rose, used only for primary actions,
 * the active sub-nav indicator and toggle "on" states — never flooded across the page.
 * Focus: every interactive element gets an opaque, unconditional focus-visible ring. We never
 * pair it with `outline-none`, so there is nothing to accidentally cancel it.
 */

export const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600";

export const CARD = "rounded-xl border border-zinc-200 bg-white shadow-sm";

export function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function Card({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section";
}) {
  return <Tag className={cx(CARD, className)}>{children}</Tag>;
}

export function SectionHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-200 px-5 py-4 sm:px-6">
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-zinc-900">{title}</h2>
        {description ? <p className="mt-1 text-sm text-zinc-500">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Badge({ tone = "neutral", children }: { tone?: "neutral" | "accent" | "success"; children: ReactNode }) {
  const styles =
    tone === "accent"
      ? "bg-rose-50 text-rose-700"
      : tone === "success"
        ? "bg-emerald-50 text-emerald-700"
        : "bg-zinc-100 text-zinc-700";
  return <span className={cx("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium leading-none", styles)}>{children}</span>;
}

export function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-zinc-700">
        {label}
      </label>
      {children}
      {hint ? <p className="mt-1.5 text-xs text-zinc-500">{hint}</p> : null}
    </div>
  );
}

export const INPUT_CLASS = cx(
  "block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400",
  "focus-visible:border-rose-500",
  FOCUS_RING,
);

export function Button({
  children,
  variant = "secondary",
  size = "md",
  icon: Icon,
  className,
  ...rest
}: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "destructive" | "ghost";
  size?: "sm" | "md";
  icon?: LucideIcon;
  className?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  const base = "inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50";
  const sizes = size === "sm" ? "h-8 px-2.5 text-xs" : "h-9 px-3.5 text-sm";
  const variants =
    variant === "primary"
      ? "bg-rose-600 text-white hover:bg-rose-700"
      : variant === "destructive"
        ? "border border-rose-300 bg-white text-rose-700 hover:bg-rose-50"
        : variant === "ghost"
          ? "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
          : "border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50";
  return (
    <button type="button" className={cx(base, sizes, variants, FOCUS_RING, className)} {...rest}>
      {Icon ? <Icon size={14} aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

/** Switch: state is always paired with a visible text label change, never color alone. */
export function Toggle({
  checked,
  onChange,
  label,
  id,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  id?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      id={id}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors motion-reduce:transition-none",
        checked ? "bg-rose-600" : "bg-zinc-300",
        FOCUS_RING,
      )}
    >
      <span
        className={cx(
          "inline-block h-[18px] w-[18px] translate-x-[3px] rounded-full bg-white shadow transition-transform motion-reduce:transition-none",
          checked && "translate-x-[23px]",
        )}
        aria-hidden="true"
      />
    </button>
  );
}

/** Inline destructive confirm step — replaces a native confirm() per this repo's convention. */
export function InlineConfirm({
  message,
  confirmLabel = "Confirm",
  onCancel,
  onConfirm,
}: {
  message: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <span className="text-xs text-zinc-600">{message}</span>
      <Button size="sm" variant="ghost" onClick={onCancel}>
        Cancel
      </Button>
      <Button size="sm" variant="destructive" onClick={onConfirm}>
        {confirmLabel}
      </Button>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("animate-pulse rounded-md bg-zinc-100 motion-reduce:animate-none", className)} aria-hidden="true" />;
}

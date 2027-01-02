"use client";

import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Minus, TrendingUp } from "lucide-react";
import { initials, STATUS_META, type Status } from "./data";

/** Shared card shell — one radius/border/shadow/padding recipe used everywhere on the page. */
export function Card({
  children,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "aside";
}) {
  return (
    <Tag
      className={`rounded-xl border border-white/10 bg-zinc-900/60 shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset] ${className}`}
    >
      {children}
    </Tag>
  );
}

const STATUS_STYLE: Record<Status, { icon: typeof AlertTriangle; chip: string; iconClass: string }> = {
  under: { icon: AlertTriangle, chip: "border-rose-500/30 bg-rose-500/10 text-rose-300", iconClass: "text-rose-400" },
  over: { icon: TrendingUp, chip: "border-white/10 bg-white/5 text-zinc-300", iconClass: "text-zinc-300" },
  balanced: { icon: CheckCircle2, chip: "border-white/10 bg-white/5 text-zinc-300", iconClass: "text-zinc-300" },
  closed: { icon: Minus, chip: "border-white/10 bg-white/5 text-zinc-400", iconClass: "text-zinc-400" },
};

/**
 * Capacity indicator used on both day cells and the detail panel. Status is NEVER signalled by
 * color alone: each state gets its own icon shape plus a visible text label (full word at `md`,
 * ratio digits always) so a colorblind or non-sighted-color reading still gets the information.
 *
 * Reassignment note (r85/a, fixing r84/b defect #1): this "· {label}" word span is the exact
 * node that disagreed with DayCell's aria-label at desktop widths. The "·" literal is kept
 * here in the visible markup; DayCell's aria-label now mirrors it with the same "·" literal
 * in the same position, so visible text and accessible name always match — see DayCell.tsx.
 */
export function StatusChip({
  status,
  ratioLabel,
  wordLabel = true,
  size = "md",
  id,
}: {
  status: Status;
  ratioLabel: string;
  wordLabel?: boolean;
  size?: "sm" | "md";
  /**
   * Forwarded so a parent control (e.g. `DayCell`'s button) can include this chip's own visible
   * text in an `aria-labelledby` chain — see the long comment on `DayCell`'s aria wiring for why
   * that, not `aria-hidden`, is the actual fix for `label-content-name-mismatch` here.
   */
  id?: string;
}) {
  const { icon: Icon, chip, iconClass } = STATUS_STYLE[status];
  const pad = size === "sm" ? "gap-1 px-1.5 py-0.5 text-[10px]" : "gap-1.5 px-2 py-1 text-xs";
  return (
    <span id={id} className={`inline-flex items-center rounded-md border font-medium whitespace-nowrap ${pad} ${chip}`}>
      <Icon className={`shrink-0 ${iconClass} ${size === "sm" ? "size-3" : "size-3.5"}`} aria-hidden="true" />
      <span className="tabular-nums">{ratioLabel}</span>
      {wordLabel ? <span className="hidden md:inline">· {STATUS_META[status].label}</span> : null}
    </span>
  );
}

export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center rounded-full border border-white/10 bg-zinc-800 font-medium text-zinc-200"
      style={{ width: size, height: size, fontSize: Math.max(10, size * 0.34) }}
    >
      {initials(name)}
    </span>
  );
}

export function IconButton({
  label,
  children,
  onClick,
  active = false,
  className = "",
  ...rest
}: {
  label: string;
  children: ReactNode;
  onClick?: () => void;
  active?: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border text-zinc-300 transition-colors hover:bg-white/5 hover:text-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 ${
        active ? "border-white/15 bg-white/10 text-zinc-50" : "border-transparent"
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
      {children}
    </kbd>
  );
}

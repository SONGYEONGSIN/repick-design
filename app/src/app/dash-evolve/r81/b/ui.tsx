"use client";

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Bell,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Layers,
  Mail,
  MessageSquare,
  PauseCircle,
  Plug,
  Radio,
  Settings,
  Shield,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { BORDER, cx, PANEL_BG, SURFACE_TINT, TEXT_MUTED, TEXT_MUTED_ON_TINT, TEXT_STRONG, TRANSITION } from "./tokens";

export const NAV_ICONS: Record<string, LucideIcon> = {
  calendar: CalendarDays,
  layers: Layers,
  workflow: Workflow,
  shield: Shield,
  users: Users,
  plug: Plug,
  settings: Settings,
};

export const CHANNEL_ICONS: Record<string, LucideIcon> = {
  mail: Mail,
  bell: Bell,
  sms: MessageSquare,
};

export const STATUS_ICONS: Record<string, LucideIcon> = {
  clock: Clock,
  radio: Radio,
  check: CheckCircle2,
  pause: PauseCircle,
};

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("rounded-2xl border p-4 sm:p-5", BORDER, PANEL_BG, "shadow-sm shadow-zinc-900/[0.04]", className)}>{children}</div>;
}

export function CardHead({ title, Icon, hint, action }: { title: string; Icon?: LucideIcon; hint?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          {Icon ? (
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
              <Icon size={15} aria-hidden="true" />
            </span>
          ) : null}
          <h2 className={cx("text-sm font-semibold tracking-tight", TEXT_STRONG)}>{title}</h2>
        </div>
        {hint ? <p className={cx("mt-1 text-xs font-normal leading-relaxed", TEXT_MUTED)}>{hint}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className={cx("text-[11px] font-medium uppercase tracking-[0.08em]", TEXT_MUTED_ON_TINT)}>{children}</p>;
}

// Strictly two tones: the single accent, or neutral zinc. Every badge is paired with an icon so the
// state is never carried by hue alone.
export function Badge({ children, tone = "neutral", Icon }: { children: ReactNode; tone?: "neutral" | "accent"; Icon?: LucideIcon }) {
  const tones: Record<string, string> = {
    neutral: cx(SURFACE_TINT, TEXT_MUTED_ON_TINT),
    accent: "bg-emerald-50 text-emerald-700",
  };
  return (
    <span className={cx("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium", tones[tone])}>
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
  onChange: (value: T) => void;
  ariaLabel: string;
}) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className={cx("inline-flex items-center gap-0.5 rounded-xl border p-0.5", BORDER, SURFACE_TINT)}>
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
              "min-h-9 rounded-[10px] px-3 py-1.5 text-[13px] font-medium",
              TRANSITION,
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700",
              active ? cx(PANEL_BG, TEXT_STRONG, "shadow-sm shadow-zinc-900/10") : cx(TEXT_MUTED_ON_TINT, "hover:text-zinc-900"),
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

// A filter-rail toggle, styled as a pill checkbox rather than a native input — used for channel and
// status filters. Carries aria-pressed so assistive tech gets real on/off state, with a visible
// check glyph so the state is never color-only.
export function FilterChip({
  label,
  count,
  active,
  onToggle,
  Icon,
}: {
  label: string;
  count: number;
  active: boolean;
  onToggle: () => void;
  Icon: LucideIcon;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onToggle}
      className={cx(
        "flex w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-[13px] font-medium",
        TRANSITION,
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700",
        active ? cx("border-emerald-700", "bg-emerald-50 text-emerald-700") : cx(BORDER, "bg-white text-zinc-600 hover:bg-zinc-50"),
      )}
    >
      <CheckCircle2 size={14} aria-hidden="true" className={active ? "text-emerald-700" : "text-zinc-300"} />
      <Icon size={14} aria-hidden="true" className="shrink-0" />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span className={cx("shrink-0 tabular-nums text-[11px]", active ? "text-emerald-700" : "text-zinc-500")}>{count}</span>
    </button>
  );
}

export function SortIcon({ direction }: { direction: "asc" | "desc" | false }) {
  if (direction === "asc") return <ArrowUp size={12} aria-hidden="true" className="text-emerald-700" />;
  if (direction === "desc") return <ArrowDown size={12} aria-hidden="true" className="text-emerald-700" />;
  return <ArrowUpDown size={12} aria-hidden="true" className="text-zinc-600" />;
}

export function useOutsideClose(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", handle);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handle);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);
  return ref;
}

export function Building2Icon() {
  return <Building2 size={14} aria-hidden="true" />;
}

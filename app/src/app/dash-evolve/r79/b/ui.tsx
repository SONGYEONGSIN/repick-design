"use client";

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Building2,
  CheckCircle2,
  CircleDot,
  FileSearch2,
  FileText,
  FlaskConical,
  Handshake,
  Layers,
  Megaphone,
  MessagesSquare,
  Plug,
  Settings,
  Share2,
  ShoppingBag,
  Store,
  TrendingUp,
  Wallet,
  Waves,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { BORDER, cx, PANEL_BG, SURFACE_TINT, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_SECONDARY_TINT, TRANSITION } from "./tokens";

export const ICONS: Record<string, LucideIcon> = {
  megaphone: Megaphone,
  share2: Share2,
  filetext: FileText,
  handshake: Handshake,
  circledot: CircleDot,
  filesearch: FileSearch2,
  handshake2: MessagesSquare,
  checkcircle: CheckCircle2,
  xcircle: XCircle,
  building: Building2,
  store: Store,
  shoppingbag: ShoppingBag,
  waves: Waves,
  trendingup: TrendingUp,
  layers: Layers,
  wallet: Wallet,
  flaskconical: FlaskConical,
  plug: Plug,
  settings: Settings,
};

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("rounded-2xl border p-4 sm:p-5", BORDER, PANEL_BG, "shadow-sm shadow-zinc-900/[0.03]", className)}>{children}</div>;
}

export function CardHead({ title, Icon, hint, action }: { title: string; Icon?: LucideIcon; hint?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          {Icon ? (
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-700">
              <Icon size={15} aria-hidden="true" />
            </span>
          ) : null}
          <h2 className={cx("text-sm font-semibold tracking-tight", TEXT_PRIMARY)}>{title}</h2>
        </div>
        {hint ? <p className={cx("mt-1 text-xs font-normal leading-relaxed", TEXT_SECONDARY)}>{hint}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className={cx("text-[11px] font-medium uppercase tracking-[0.08em]", TEXT_SECONDARY_TINT)}>{children}</p>;
}

// Only two tones, by design: this page keeps a strict single-accent discipline, so a badge is
// either the one accent hue (teal) or plain zinc — never a second competing hue for "positive" vs
// "negative" status. Direction is instead carried by the paired icon and the +/- sign in the text.
export function Badge({ children, tone = "neutral", Icon }: { children: ReactNode; tone?: "neutral" | "accent"; Icon?: LucideIcon }) {
  const tones: Record<string, string> = {
    neutral: cx(SURFACE_TINT, TEXT_SECONDARY_TINT),
    accent: "bg-teal-50 text-teal-700",
  };
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium", tones[tone])}>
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
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600",
              active ? cx(PANEL_BG, TEXT_PRIMARY, "shadow-sm shadow-zinc-900/10") : cx(TEXT_SECONDARY_TINT, "hover:text-zinc-900"),
            )}
          >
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
  ariaLabel,
  idPrefix,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  idPrefix: string;
}) {
  return (
    <div role="tablist" aria-label={ariaLabel} className="flex items-center gap-1">
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            id={`${idPrefix}-tab-${opt.id}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={`${idPrefix}-panel-${opt.id}`}
            onClick={() => onChange(opt.id)}
            className={cx(
              "relative min-h-9 rounded-lg px-3 py-1.5 text-[13px] font-medium",
              TRANSITION,
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600",
              active ? "text-teal-700" : cx(TEXT_SECONDARY, "hover:text-zinc-900"),
            )}
          >
            {opt.label}
            <span
              aria-hidden="true"
              className={cx("absolute inset-x-2 -bottom-[1px] h-[2px] rounded-full", active ? "bg-teal-600" : "bg-transparent")}
            />
          </button>
        );
      })}
    </div>
  );
}

export function Progress({ value, tone = "accent" }: { value: number; tone?: "accent" | "neutral" }) {
  const pctValue = Math.max(0, Math.min(1, value));
  return (
    <div className={cx("h-1.5 w-full overflow-hidden rounded-full", SURFACE_TINT)} role="img" aria-label={`${Math.round(pctValue * 100)} percent`}>
      <div
        className={cx("h-full rounded-full", tone === "accent" ? "bg-teal-600" : "bg-zinc-500")}
        style={{ width: `${(pctValue * 100).toFixed(1)}%` }}
      />
    </div>
  );
}

export function Sparkline({ values, positive }: { values: number[]; positive: boolean }) {
  const w = 72;
  const h = 24;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const points = values
    .map((v, i) => {
      const x = Math.round((i / (values.length - 1)) * w * 100) / 100;
      const y = Math.round((h - ((v - min) / span) * h) * 100) / 100;
      return `${x},${y}`;
    })
    .join(" ");
  const color = positive ? "#0d9488" : "#71717a";
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" className="shrink-0 overflow-visible">
      <polyline points={points} fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SortIcon({ direction }: { direction: "asc" | "desc" | false }) {
  if (direction === "asc") return <ArrowUp size={12} aria-hidden="true" className="text-teal-700" />;
  if (direction === "desc") return <ArrowDown size={12} aria-hidden="true" className="text-teal-700" />;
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

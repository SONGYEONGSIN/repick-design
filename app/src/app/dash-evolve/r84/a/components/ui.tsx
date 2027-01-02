import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import {
  ShieldAlert,
  PackageX,
  Clock3,
  Wallet,
  OctagonAlert,
  TriangleAlert,
  CircleAlert,
  Info,
  CheckCircle2,
  TimerOff,
  Timer,
  CircleDot,
  Loader2,
  MessageCircleQuestion,
} from "lucide-react";
import type { DisputeType, Severity, SlaState, TicketStatus } from "../lib/data";

// Safe focus-visible idiom: no bare `ring`, no `outline-none` anywhere in
// the tree, always paired with an explicit outline color + offset.
export const FOCUS_RING = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500";

export const DISPUTE_TYPE_META: Record<DisputeType, { label: string; icon: LucideIcon }> = {
  damaged: { label: "Damaged item", icon: PackageX },
  authenticity: { label: "Authenticity", icon: ShieldAlert },
  "late-shipment": { label: "Late shipment", icon: Clock3 },
  "payment-hold": { label: "Payment hold", icon: Wallet },
};

export const SEVERITY_META: Record<Severity, { label: string; icon: LucideIcon; textClass: string; bgClass: string }> = {
  critical: { label: "Critical", icon: OctagonAlert, textClass: "text-red-400", bgClass: "bg-red-500/15" },
  high: { label: "High", icon: TriangleAlert, textClass: "text-orange-400", bgClass: "bg-orange-500/15" },
  medium: { label: "Medium", icon: CircleAlert, textClass: "text-amber-300", bgClass: "bg-amber-400/15" },
  low: { label: "Low", icon: Info, textClass: "text-zinc-300", bgClass: "bg-white/10" },
};

export const SLA_META: Record<SlaState, { label: string; icon: LucideIcon; textClass: string; bgClass: string }> = {
  breached: { label: "Breached", icon: TimerOff, textClass: "text-red-400", bgClass: "bg-red-500/15" },
  "at-risk": { label: "At risk", icon: Timer, textClass: "text-orange-400", bgClass: "bg-orange-500/15" },
  "on-track": { label: "On track", icon: CheckCircle2, textClass: "text-emerald-400", bgClass: "bg-emerald-500/15" },
};

export const STATUS_META: Record<TicketStatus, { label: string; icon: LucideIcon; textClass: string; bgClass: string }> = {
  open: { label: "Open", icon: CircleDot, textClass: "text-zinc-200", bgClass: "bg-white/10" },
  investigating: { label: "Investigating", icon: Loader2, textClass: "text-sky-300", bgClass: "bg-sky-500/15" },
  "awaiting-response": { label: "Awaiting response", icon: MessageCircleQuestion, textClass: "text-violet-300", bgClass: "bg-violet-500/15" },
  resolved: { label: "Resolved", icon: CheckCircle2, textClass: "text-emerald-400", bgClass: "bg-emerald-500/15" },
};

export function MetaBadge({
  label,
  icon: Icon,
  textClass,
  bgClass,
}: {
  label: string;
  icon: LucideIcon;
  textClass: string;
  bgClass: string;
}) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 text-[11px] font-medium ${textClass} ${bgClass}`}>
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}

export function Avatar({ name, photoId, size = 28 }: { name: string; photoId: string; size?: number }) {
  return (
    <Image
      src={`https://images.unsplash.com/photo-${photoId}?w=${size * 2}&h=${size * 2}&fit=crop&crop=faces&q=80`}
      alt={name}
      width={size}
      height={size}
      className="shrink-0 rounded-full border border-white/10 object-cover"
    />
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
    <div role="radiogroup" aria-label={label} className="flex max-w-full flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-zinc-900 p-1">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={`h-8 whitespace-nowrap rounded-md px-3 text-xs font-medium transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
              active ? "bg-orange-500 text-zinc-950" : "text-zinc-400 hover:text-zinc-50"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import { CircleDot, Search as SearchIcon, MessageCircleQuestion, CheckCircle2, TimerOff, Timer, Clock3, ArrowUpCircle } from "lucide-react";
import type { EscalationStatus, EscalationTier, SlaState } from "../lib/data";

// Safe focus-visible idiom: no bare `ring`, no `outline-none` anywhere in the
// tree, always paired with an explicit outline color + offset so the state
// is guaranteed to paint (Tailwind v4's `ring-*` utilities can resolve to a
// fully transparent color on this stack — see dash-brief-v3 lessons).
export const FOCUS_RING = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600";

export function Avatar({ name, photoId, size = 32 }: { name: string; photoId: string; size?: number }) {
  return (
    <Image
      src={`https://images.unsplash.com/photo-${photoId}?w=${size * 2}&h=${size * 2}&fit=crop&crop=faces&q=80`}
      alt={name}
      width={size}
      height={size}
      className="shrink-0 rounded-full border border-zinc-200 object-cover"
    />
  );
}

export const STATUS_META: Record<EscalationStatus, { icon: LucideIcon; text: string; bg: string; border: string }> = {
  acknowledged: { icon: CircleDot, text: "text-zinc-700", bg: "bg-zinc-100", border: "border-zinc-200" },
  investigating: { icon: SearchIcon, text: "text-blue-700", bg: "bg-blue-50", border: "border-blue-200" },
  "awaiting-customer": { icon: MessageCircleQuestion, text: "text-amber-800", bg: "bg-amber-50", border: "border-amber-200" },
  resolved: { icon: CheckCircle2, text: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200" },
};

export function StatusBadge({ status, label, className = "" }: { status: EscalationStatus; label: string; className?: string }) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[11px] font-medium ${meta.text} ${meta.bg} ${meta.border} ${className}`}>
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}

const TIER_META: Record<EscalationTier, { text: string; bg: string; border: string; label: string }> = {
  1: { text: "text-zinc-600", bg: "bg-zinc-50", border: "border-zinc-200", label: "Tier 1" },
  2: { text: "text-orange-700", bg: "bg-orange-50", border: "border-orange-200", label: "Tier 2 escalation" },
  3: { text: "text-rose-700", bg: "bg-rose-50", border: "border-rose-200", label: "Tier 3 escalation" },
};

export function TierBadge({ tier, className = "" }: { tier: EscalationTier; className?: string }) {
  const meta = TIER_META[tier];
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[11px] font-medium ${meta.text} ${meta.bg} ${meta.border} ${className}`}>
      <ArrowUpCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
      {meta.label}
    </span>
  );
}

const SLA_META: Record<SlaState, { icon: LucideIcon; text: string; ring: string }> = {
  breached: { icon: TimerOff, text: "text-rose-700", ring: "stroke-rose-600" },
  "at-risk": { icon: Timer, text: "text-amber-700", ring: "stroke-amber-600" },
  "on-track": { icon: Clock3, text: "text-emerald-700", ring: "stroke-emerald-600" },
};

/** Tiny deterministic SLA-countdown ring. Coordinates/derived numbers are
 * rounded to 2 decimals; the percentage itself comes from fixed thread data,
 * never Math.random or the clock, so the ring is identical on every render. */
export function SlaRing({ state, percentUsed, size = 22 }: { state: SlaState; percentUsed: number; size?: number }) {
  const r = 9;
  const circumference = Math.round(2 * Math.PI * r * 100) / 100; // 56.55
  const clamped = Math.max(0, Math.min(100, percentUsed));
  const dash = Math.round((clamped / 100) * circumference * 100) / 100;
  const meta = SLA_META[state];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <circle cx="12" cy="12" r={r} className="fill-none stroke-zinc-200" strokeWidth="3" />
      <circle
        cx="12"
        cy="12"
        r={r}
        className={`fill-none ${meta.ring}`}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${circumference}`}
        transform="rotate(-90 12 12)"
      />
    </svg>
  );
}

export function SlaChip({ state, label, className = "" }: { state: SlaState; label: string; className?: string }) {
  const meta = SLA_META[state];
  const Icon = meta.icon;
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-medium tabular-nums ${meta.text} ${className}`}>
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}

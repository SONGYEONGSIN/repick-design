import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Minus,
  OctagonX,
  TriangleAlert,
  Truck,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import type { DispatcherId, LoadStatus } from "./data";
import { DISPATCHERS } from "./data";

// Outline-based focus style: Tailwind v4 can render `ring` + `ring-offset` as fully transparent in
// some combinations, so every interactive element in this folder uses a plain painted outline
// instead. `focus-visible:outline-2` alone left `outline-style` unresolved against the base
// `outline-none` in this build, so the bare `focus-visible:outline` is included explicitly too —
// it is the utility that actually sets `outline-style: solid`, with `-2`/`-offset-2`/`-emerald-700`
// layered on for width, offset and color. All four together are what reliably paints.
export const FOCUS_RING =
  "outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700";

export const currencyFmt = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export const compactCurrencyFmt = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
  // Server/client ICU disagree on trailing zeros for whole numbers in compact notation unless this
  // is set explicitly — e.g. "$120.0K" vs "$120K" — which otherwise hard-fails hydration.
  trailingZeroDisplay: "stripIfInteger",
});

export const numberFmt = new Intl.NumberFormat("en-US");

const STATUS_STYLE: Record<
  LoadStatus,
  { badge: string; icon: typeof Clock; label: string }
> = {
  Scheduled: { badge: "bg-zinc-100 text-zinc-700 border-zinc-200", icon: Clock, label: "Scheduled" },
  "In Transit": { badge: "bg-sky-50 text-sky-700 border-sky-200", icon: Truck, label: "In Transit" },
  "At Risk": {
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    icon: TriangleAlert,
    label: "At Risk",
  },
  Delayed: { badge: "bg-red-50 text-red-700 border-red-200", icon: AlertCircle, label: "Delayed" },
  Delivered: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: CheckCircle2,
    label: "Delivered",
  },
  Cancelled: { badge: "bg-zinc-100 text-zinc-600 border-zinc-200", icon: OctagonX, label: "Cancelled" },
};

export function StatusBadge({ status }: { status: LoadStatus }) {
  const s = STATUS_STYLE[status];
  const Icon = s.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${s.badge}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      {s.label}
    </span>
  );
}

export function DispatcherAvatar({ id }: { id: DispatcherId }) {
  const d = DISPATCHERS[id];
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${d.swatchClass}`}
        aria-hidden="true"
      >
        {d.initials}
      </span>
      <span className="min-w-0 truncate block text-[13px] font-normal text-zinc-700">{d.name}</span>
    </span>
  );
}

export function MarginTag({ marginPct }: { marginPct: number }) {
  // Color never carries meaning alone here: every band also gets its own icon, so the health
  // signal still reads in grayscale / for color-blind viewers.
  if (marginPct >= 18) {
    return (
      <span className="inline-flex items-center justify-end gap-1 font-medium text-emerald-700 tabular-nums">
        <TrendingUp className="h-3 w-3 shrink-0" aria-hidden="true" />
        {marginPct.toFixed(1)}%
      </span>
    );
  }
  if (marginPct >= 8) {
    return (
      <span className="inline-flex items-center justify-end gap-1 font-normal text-zinc-700 tabular-nums">
        <Minus className="h-3 w-3 shrink-0" aria-hidden="true" />
        {marginPct.toFixed(1)}%
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-end gap-1 font-medium text-red-700 tabular-nums">
      <TrendingDown className="h-3 w-3 shrink-0" aria-hidden="true" />
      {marginPct.toFixed(1)}%
    </span>
  );
}

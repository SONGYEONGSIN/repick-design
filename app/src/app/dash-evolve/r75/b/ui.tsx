import type { ReactNode } from "react";
import { Mail, MessageSquare, Phone, Clock, AlertTriangle, CheckCircle2, CircleDot } from "lucide-react";
import type { Channel, Priority, Status } from "./data";

// Box-shadow focus ring, not an outline utility. This catalogue has twice shipped an
// `outline-none` + `focus-visible:outline*` combination that painted as fully transparent in this
// Tailwind v4 build, even with width/offset/color all spelled out. A box-shadow has no such
// cancellation path, so every interactive element in this folder uses this one constant instead.
export const FOCUS_RING =
  "outline-none focus-visible:shadow-[0_0_0_2px_#09090b,0_0_0_4px_#34d399]";

// Card: the one surface primitive. Every card on the page shares this radius, border and padding
// scale so the component system reads as one system rather than a pile of one-off boxes.
export function Card({
  children,
  className = "",
  padded = true,
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border border-white/10 bg-zinc-900 ${padded ? "p-4" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

export function CardTitle({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h3 id={id} className="text-[13px] font-semibold text-zinc-50">
      {children}
    </h3>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">{children}</p>
  );
}

const STATUS_STYLE: Record<Status, { cls: string; icon: typeof Clock }> = {
  Open: { cls: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400", icon: CircleDot },
  Pending: { cls: "border-amber-500/25 bg-amber-500/10 text-amber-400", icon: Clock },
  Resolved: { cls: "border-white/10 bg-white/5 text-zinc-400", icon: CheckCircle2 },
};

export function StatusBadge({ status }: { status: Status }) {
  const s = STATUS_STYLE[status];
  const Icon = s.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[11px] font-medium ${s.cls}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      {status}
    </span>
  );
}

const PRIORITY_STYLE: Record<Priority, string> = {
  Urgent: "border-rose-500/25 bg-rose-500/10 text-rose-400",
  High: "border-amber-500/25 bg-amber-500/10 text-amber-400",
  Normal: "border-white/10 bg-white/5 text-zinc-300",
  Low: "border-white/10 bg-white/5 text-zinc-400",
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[11px] font-medium ${PRIORITY_STYLE[priority]}`}
    >
      {priority === "Urgent" ? <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" /> : null}
      {priority}
    </span>
  );
}

const CHANNEL_ICON: Record<Channel, typeof Mail> = {
  Email: Mail,
  Chat: MessageSquare,
  Phone: Phone,
};

export function ChannelIcon({ channel, className = "h-3.5 w-3.5" }: { channel: Channel; className?: string }) {
  const Icon = CHANNEL_ICON[channel];
  return <Icon className={`shrink-0 text-zinc-400 ${className}`} aria-hidden="true" />;
}

export function SlaChip({ breached, label }: { breached: boolean; label: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[11px] font-medium ${
        breached
          ? "border-rose-500/25 bg-rose-500/10 text-rose-400"
          : "border-white/10 bg-white/5 text-zinc-400"
      }`}
    >
      {breached ? (
        <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
      ) : (
        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
      )}
      {label}
    </span>
  );
}

export function InitialsAvatar({
  initials,
  size = "h-7 w-7",
  tone = "bg-white/10 text-zinc-200",
}: {
  initials: string;
  size?: string;
  tone?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${size} ${tone}`}
    >
      {initials}
    </span>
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
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-lg border border-white/10 bg-zinc-900 p-0.5">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-colors ${FOCUS_RING} ${
              active ? "bg-emerald-500/15 text-emerald-400" : "text-zinc-400 hover:text-zinc-100"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

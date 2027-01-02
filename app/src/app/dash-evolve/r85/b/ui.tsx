import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import {
  FileCheck2,
  ShieldCheck,
  ShieldX,
  Trash2,
  ClipboardCheck,
  Settings2,
  FileEdit,
  Bot,
} from "lucide-react";
import type { ActionType, Actor, Framework } from "./data";

// Safe focus-visible idiom used everywhere in this page: never `outline-none` alone, always a
// real, visible outline + offset so Tab reveals position on every control, including ones that
// only exist once a state (palette, mobile rail, row expansion) is opened.
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";

export const ACTION_META: Record<
  ActionType,
  { label: string; icon: LucideIcon; text: string; bg: string; ring: string }
> = {
  policy_ack: { label: "Policy Acknowledged", icon: FileCheck2, text: "text-blue-700", bg: "bg-blue-50", ring: "ring-blue-200" },
  access_grant: { label: "Access Granted", icon: ShieldCheck, text: "text-emerald-700", bg: "bg-emerald-50", ring: "ring-emerald-200" },
  access_revoke: { label: "Access Revoked", icon: ShieldX, text: "text-red-700", bg: "bg-red-50", ring: "ring-red-200" },
  retention_delete: { label: "Retention Deletion", icon: Trash2, text: "text-amber-700", bg: "bg-amber-50", ring: "ring-amber-200" },
  control_test: { label: "Control Test", icon: ClipboardCheck, text: "text-violet-700", bg: "bg-violet-50", ring: "ring-violet-200" },
  config_change: { label: "Config Change", icon: Settings2, text: "text-zinc-700", bg: "bg-zinc-100", ring: "ring-zinc-300" },
  policy_update: { label: "Policy Updated", icon: FileEdit, text: "text-cyan-700", bg: "bg-cyan-50", ring: "ring-cyan-200" },
};

export const FRAMEWORK_META: Record<Framework, { label: string }> = {
  SOC2: { label: "SOC 2" },
  ISO27001: { label: "ISO 27001" },
};

export function ActionBadge({ type }: { type: ActionType }) {
  const meta = ACTION_META[type];
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-medium ring-1 ring-inset ${meta.text} ${meta.bg} ${meta.ring}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export function Avatar({ actor, size = 28 }: { actor: Actor; size?: number }) {
  if (!actor.photoId) {
    return (
      <span
        className="flex shrink-0 items-center justify-center rounded-full bg-zinc-800 text-zinc-50"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <Bot className="h-3.5 w-3.5" />
      </span>
    );
  }
  return (
    // Fixed-size, overflow-hidden, color-reserved wrapper: if the remote photo fails to load,
    // its alt text is clipped to this circle instead of spilling into the row text beside it
    // (the exact failure mode page-brief-core calls out for broken remote images).
    <span
      className="inline-block shrink-0 overflow-hidden rounded-full border border-zinc-200 bg-zinc-100 align-middle"
      style={{ width: size, height: size }}
    >
      <Image
        src={`https://images.unsplash.com/photo-${actor.photoId}?w=${size * 2}&h=${size * 2}&fit=crop&crop=faces&q=80`}
        alt={actor.name}
        width={size}
        height={size}
        className="h-full w-full object-cover"
      />
    </span>
  );
}

export function FilterChip({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-xs font-medium transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
        active
          ? "border-blue-600 bg-blue-600 text-white"
          : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50"
      }`}
    >
      {label}
      <span
        className={`tabular-nums ${active ? "text-blue-100" : "text-zinc-400"}`}
      >
        {count}
      </span>
    </button>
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
    <div role="group" aria-label={label} className="flex items-center gap-0.5 rounded-lg bg-zinc-100 p-0.5">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`h-7 rounded-md px-2.5 text-xs font-medium transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
              active ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

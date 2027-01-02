import { CheckCircle2, XCircle, RotateCw, SkipForward } from "lucide-react";
import type { RunStatus } from "../data";

const CONFIG: Record<
  RunStatus,
  { label: string; icon: typeof CheckCircle2; className: string }
> = {
  succeeded: {
    label: "Succeeded",
    icon: CheckCircle2,
    className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  },
  failed: {
    label: "Failed",
    icon: XCircle,
    className: "bg-red-50 text-red-700 ring-red-600/20",
  },
  retrying: {
    label: "Retrying",
    icon: RotateCw,
    className: "bg-amber-50 text-amber-700 ring-amber-600/20",
  },
  skipped: {
    label: "Skipped",
    icon: SkipForward,
    className: "bg-zinc-100 text-zinc-600 ring-zinc-500/20",
  },
};

export function StatusBadge({ status, size = "md" }: { status: RunStatus; size?: "sm" | "md" }) {
  const config = CONFIG[status];
  const Icon = config.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ring-1 ring-inset ${config.className} ${
        size === "sm" ? "px-1.5 py-0.5 text-[11px]" : "px-2 py-1 text-xs"
      }`}
    >
      <Icon className={size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5"} aria-hidden="true" />
      {config.label}
    </span>
  );
}

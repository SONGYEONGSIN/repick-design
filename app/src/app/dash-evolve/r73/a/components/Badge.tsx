import { AlertTriangle } from "lucide-react";
import type { ReturnStatus } from "../lib/data";

const STATUS_STYLE: Record<ReturnStatus, string> = {
  "Awaiting drop-off": "bg-zinc-100 text-zinc-700 border-zinc-200",
  "In transit": "bg-sky-50 text-sky-700 border-sky-200",
  Received: "bg-violet-50 text-violet-700 border-violet-200",
  Inspecting: "bg-amber-50 text-amber-800 border-amber-200",
  Refunded: "bg-green-50 text-green-700 border-green-200",
  Rejected: "bg-red-50 text-red-700 border-red-200",
};

export function StatusBadge({ status }: { status: ReturnStatus }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[status]}`}
    >
      {status}
    </span>
  );
}

export function FlagBadge() {
  return (
    <span
      role="img"
      aria-label="Flagged for fraud review"
      title="Flagged for fraud review"
      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-700"
    >
      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
    </span>
  );
}

import type { ExperimentStatus } from "../lib/data";
import { STATUS_LABEL } from "../lib/data";

const TONE: Record<ExperimentStatus, string> = {
  running: "bg-indigo-50 text-indigo-700",
  concluded: "bg-zinc-100 text-zinc-600",
  "needs-review": "bg-amber-50 text-amber-800",
};

const DOT: Record<ExperimentStatus, string> = {
  running: "bg-indigo-600",
  concluded: "bg-zinc-400",
  "needs-review": "bg-amber-600",
};

export default function StatusBadge({ status }: { status: ExperimentStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${TONE[status]}`}>
      <span className={`inline-flex h-1.5 w-1.5 shrink-0 rounded-full ${DOT[status]}`} aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  );
}

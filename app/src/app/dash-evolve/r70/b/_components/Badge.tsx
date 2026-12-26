import type { BudgetStatus } from "../data";
import { STATUS_LABEL } from "../data";

const STATUS_STYLE: Record<BudgetStatus, string> = {
  under: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "on-track": "bg-zinc-100 text-zinc-700 border-zinc-200",
  over: "bg-amber-50 text-amber-800 border-amber-200",
};

export function StatusBadge({ status }: { status: BudgetStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${STATUS_STYLE[status]}`}
    >
      <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-current" aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  );
}

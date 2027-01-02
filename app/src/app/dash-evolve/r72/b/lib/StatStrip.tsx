import { CalendarDays, PenLine, CircleAlert, CircleCheckBig } from "lucide-react";
import type { ComponentType } from "react";

interface Tile {
  key: string;
  label: string;
  value: number;
  hint: string;
  Icon: ComponentType<{ className?: string }>;
  warn?: boolean;
}

export default function StatStrip({
  scheduledThisWeek,
  inReview,
  overdueCount,
  publishedMtd,
}: {
  scheduledThisWeek: number;
  inReview: number;
  overdueCount: number;
  publishedMtd: number;
}) {
  const tiles: Tile[] = [
    {
      key: "scheduled",
      label: "Scheduled this week",
      value: scheduledThisWeek,
      hint: "Dec 8–14",
      Icon: CalendarDays,
    },
    {
      key: "review",
      label: "In review",
      value: inReview,
      hint: "Awaiting sign-off",
      Icon: PenLine,
    },
    {
      key: "overdue",
      label: "Overdue",
      value: overdueCount,
      hint: "Past date, not live",
      Icon: CircleAlert,
      warn: overdueCount > 0,
    },
    {
      key: "published",
      label: "Published, month to date",
      value: publishedMtd,
      hint: "December",
      Icon: CircleCheckBig,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {tiles.map((tile) => (
        <div
          key={tile.key}
          className="min-w-0 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm"
        >
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                tile.warn ? "bg-lime-100 text-lime-700" : "bg-zinc-50 text-zinc-500"
              }`}
              aria-hidden="true"
            >
              <tile.Icon className="h-4 w-4" />
            </span>
            <span className="truncate text-sm text-zinc-500">{tile.label}</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold tabular-nums text-zinc-900">{tile.value}</span>
            <span className="truncate text-xs text-zinc-500">{tile.hint}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

"use client";

import { AlertTriangle, TrendingUp, UsersRound } from "lucide-react";
import { MONTH_TOTALS } from "./data";
import { Card } from "./ui";
import { Sparkline } from "./Sparkline";

function Tile({
  label,
  value,
  sub,
  icon: Icon,
  tone = "zinc",
}: {
  label: string;
  value: string;
  sub: string;
  icon: typeof UsersRound;
  tone?: "zinc" | "rose";
}) {
  return (
    <Card className="flex flex-col gap-2 p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-zinc-400">{label}</p>
        <Icon className={`size-4 ${tone === "rose" ? "text-rose-400" : "text-zinc-400"}`} aria-hidden="true" />
      </div>
      <p className="text-2xl font-semibold tabular-nums text-zinc-50">{value}</p>
      <p className="text-xs text-zinc-400">{sub}</p>
    </Card>
  );
}

export function StatStrip() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <Tile
        label="Scheduled, October"
        value={`${MONTH_TOTALS.scheduled.toLocaleString("en-US")}`}
        sub={`of ${MONTH_TOTALS.target.toLocaleString("en-US")} target staff-days`}
        icon={UsersRound}
      />
      <Tile
        label="Understaffed days"
        value={`${MONTH_TOTALS.underDays}`}
        sub="below 90% of target coverage"
        icon={AlertTriangle}
        tone="rose"
      />
      <Tile
        label="Overstaffed days"
        value={`${MONTH_TOTALS.overDays}`}
        sub="above 115% of target coverage"
        icon={TrendingUp}
      />
      <Card className="col-span-2 flex flex-col gap-1.5 p-4 xl:col-span-1">
        <p className="text-xs font-medium text-zinc-400">Weekly scheduled vs. target</p>
        <Sparkline />
      </Card>
    </div>
  );
}

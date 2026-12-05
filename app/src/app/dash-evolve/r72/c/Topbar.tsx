"use client";

import { Activity, ChartLine, Database, Gauge } from "lucide-react";
import { POOLS, poolStatus } from "./data";
import { NUM, TEXT_AUX, TEXT_PRIMARY, TRANSITION, cx } from "./tokens";
import { ToggleGroup } from "./ui";

export type MobileTab = "pools" | "chart" | "feed";

const MOBILE_TAB_OPTIONS = [
  { id: "pools" as MobileTab, label: "Pools", Icon: Database },
  { id: "chart" as MobileTab, label: "Chart", Icon: ChartLine },
  { id: "feed" as MobileTab, label: "Activity", Icon: Activity },
];

export default function Topbar({ mobileTab, onMobileTabChange }: { mobileTab: MobileTab; onMobileTabChange: (tab: MobileTab) => void }) {
  const atRiskCount = POOLS.filter((p) => poolStatus(p) === "at_risk").length;

  return (
    <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white">
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className={cx(TRANSITION, "flex size-8 items-center justify-center rounded-lg bg-sky-700 text-white")}>
            <Gauge size={16} aria-hidden="true" />
          </span>
          <div>
            <h1 className={cx("text-sm font-bold leading-tight", TEXT_PRIMARY)}>Baseload</h1>
            <p className={cx("text-[11px] font-medium leading-tight", TEXT_AUX)}>Capacity Trading Desk</p>
          </div>
        </div>
        <p className={cx("hidden text-xs font-semibold sm:block", NUM, TEXT_AUX)}>
          {POOLS.length} pools monitored ·{" "}
          <span className={atRiskCount > 0 ? "text-rose-700" : TEXT_AUX}>
            {atRiskCount} at risk
          </span>
        </p>
      </div>
      <nav aria-label="Pane switcher" className="flex items-center gap-2 border-t border-zinc-200 px-4 py-2 sm:px-6 lg:hidden">
        <ToggleGroup options={MOBILE_TAB_OPTIONS} value={mobileTab} onChange={onMobileTabChange} ariaLabel="Switch visible pane" />
      </nav>
    </header>
  );
}

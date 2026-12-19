"use client";

import { useState } from "react";
import ActivityFeed from "./ActivityFeed";
import Inspector from "./Inspector";
import PoolRail from "./PoolRail";
import Topbar, { type MobileTab } from "./Topbar";
import { POOLS } from "./data";
import { cx } from "./tokens";
import { Card } from "./ui";
import UtilizationChart from "./UtilizationChart";

/**
 * Baseload — three independent panes over one set of capacity pools.
 *
 * `selectedId` drives ONLY the chart's series. `pinnedId` drives ONLY the inspector card at the
 * top of the right-hand pane, and changes only through an explicit pin click in the rail — never
 * through selection or hover. They start on different pools on purpose. The rail's own sort and
 * filter state, the chart's own time-period and crosshair state, and the activity feed's own
 * event-type filter are all local to those components and read none of this — see the
 * INDEPENDENCE NOTE comment in PoolRail.tsx, UtilizationChart.tsx and ActivityFeed.tsx.
 */
export default function BaseloadClient() {
  const [selectedId, setSelectedId] = useState<string>("a1");
  const [pinnedId, setPinnedId] = useState<string>("c2");
  const [mobileTab, setMobileTab] = useState<MobileTab>("chart");

  const selectedPool = POOLS.find((p) => p.id === selectedId) ?? POOLS[0];
  const pinnedPool = POOLS.find((p) => p.id === pinnedId) ?? POOLS[0];

  function handlePin(id: string) {
    setPinnedId((cur) => (cur === id ? cur : id));
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Topbar mobileTab={mobileTab} onMobileTabChange={setMobileTab} />

      <main className="flex flex-1 flex-col gap-5 px-4 py-5 sm:px-6 lg:flex-row">
        <div className={cx("w-full lg:w-[272px] lg:shrink-0", mobileTab === "pools" ? "block" : "hidden lg:block")}>
          <Card padded={false} className="h-full">
            <PoolRail selectedId={selectedId} pinnedId={pinnedId} onSelect={setSelectedId} onPin={handlePin} />
          </Card>
        </div>

        <div className={cx("w-full min-w-0 lg:flex-1", mobileTab === "chart" ? "block" : "hidden lg:block")}>
          <Card padded={false} className="h-full">
            <UtilizationChart pool={selectedPool} />
          </Card>
        </div>

        <div className={cx("w-full lg:w-[336px] lg:shrink-0", mobileTab === "feed" ? "block" : "hidden lg:block")}>
          <Card padded={false} className="flex h-full flex-col">
            <Inspector pool={pinnedPool} onViewInChart={() => setSelectedId(pinnedId)} />
            <ActivityFeed />
          </Card>
        </div>
      </main>
    </div>
  );
}

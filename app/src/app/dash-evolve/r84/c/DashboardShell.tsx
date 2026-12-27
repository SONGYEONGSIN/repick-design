"use client";

import { useCallback, useMemo, useState } from "react";
import { Building2, Clock3, Gauge, Wallet } from "lucide-react";
import { VENDORS, computeFleetStats, compactCurrencyFormat, type Vendor } from "./data";
import { Sidebar, SidebarDrawer } from "./Sidebar";
import { Topbar } from "./Topbar";
import { VendorRail } from "./VendorRail";
import { DetailPane } from "./DetailPane";
import { CommandPalette } from "./CommandPalette";
import { Card } from "./ui";
import { useCommandShortcut } from "./hooks";

type MobilePane = "list" | "detail";

export function DashboardShell() {
  // Axis 1 — raw selection id. Used only to self-highlight the active row in the rail.
  const [selectedId, setSelectedId] = useState<string>(VENDORS[0].id);
  // Axis 2 — resolved from the id above, and threaded ONLY into the detail pane. The rail's own
  // filter/sort state and the chart's own hover/period state are intentionally separate hooks
  // living in VendorRail.tsx and QualityChart.tsx — neither is derived from `selectedId`.
  const selectedVendor = useMemo<Vendor>(
    () => VENDORS.find((vendor) => vendor.id === selectedId) ?? VENDORS[0],
    [selectedId]
  );

  const [mobilePane, setMobilePane] = useState<MobilePane>("detail");
  const [navOpen, setNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const handleSelect = useCallback((id: string) => {
    setSelectedId(id);
    setMobilePane("detail");
  }, []);

  const handlePaletteSelect = useCallback((vendor: Vendor) => {
    setSelectedId(vendor.id);
    setMobilePane("detail");
  }, []);

  const openPalette = useCallback(() => setPaletteOpen(true), []);
  useCommandShortcut(openPalette);

  const stats = computeFleetStats();

  return (
    <div className="flex h-dvh overflow-hidden bg-zinc-950 text-zinc-50">
      <Sidebar />
      <SidebarDrawer open={navOpen} onClose={() => setNavOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenPalette={openPalette} onOpenNav={() => setNavOpen(true)} />

        <div className="shrink-0 border-b border-white/10 px-4 py-4 sm:px-6 lg:px-8">
          <h1 className="text-lg font-semibold tracking-tight text-zinc-50">Vendor contracts</h1>
          <p className="mt-0.5 text-sm text-zinc-400">
            Sourcing partners repick buys resale and consignment lots from — contract terms, intake quality and shipments.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatTile icon={Building2} label="Active vendors" value={String(stats.activeCount)} sublabel={`of ${stats.totalCount} total`} />
            <StatTile icon={Clock3} label="Expiring ≤60d" value={String(stats.expiringCount)} sublabel="needs renewal action" />
            <StatTile icon={Gauge} label="Avg quality score" value={`${stats.avgQuality}/100`} sublabel="across all vendors" />
            <StatTile icon={Wallet} label="Open contract value" value={compactCurrencyFormat.format(stats.openContractValue)} sublabel="active + expiring" />
          </div>
        </div>

        <div className="flex min-h-0 flex-1">
          <VendorRail
            selectedId={selectedId}
            onSelect={handleSelect}
            className={mobilePane === "detail" ? "hidden lg:flex" : "flex"}
          />
          <DetailPane
            vendor={selectedVendor}
            onBack={() => setMobilePane("list")}
            className={mobilePane === "list" ? "hidden lg:flex" : "flex"}
          />
        </div>
      </div>

      {paletteOpen ? (
        <CommandPalette onClose={() => setPaletteOpen(false)} onSelect={handlePaletteSelect} />
      ) : null}
    </div>
  );
}

function StatTile({
  icon: Icon,
  label,
  value,
  sublabel,
}: {
  icon: typeof Building2;
  label: string;
  value: string;
  sublabel: string;
}) {
  return (
    <Card className="flex items-center gap-3 p-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-300">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-xs text-zinc-400">{label}</span>
        <span className="block truncate text-base font-semibold text-zinc-50">{value}</span>
        <span className="block truncate text-[11px] text-zinc-400">{sublabel}</span>
      </span>
    </Card>
  );
}

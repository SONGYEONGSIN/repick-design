"use client";

import { useCallback, useEffect, useState } from "react";
import { CommandPalette } from "./CommandPalette";
import { DetailPanel } from "./DetailPanel";
import { FleetRail } from "./FleetRail";
import { MapCanvas } from "./MapCanvas";
import { MapToolbar, type MapLayer } from "./MapToolbar";
import { Sidebar, type NavKey } from "./Sidebar";
import { Topbar } from "./Topbar";
import { QUICK_ACTIONS, VEHICLES } from "./data";

type DetailTab = "overview" | "stops";

export function RoutehiveConsole() {
  const [activeNav, setActiveNav] = useState<NavKey>("console");
  const [workspace, setWorkspace] = useState("Routehive \u2014 Pacific Northwest");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [dispatched, setDispatched] = useState(false);

  const [selectedVehicleId, setSelectedVehicleId] = useState(VEHICLES[0].id);
  const [detailTab, setDetailTab] = useState<DetailTab>("overview");
  const [mapLayer, setMapLayer] = useState<MapLayer>("capacity");

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const handleSelectVehicle = useCallback((id: string) => setSelectedVehicleId(id), []);

  const handleRunAction = useCallback((actionId: (typeof QUICK_ACTIONS)[number]["id"]) => {
    if (actionId === "layer-capacity") setMapLayer("capacity");
    else if (actionId === "layer-ontime") setMapLayer("ontime");
    else if (actionId === "tab-stops") setDetailTab("stops");
    else if (actionId === "tab-overview") setDetailTab("overview");
  }, []);

  return (
    <div className="flex h-dvh min-h-0 w-full bg-zinc-50 text-zinc-900">
      <Sidebar
        activeNav={activeNav}
        onNavChange={setActiveNav}
        workspace={workspace}
        onWorkspaceChange={setWorkspace}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenPalette={() => setPaletteOpen(true)}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onDispatchStop={() => setDispatched(true)}
          dispatched={dispatched}
        />

        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-zinc-200 bg-white px-4 py-3">
          <div className="min-w-0">
            <h1 className="truncate font-[var(--font-display-grotesk)] text-[19px] font-semibold tracking-tight text-zinc-900">
              Operations console
            </h1>
            <p className="mt-0.5 text-[12px] text-zinc-600">
              {`${workspace.replace("Routehive \u2014 ", "")} \u00b7 dispatch & territory overview`}
            </p>
          </div>
        </div>

        <MapToolbar layer={mapLayer} onLayerChange={setMapLayer} />

        {/*
          Fixed-height rows instead of a viewport-stretched grid: every
          dimension this page's map depends on is a literal constant (see
          geo.ts + MapCanvas.tsx), never something derived from however tall
          the browser window happens to be. That is what makes the marker
          minimum-separation math in geo.ts/data.ts hand-verifiable instead
          of an assumption.
        */}
        <main className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-2 xl:flex-row xl:p-3">
          <div className="h-[420px] min-w-0 xl:h-[470px] xl:flex-1">
            <MapCanvas selectedVehicleId={selectedVehicleId} onSelectVehicle={handleSelectVehicle} layer={mapLayer} />
          </div>
          <div className="h-[320px] min-w-0 xl:h-[470px] xl:w-[232px] xl:shrink-0">
            <FleetRail selectedVehicleId={selectedVehicleId} onSelectVehicle={handleSelectVehicle} />
          </div>
          <div className="h-[440px] min-w-0 xl:h-[470px] xl:w-[300px] xl:shrink-0">
            <DetailPanel selectedVehicleId={selectedVehicleId} activeTab={detailTab} onTabChange={setDetailTab} />
          </div>
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectVehicle={handleSelectVehicle}
        onRunAction={handleRunAction}
      />
    </div>
  );
}

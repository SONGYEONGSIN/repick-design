"use client";

import { useEffect, useState } from "react";
import { Clock3, PinOff, Server, Siren } from "lucide-react";
import { MobileSidebarDrawer, Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { CommandPalette, type PaletteCommand } from "./CommandPalette";
import { HeroStats } from "./HeroStats";
import { ServiceSloGrid } from "./ServiceSloGrid";
import { IncidentsPanel } from "./IncidentsPanel";
import { ServiceDirectoryTable } from "./ServiceDirectoryTable";
import { PERIOD_OPTIONS, SERVICES, SERVICE_ORDER, type PeriodKey, periodMetrics } from "./data";

/**
 * Macro layout: hero + inline stats on top (no single dominant chart anywhere on this page — the
 * composite SLO figure and its four inline tiles are the only "chart-adjacent" surface in the top
 * region, and none of them individually exceeds a small fraction of the page), the service SLO
 * grid plus the incidents panel it feeds below that, and the full service directory table at the
 * bottom. Fluid 12-col grid, no `max-w` cap anywhere.
 *
 * Two selection axes, fully independent:
 * 1. `pinnedServiceId` — set only by clicking a card in the SLO grid (or a palette command). It
 *    drives the incidents panel and nothing else: not the hero, not the directory table's rows,
 *    sort, or filters.
 * 2. Every sparkline's own hover/focus inspector — entirely local state inside
 *    `InspectableSparkline`, declared once per sparkline instance (one per SLO card, one per
 *    directory-table row). None of them ever reads or sets `pinnedServiceId`.
 *
 * The reporting-window toggle (7D/30D/90D) is a third, independent control: it only recomputes the
 * hero card's own numbers via `periodMetrics`. The SLO grid always reports a fixed 14-day window,
 * and the directory table always reports "today" / a fixed 7-day latency average — neither one
 * reacts to the hero's toggle.
 */
export function TarnClient() {
  const [period, setPeriod] = useState<PeriodKey>("30d");
  const [pinnedServiceId, setPinnedServiceId] = useState<string | null>("checkout-flow");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [declared, setDeclared] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function togglePinService(id: string) {
    setPinnedServiceId((current) => (current === id ? null : id));
  }

  function declareIncident() {
    setDeclared(true);
    window.setTimeout(() => setDeclared(false), 1800);
  }

  const metrics = periodMetrics(PERIOD_OPTIONS.find((o) => o.value === period)?.days ?? 30);

  const commands: PaletteCommand[] = [
    ...SERVICE_ORDER.map((id) => {
      const service = SERVICES.find((s) => s.id === id);
      return {
        id: `pin-${id}`,
        group: "Service SLO grid",
        label: `Pin ${service?.name ?? id} to the incidents panel`,
        hint: "Service",
        icon: Server,
        run: () => setPinnedServiceId(id),
      };
    }),
    {
      id: "unpin",
      group: "Service SLO grid",
      label: "Clear pinned service",
      hint: "Reset",
      icon: PinOff,
      run: () => setPinnedServiceId(null),
    },
    ...PERIOD_OPTIONS.map((opt) => ({
      id: `period-${opt.value}`,
      group: "Reporting window",
      label: `Show the ${opt.label} window`,
      hint: "Hero & inline stats",
      icon: Clock3,
      run: () => setPeriod(opt.value),
    })),
    {
      id: "declare",
      group: "Incidents",
      label: "Declare a new incident",
      hint: "Paging",
      icon: Siren,
      run: declareIncident,
    },
  ];

  return (
    <div className="flex min-h-dvh w-full min-w-0 bg-zinc-950 text-zinc-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-xl focus:bg-teal-500 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-zinc-950 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-zinc-950"
      >
        Skip to main content
      </a>

      <Sidebar />
      <MobileSidebarDrawer open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <Topbar onOpenPalette={() => setPaletteOpen(true)} onOpenMobileNav={() => setMobileNavOpen(true)} onDeclareIncident={declareIncident} declared={declared} />

        <main id="main-content" className="min-w-0 flex-1 bg-zinc-950">
          <div className="min-w-0 space-y-5 p-4 sm:p-6 lg:p-8">
            <div>
              <h1 className="text-xl font-semibold text-zinc-50" style={{ fontFamily: "var(--font-display-grotesk)" }}>
                Reliability overview
              </h1>
              <p className="mt-0.5 text-sm font-normal text-zinc-400">Composite SLO attainment, error-budget burn and service health, in one console.</p>
            </div>

            <HeroStats period={period} onPeriodChange={setPeriod} metrics={metrics} />

            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 min-w-0 lg:col-span-8">
                <ServiceSloGrid services={SERVICES} pinnedServiceId={pinnedServiceId} onTogglePin={togglePinService} />
              </div>
              <div className="col-span-12 min-w-0 lg:col-span-4">
                <IncidentsPanel pinnedServiceId={pinnedServiceId} onUnpin={() => setPinnedServiceId(null)} />
              </div>
            </div>

            <ServiceDirectoryTable services={SERVICES} />
          </div>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} commands={commands} />
    </div>
  );
}

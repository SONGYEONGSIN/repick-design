"use client";

import { useEffect, useState } from "react";
import CommandPalette from "./CommandPalette";
import DetailPane from "./DetailPane";
import IncidentList from "./IncidentList";
import PinnedAlertCard from "./PinnedAlertCard";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { INCIDENTS, type Alert, type Incident, type IncidentStatus, type Severity } from "./data";
import { APP_BG, TEXT_PRIMARY, cx } from "./tokens";

export default function MusterClient() {
  const [incidents, setIncidents] = useState<Incident[]>(INCIDENTS);
  const [selectedId, setSelectedId] = useState(INCIDENTS[0].id);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteMode, setPaletteMode] = useState<"search" | "declare" | null>(null);
  const [nextNum, setNextNum] = useState(242);

  // --- Sync axis #1 (ephemeral, hover/focus-driven): IncidentList sets this on
  // mouseenter/focus and clears it on mouseleave/blur. Only Topbar's PreviewPill
  // reads it. It is NEVER written by a click, and nothing about the detail pane
  // (which is driven by `selectedId` below) reads it.
  const [previewIncident, setPreviewIncident] = useState<Incident | null>(null);

  // --- Sync axis #2 (persisting, click-driven): AlertsTable's pin button sets
  // this. Only PinnedAlertCard reads it. It is keyed by alert id, not by
  // `selectedId`, and survives the user selecting a different incident in the
  // list rail — deliberately a separate variable from `selectedId`, not a shared
  // "selectedId" reused across widgets.
  const [pinnedAlert, setPinnedAlert] = useState<{ incidentId: string; alert: Alert } | null>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteMode("search");
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const selected = incidents.find((i) => i.id === selectedId) ?? incidents[0];

  function handleUpdateStatus(id: string, status: IncidentStatus) {
    setIncidents((prev) =>
      prev.map((i) => {
        if (i.id !== id) return i;
        if (status === "resolved") return { ...i, status, elapsedLabel: "Resolved just now" };
        if (status === "acknowledged") return { ...i, status };
        return { ...i, status };
      }),
    );
  }

  function handleTogglePin(incidentId: string, alert: Alert) {
    setPinnedAlert((cur) => (cur && cur.alert.id === alert.id ? null : { incidentId, alert }));
  }

  function handleDeclare(title: string, severity: Severity, service: string) {
    const id = `INC-${nextNum}`;
    const created: Incident = {
      id,
      title,
      severity,
      status: "triggered",
      service,
      startedLabel: "Just now",
      elapsedLabel: "0m elapsed",
      impactedUsers: 0,
      assignee: null,
      sparkline: [0, 0, 0, 0, 0, 1],
    };
    setIncidents((prev) => [created, ...prev]);
    setNextNum((n) => n + 1);
    setSelectedId(id);
  }

  return (
    <div className={cx("flex min-h-dvh overflow-x-hidden", APP_BG, TEXT_PRIMARY)}>
      <a
        href="#main-content"
        className="sr-only rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-50"
      >
        Skip to main content
      </a>

      <Sidebar mobileOpen={mobileNavOpen} onCloseMobile={() => setMobileNavOpen(false)} openIncidentCount={incidents.filter((i) => i.status !== "resolved").length} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenSearch={() => setPaletteMode("search")}
          onOpenDeclare={() => setPaletteMode("declare")}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onSelectIncident={setSelectedId}
          previewIncident={previewIncident ? { id: previewIncident.id, title: previewIncident.title } : null}
        />

        <main id="main-content" className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto lg:overflow-hidden">
          <div className="mx-auto grid w-full max-w-[1800px] min-h-0 flex-1 grid-cols-1 gap-4 p-4 sm:p-5 lg:grid-cols-12 lg:gap-5 lg:p-6 xl:p-8">
            <section className="min-w-0 lg:col-span-4 lg:flex lg:h-full lg:min-h-0 lg:flex-col lg:gap-4 xl:col-span-3">
              <div className="flex flex-col gap-4 lg:h-full lg:min-h-0">
                <div className="min-h-[420px] lg:min-h-0 lg:flex-1">
                  <IncidentList incidents={incidents} selectedId={selected.id} onSelect={setSelectedId} onHoverChange={setPreviewIncident} />
                </div>
                <PinnedAlertCard pinned={pinnedAlert} onUnpin={() => setPinnedAlert(null)} />
              </div>
            </section>

            <section className="min-w-0 lg:col-span-8 lg:h-full lg:min-h-0 xl:col-span-9">
              <DetailPane incident={selected} onUpdateStatus={handleUpdateStatus} pinnedAlertId={pinnedAlert?.alert.id ?? null} onTogglePin={handleTogglePin} />
            </section>
          </div>
        </main>
      </div>

      {paletteMode ? (
        <CommandPalette
          mode={paletteMode}
          incidents={incidents}
          onClose={() => setPaletteMode(null)}
          onSelectIncident={(id) => setSelectedId(id)}
          onDeclare={handleDeclare}
        />
      ) : null}
    </div>
  );
}

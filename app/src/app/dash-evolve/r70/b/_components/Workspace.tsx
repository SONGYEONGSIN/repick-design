"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { AppShell } from "./AppShell";
import { CostCenterRail } from "./CostCenterRail";
import { SegmentedControl, type SegmentOption } from "./SegmentedControl";
import { Treemap } from "./Treemap";
import { InsightsPanel } from "./InsightsPanel";
import { BreakdownTable } from "./BreakdownTable";
import { CommandPalette } from "./CommandPalette";
import { Card } from "./Card";
import { TEAMS, SERVICES, REGIONS, filteredRows, CURRENT_MONTH_LABEL, type ViewDimension } from "../data";

const VIEW_OPTIONS: SegmentOption<ViewDimension>[] = [
  { value: "service", label: "By Service" },
  { value: "team", label: "By Team" },
  { value: "region", label: "By Region" },
];

function buildCsv(teamId: string | null): string {
  const rows = filteredRows(teamId);
  const header = ["Team", "Service", "Region", "Monthly Spend (USD)", "Budget (USD)", "MoM Delta (%)", "Status"];
  const lines = [header.join(",")];
  for (const row of rows) {
    const team = TEAMS.find((t) => t.id === row.teamId)!;
    const service = SERVICES.find((s) => s.id === row.serviceId)!;
    const region = REGIONS.find((r) => r.id === row.regionId)!;
    lines.push(
      [
        `"${team.name}"`,
        `"${service.name}"`,
        `"${region.name}"`,
        row.amount,
        row.budget,
        row.deltaPct.toFixed(1),
        row.status,
      ].join(","),
    );
  }
  return lines.join("\n");
}

export function Workspace() {
  const [view, setView] = useState<ViewDimension>("service");
  const [focusedTeamId, setFocusedTeamId] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function handleExport() {
    const csv = buildCsv(focusedTeamId);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "cumulus-cost-breakdown.csv";
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }

  const focusedTeam = focusedTeamId ? TEAMS.find((t) => t.id === focusedTeamId) ?? null : null;

  return (
    <AppShell onOpenPalette={() => setPaletteOpen(true)} onExport={handleExport}>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-zinc-900">Spend Allocation</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Monthly cloud spend across services, teams, and regions — {CURRENT_MONTH_LABEL}.
        </p>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <CostCenterRail focusedTeamId={focusedTeamId} onSelect={setFocusedTeamId} />

        <div className="min-w-0 flex-1 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SegmentedControl label="Group treemap and table by" options={VIEW_OPTIONS} value={view} onChange={setView} />
            {focusedTeam ? (
              <button
                type="button"
                onClick={() => setFocusedTeamId(null)}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-800 hover:bg-emerald-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                Filtered to {focusedTeam.name}
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="sr-only">— click to clear this filter</span>
              </button>
            ) : null}
          </div>

          <Card className="min-w-0">
            <Treemap dimension={view} teamId={focusedTeamId} />
          </Card>

          <Card className="min-w-0">
            <InsightsPanel dimension={view} />
          </Card>

          <Card className="min-w-0">
            <BreakdownTable teamId={focusedTeamId} />
          </Card>
        </div>
      </div>

      {paletteOpen ? (
        <CommandPalette
          onClose={() => setPaletteOpen(false)}
          onSelectTeam={setFocusedTeamId}
          onSelectView={setView}
        />
      ) : null}
    </AppShell>
  );
}

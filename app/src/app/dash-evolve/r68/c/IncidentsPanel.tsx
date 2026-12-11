"use client";

import { useState } from "react";
import { PinOff } from "lucide-react";
import { INCIDENTS, INCIDENT_STATUS_LABEL, SEVERITY_LABEL, SERVICE_BY_ID } from "./data";
import { Card, CardTitle, FOCUS, IncidentStatusBadge, ProgressBar, SeverityBadge, Tabs } from "./ui";

type StatusTab = "all" | "open" | "resolved";
const STATUS_TABS: { value: StatusTab; label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "resolved", label: "Resolved" },
];

/**
 * Reads `pinnedServiceId` (set only by `ServiceSloGrid`) and nothing else — it never reads the
 * service directory table's sort, filter, or hover state below. Pinning a service here never
 * touches that table's rows: the table is intentionally a second, un-synced surface.
 *
 * `statusTab` is a *third*, fully local axis on top of that: it only ever re-slices the list this
 * panel already owns (the one `pinnedServiceId`-scoped set), the same way the service directory
 * table's own sort/filter never leaks back out to this panel.
 */
export function IncidentsPanel({ pinnedServiceId, onUnpin }: { pinnedServiceId: string | null; onUnpin: () => void }) {
  const [statusTab, setStatusTab] = useState<StatusTab>("all");
  const service = pinnedServiceId ? SERVICE_BY_ID[pinnedServiceId] : null;
  const scoped = service ? INCIDENTS.filter((inc) => inc.serviceId === service.id) : INCIDENTS.slice(0, 5);
  const resolvedCount = scoped.filter((inc) => inc.status === "resolved").length;
  const incidents = statusTab === "all" ? scoped : statusTab === "resolved" ? scoped.filter((inc) => inc.status === "resolved") : scoped.filter((inc) => inc.status !== "resolved");

  return (
    <Card className="flex h-full min-w-0 flex-col">
      <div className="flex min-w-0 items-start justify-between gap-2">
        <div className="min-w-0">
          <CardTitle>Recent incidents</CardTitle>
          <p className="mt-0.5 truncate text-xs font-normal text-zinc-400">{service ? service.name : "Across all services"}</p>
        </div>
        {service && (
          <button type="button" onClick={onUnpin} className={`${FOCUS} flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-zinc-400 hover:bg-white/5 hover:text-zinc-50`}>
            <PinOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Clear
          </button>
        )}
      </div>

      <div className="mt-3 min-w-0">
        <div className="flex min-w-0 items-center justify-between gap-2 text-xs font-normal text-zinc-400">
          <span>
            {resolvedCount} of {scoped.length} resolved
          </span>
        </div>
        <div className="mt-1.5">
          <ProgressBar value={resolvedCount} max={Math.max(1, scoped.length)} label={`${resolvedCount} of ${scoped.length} incidents resolved`} tone={resolvedCount === scoped.length ? "teal" : "amber"} />
        </div>
      </div>

      <div className="mt-3">
        <Tabs label="Filter incidents by status" tabs={STATUS_TABS} value={statusTab} onChange={setStatusTab} />
      </div>

      <div className="mt-3 min-w-0 flex-1 space-y-2.5 overflow-y-auto">
        {incidents.length === 0 && (
          <p className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-6 text-center text-sm font-normal text-zinc-400">
            No {statusTab === "all" ? "" : `${statusTab} `}incidents recorded for {service?.name ?? "these services"}.
          </p>
        )}
        {incidents.map((inc) => (
          <div key={inc.id} className="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
            <div className="flex min-w-0 items-start justify-between gap-2">
              <span className="flex min-w-0 flex-wrap items-center gap-1.5">
                <SeverityBadge severity={inc.severity} label={SEVERITY_LABEL[inc.severity]} />
                {!service && <span className="truncate text-xs font-medium text-zinc-300">{SERVICE_BY_ID[inc.serviceId]?.name}</span>}
              </span>
              <IncidentStatusBadge status={inc.status} label={INCIDENT_STATUS_LABEL[inc.status]} />
            </div>
            <p className="mt-1.5 text-sm font-normal text-zinc-50">{inc.summary}</p>
            <p className="mt-1 text-xs font-normal tabular-nums text-zinc-400">
              {inc.openedLabel} &middot; {inc.durationLabel}
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}

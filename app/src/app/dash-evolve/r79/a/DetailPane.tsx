"use client";

import { Check, CircleCheck, Users } from "lucide-react";
import { useState } from "react";
import type { Alert, Incident, IncidentStatus } from "./data";
import { ALERTS_BY_INCIDENT, POSTMORTEM_BY_INCIDENT, RESPONDERS, TIMELINE_BY_INCIDENT, formatCount } from "./data";
import { ACCENT_SOLID, BORDER, FOCUS, HOVER_BG, NUM, PANEL_BG, TEXT_AUX, TEXT_MUTED, TEXT_PRIMARY, TRANSITION, cx } from "./tokens";
import { SeverityBadge, StatusBadge } from "./ui";
import OverviewTab from "./OverviewTab";
import AlertsTable from "./AlertsTable";
import TimelineTab from "./TimelineTab";
import PostmortemTab from "./PostmortemTab";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "alerts", label: "Alerts" },
  { id: "timeline", label: "Timeline" },
  { id: "postmortem", label: "Postmortem" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export default function DetailPane({
  incident,
  onUpdateStatus,
  pinnedAlertId,
  onTogglePin,
}: {
  incident: Incident;
  onUpdateStatus: (id: string, status: IncidentStatus) => void;
  pinnedAlertId: string | null;
  onTogglePin: (incidentId: string, alert: Alert) => void;
}) {
  const [tab, setTab] = useState<TabId>("overview");
  const alerts = ALERTS_BY_INCIDENT[incident.id] ?? [];
  const firingCount = alerts.filter((a) => a.status === "firing").length;
  const events = TIMELINE_BY_INCIDENT[incident.id] ?? [];
  const postmortem = POSTMORTEM_BY_INCIDENT[incident.id];
  const responder = incident.assignee ? RESPONDERS[incident.assignee] : null;

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <div className={cx("shrink-0 rounded-2xl border p-4 sm:p-5", BORDER, PANEL_BG)}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className={cx("text-xs font-normal tabular-nums", TEXT_AUX)}>{incident.id}</span>
              <SeverityBadge severity={incident.severity} />
              <StatusBadge status={incident.status} />
            </div>
            <h2 className={cx("mt-1.5 text-lg font-semibold leading-snug tracking-tight sm:text-xl", TEXT_PRIMARY)}>{incident.title}</h2>
            <p className={cx("mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-normal", TEXT_AUX)}>
              <span>{incident.service}</span>
              <span className="flex items-center gap-1">
                <Users size={12} aria-hidden="true" />
                <span className={NUM}>{formatCount(incident.impactedUsers)} users affected</span>
              </span>
              {responder ? <span>Assigned to {responder.name}</span> : <span>Unassigned</span>}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {incident.status === "triggered" ? (
              <button type="button" onClick={() => onUpdateStatus(incident.id, "acknowledged")} className={cx("flex h-10 items-center gap-1.5 rounded-lg px-3.5 text-sm font-semibold", ACCENT_SOLID, TRANSITION, FOCUS)}>
                <Check size={15} aria-hidden="true" />
                Acknowledge
              </button>
            ) : null}
            {incident.status === "acknowledged" || incident.status === "investigating" ? (
              <button
                type="button"
                onClick={() => onUpdateStatus(incident.id, "resolved")}
                className={cx("flex h-10 items-center gap-1.5 rounded-lg border px-3.5 text-sm font-medium", BORDER, TEXT_MUTED, HOVER_BG, TRANSITION, FOCUS)}
              >
                <CircleCheck size={15} aria-hidden="true" />
                Mark resolved
              </button>
            ) : null}
            {incident.status === "resolved" ? (
              <button
                type="button"
                onClick={() => onUpdateStatus(incident.id, "investigating")}
                className={cx("flex h-10 items-center gap-1.5 rounded-lg border px-3.5 text-sm font-medium", BORDER, TEXT_MUTED, HOVER_BG, TRANSITION, FOCUS)}
              >
                Reopen
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div role="tablist" aria-label="Incident detail sections" className={cx("flex shrink-0 items-center gap-1 overflow-x-auto rounded-xl border p-1", BORDER, PANEL_BG)}>
        {TABS.map((t) => {
          const active = tab === t.id;
          const count = t.id === "alerts" ? firingCount : t.id === "timeline" ? events.length : null;
          return (
            <button
              key={t.id}
              id={`tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`panel-${t.id}`}
              onClick={() => setTab(t.id)}
              className={cx(
                "flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm",
                TRANSITION,
                FOCUS,
                active ? "bg-amber-400/10 font-semibold text-amber-300" : cx("font-normal", TEXT_MUTED, "hover:bg-white/[0.06]"),
              )}
            >
              {t.label}
              {count !== null && count > 0 ? (
                <span className={cx("rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none tabular-nums", active ? "bg-amber-400/20 text-amber-200" : "bg-white/[0.08] text-zinc-300")}>{count}</span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pb-1">
        <div id="panel-overview" role="tabpanel" aria-labelledby="tab-overview" hidden={tab !== "overview"}>
          {tab === "overview" ? <OverviewTab incident={incident} /> : null}
        </div>
        <div id="panel-alerts" role="tabpanel" aria-labelledby="tab-alerts" hidden={tab !== "alerts"}>
          {tab === "alerts" ? <AlertsTable incidentId={incident.id} alerts={alerts} pinnedAlertId={pinnedAlertId} onTogglePin={onTogglePin} /> : null}
        </div>
        <div id="panel-timeline" role="tabpanel" aria-labelledby="tab-timeline" hidden={tab !== "timeline"}>
          {tab === "timeline" ? <TimelineTab events={events} incidentId={incident.id} /> : null}
        </div>
        <div id="panel-postmortem" role="tabpanel" aria-labelledby="tab-postmortem" hidden={tab !== "postmortem"}>
          {tab === "postmortem" ? <PostmortemTab incidentId={incident.id} postmortem={postmortem} /> : null}
        </div>
      </div>
    </div>
  );
}

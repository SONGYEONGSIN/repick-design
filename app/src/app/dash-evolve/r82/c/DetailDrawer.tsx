"use client";

import {
  BarChart3,
  CreditCard,
  FolderKanban,
  LifeBuoy,
  Plug,
  Receipt,
  Users,
  Workflow,
  X,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef } from "react";
import type { ModuleId } from "./Sidebar";
import type { WorkspaceData } from "./data";
import {
  formatNumber,
  formatPercent,
  formatUsd,
  formatUsdCompact,
} from "./format";
import { Sparkline } from "./Sparkline";
import { TicketTable } from "./TicketTable";
import {
  Badge,
  IconButton,
  ProgressBar,
  SectionEyebrow,
  trapTabKey,
} from "./ui";

const TITLES: Record<
  Exclude<ModuleId, "home">,
  { label: string; icon: typeof Users }
> = {
  payments: { label: "Payments", icon: CreditCard },
  team: { label: "Team", icon: Users },
  projects: { label: "Projects", icon: FolderKanban },
  reports: { label: "Reports", icon: BarChart3 },
  integrations: { label: "Integrations", icon: Plug },
  automations: { label: "Automations", icon: Workflow },
  support: { label: "Support", icon: LifeBuoy },
  billing: { label: "Billing", icon: Receipt },
};

export function DetailDrawer({
  moduleId,
  workspace,
  onClose,
}: {
  moduleId: Exclude<ModuleId, "home"> | null;
  workspace: WorkspaceData;
  onClose: () => void;
}) {
  const headingId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (moduleId) {
      closeRef.current?.focus();
    }
  }, [moduleId]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && moduleId) onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [moduleId, onClose]);

  if (!moduleId) return null;
  const { label, icon: Icon } = TITLES[moduleId];
  const w = workspace;

  return (
    <div className="fixed inset-0 z-40">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close detail panel"
        onClick={onClose}
        className="absolute inset-0 bg-zinc-900/40"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        onKeyDown={(e) => trapTabKey(e, panelRef.current)}
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-zinc-200 bg-white shadow-2xl ${
          moduleId === "support" ? "sm:max-w-2xl" : "sm:max-w-lg"
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2
              id={headingId}
              className="truncate text-base font-bold text-zinc-900"
            >
              {label}
            </h2>
          </div>
          <IconButton
            ref={closeRef}
            onClick={onClose}
            aria-label="Close detail panel"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </IconButton>
        </div>

        <div className="flex-1 px-5 py-5">
          {moduleId === "payments" && (
            <div className="space-y-5">
              <div>
                <SectionEyebrow>Collected this month</SectionEyebrow>
                <p className="mt-1 text-[28px] font-bold tabular-nums text-zinc-900">
                  {formatUsdCompact(w.payments.collected)}
                </p>
                <div className="mt-2">
                  <Sparkline
                    values={w.payments.series}
                    labels={w.payments.series.map((_, i) => `Month ${i + 1}`)}
                    width={360}
                    height={72}
                    ariaLabel="Monthly collected revenue trend"
                    formatValue={(v) => formatUsdCompact(v)}
                    className="max-w-full"
                  />
                </div>
              </div>
              <dl className="grid grid-cols-3 gap-3">
                <StatTile
                  label="Collected"
                  value={formatUsdCompact(w.payments.collected)}
                />
                <StatTile
                  label="Pending"
                  value={formatUsdCompact(w.payments.pending)}
                  tone="warn"
                />
                <StatTile
                  label="Failed"
                  value={formatUsdCompact(w.payments.failed)}
                  tone="bad"
                />
              </dl>
              <p className="rounded-lg bg-zinc-50 px-3 py-2.5 text-sm text-zinc-700">
                <span className="font-semibold tabular-nums">
                  {w.payments.pendingPayouts}
                </span>{" "}
                payouts are pending bank transfer.
              </p>
            </div>
          )}

          {moduleId === "team" && (
            <div className="space-y-5">
              <dl className="grid grid-cols-3 gap-3">
                <StatTile label="Active" value={String(w.team.active)} />
                <StatTile label="Invited" value={String(w.team.invited)} />
                <StatTile label="Online now" value={String(w.team.onlineNow)} />
              </dl>
              <div>
                <SectionEyebrow>Members</SectionEyebrow>
                <ul className="mt-2 divide-y divide-zinc-100 rounded-lg border border-zinc-200">
                  {w.team.members.map((m) => (
                    <li
                      key={m.name}
                      className="flex items-center gap-3 px-3 py-2.5"
                    >
                      <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-zinc-200">
                        <Image
                          src={`https://images.unsplash.com/photo-${m.avatarId}?w=72&h=72&fit=crop&crop=faces&q=80`}
                          alt=""
                          fill
                          sizes="36px"
                          className="object-cover"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-zinc-900">
                          {m.name}
                        </span>
                        <span className="block truncate text-xs text-zinc-600">
                          {m.role}
                        </span>
                      </span>
                      <Badge tone={m.online ? "connected" : "neutral"}>
                        {m.online ? "Online" : "Offline"}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {moduleId === "projects" && (
            <div className="space-y-4">
              <p className="text-sm text-zinc-600">
                {w.projects.dueThisWeek > 0
                  ? `${w.projects.dueThisWeek} of ${w.projects.items.length} projects are due this week.`
                  : "No projects are due this week."}
              </p>
              <ul className="space-y-4">
                {w.projects.items.map((p) => (
                  <li
                    key={p.name}
                    className="rounded-lg border border-zinc-200 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="min-w-0 truncate font-semibold text-zinc-900">
                        {p.name}
                      </span>
                      <span className="shrink-0 tabular-nums font-semibold text-zinc-700">
                        {p.pct}%
                      </span>
                    </div>
                    <ProgressBar
                      pct={p.pct}
                      className="mt-2"
                      label={`${p.name} progress: ${p.pct}%`}
                    />
                    <p className="mt-1.5 text-xs text-zinc-600">{p.dueLabel}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {moduleId === "reports" && (
            <div className="space-y-5">
              <div>
                <SectionEyebrow>Generated this week</SectionEyebrow>
                <p className="mt-1 text-[28px] font-bold tabular-nums text-zinc-900">
                  {w.reports.weekTotal}
                </p>
              </div>
              <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200">
                {w.reports.days.map((d) => (
                  <li
                    key={d.label}
                    className="flex items-center justify-between px-3.5 py-2 text-sm"
                  >
                    <span className="text-zinc-700">{d.label}</span>
                    <span className="tabular-nums font-semibold text-zinc-900">
                      {d.count}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {moduleId === "integrations" && (
            <ul className="space-y-2.5">
              {w.integrations.items.map((item) => (
                <li
                  key={item.name}
                  className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 p-3.5"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-zinc-900">
                      {item.name}
                    </span>
                    <span className="block truncate text-xs text-zinc-600">
                      {item.detail}
                    </span>
                  </span>
                  <Badge tone={item.status}>
                    {item.status === "connected"
                      ? "Connected"
                      : item.status === "error"
                        ? "Error"
                        : "Syncing"}
                  </Badge>
                </li>
              ))}
            </ul>
          )}

          {moduleId === "automations" && (
            <div className="space-y-5">
              <div>
                <SectionEyebrow>Runs today</SectionEyebrow>
                <p className="mt-1 text-[28px] font-bold tabular-nums text-zinc-900">
                  {formatNumber(w.automations.runsToday)}
                </p>
                <div className="mt-2">
                  <Sparkline
                    values={w.automations.series}
                    labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
                    width={360}
                    height={72}
                    ariaLabel="Automation runs over the last 7 days"
                    formatValue={(v) => `${formatNumber(v)} runs`}
                    className="max-w-full"
                  />
                </div>
              </div>
              <dl className="grid grid-cols-2 gap-3">
                <StatTile
                  label="Active workflows"
                  value={String(w.automations.active)}
                />
                <StatTile
                  label="Success rate"
                  value={formatPercent(w.automations.successRatePct / 100)}
                />
              </dl>
            </div>
          )}

          {moduleId === "support" && (
            <div className="space-y-4">
              <p className="text-sm text-zinc-600">
                <span className="font-semibold tabular-nums text-zinc-900">
                  {w.support.urgent + w.support.high + w.support.normal}
                </span>{" "}
                open tickets &middot; {w.support.urgent} urgent &middot;{" "}
                {w.support.high} high &middot; {w.support.normal} normal
              </p>
              <TicketTable tickets={w.support.tickets} />
            </div>
          )}

          {moduleId === "billing" && (
            <div className="space-y-5">
              <StatTile label="Current plan" value={`${w.plan}`} wide />
              <div>
                <div className="flex items-center justify-between text-sm text-zinc-700">
                  <span>Seats used</span>
                  <span className="tabular-nums font-semibold">
                    {w.billing.seatsUsed} / {w.billing.seatsTotal}
                  </span>
                </div>
                <ProgressBar
                  pct={(w.billing.seatsUsed / w.billing.seatsTotal) * 100}
                  className="mt-2"
                  label={`Seats used: ${w.billing.seatsUsed} of ${w.billing.seatsTotal}`}
                />
              </div>
              <p className="rounded-lg bg-zinc-50 px-3 py-2.5 text-sm text-zinc-700">
                Next invoice of{" "}
                <span className="font-semibold tabular-nums">
                  {formatUsd(w.billing.nextInvoice)}
                </span>{" "}
                is due {w.billing.nextInvoiceLabel}.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatTile({
  label,
  value,
  tone = "default",
  wide = false,
}: {
  label: string;
  value: string;
  tone?: "default" | "warn" | "bad";
  wide?: boolean;
}) {
  const valueColor =
    tone === "bad"
      ? "text-rose-700"
      : tone === "warn"
        ? "text-amber-800"
        : "text-zinc-900";
  return (
    <div
      className={`rounded-lg border border-zinc-200 p-3 ${wide ? "col-span-full" : ""}`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
        {label}
      </p>
      <p
        className={`mt-1 truncate text-lg font-bold tabular-nums ${valueColor}`}
      >
        {value}
      </p>
    </div>
  );
}

"use client";

import {
  BarChart3,
  ChevronRight,
  CreditCard,
  FolderKanban,
  LifeBuoy,
  Plug,
  Receipt,
  Users,
  Workflow,
} from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import type { ModuleId } from "./Sidebar";
import type { WorkspaceData } from "./data";
import { formatNumber, formatPercent, formatUsdCompact } from "./format";
import { Badge, FOCUS_RING, ProgressBar } from "./ui";

const CARD_HEIGHT = "h-[308px]";

function CardShell({
  moduleId,
  title,
  icon: Icon,
  meta,
  onOpen,
  cardRef,
  children,
}: {
  moduleId: ModuleId;
  title: string;
  icon: typeof Users;
  meta: string;
  onOpen: (id: ModuleId) => void;
  cardRef?: (el: HTMLButtonElement | null) => void;
  children: ReactNode;
}) {
  return (
    <button
      ref={cardRef}
      type="button"
      onClick={() => onOpen(moduleId)}
      className={`group flex ${CARD_HEIGHT} min-w-0 flex-col rounded-2xl border border-zinc-200 bg-white p-4.5 text-left shadow-sm transition-colors duration-150 hover:border-sky-200 hover:bg-sky-50/30 ${FOCUS_RING}`}
    >
      <span className="sr-only">Open {title} module details &mdash;</span>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <h3 className="truncate text-[15px] font-bold text-zinc-900">
            {title}
          </h3>
        </div>
        <ChevronRight
          className="h-4 w-4 shrink-0 text-zinc-300 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-sky-600"
          aria-hidden="true"
        />
      </div>
      <div className="mt-3.5 flex min-h-0 flex-1 flex-col">{children}</div>
      <p className="mt-3 truncate text-xs text-zinc-500">{meta}</p>
    </button>
  );
}

/** Decorative-only preview sparkline — never focusable, so it never nests inside the card button. */
function MiniSparkline({
  values,
  className = "",
}: {
  values: number[];
  className?: string;
}) {
  const w = 120;
  const h = 32;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const pts = values.map((v, i) => {
    const x = round2((i / (values.length - 1)) * w);
    const y = round2(h - ((v - min) / range) * h);
    return `${i === 0 ? "M" : "L"} ${x} ${y}`;
  });
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={w}
      height={h}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={pts.join(" ")}
        fill="none"
        className="stroke-sky-500"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function MiniBars({ days }: { days: { label: string; count: number }[] }) {
  const max = Math.max(...days.map((d) => d.count), 1);
  return (
    <div
      className="flex h-16 items-end gap-1.5"
      role="img"
      aria-label="Reports generated per day this week"
    >
      {days.map((d) => (
        <div key={d.label} className="flex flex-1 flex-col items-center gap-1">
          <div className="flex h-12 w-full items-end">
            <div
              className="w-full rounded-t-sm bg-sky-500"
              style={{ height: `${Math.max(6, (d.count / max) * 100)}%` }}
            />
          </div>
          <span className="text-[10px] font-semibold uppercase text-zinc-500">
            {d.label[0]}
          </span>
        </div>
      ))}
    </div>
  );
}

export function ModuleGrid({
  workspace,
  onOpen,
  registerCard,
}: {
  workspace: WorkspaceData;
  onOpen: (id: ModuleId) => void;
  registerCard: (id: ModuleId, el: HTMLButtonElement | null) => void;
}) {
  const w = workspace;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[17px] font-bold text-zinc-900">Modules</h2>
        <p className="text-sm text-zinc-500">Live status across {w.name}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
        {/* Payments */}
        <div className="min-w-0 lg:col-span-4 xl:col-span-3">
          <CardShell
            moduleId="payments"
            title="Payments"
            icon={CreditCard}
            meta={`${w.payments.pendingPayouts} pending payouts`}
            onOpen={onOpen}
            cardRef={(el) => registerCard("payments", el)}
          >
            <p className="text-2xl font-bold tabular-nums text-zinc-900">
              {formatUsdCompact(w.payments.collected)}
            </p>
            <p className="text-xs text-zinc-500">collected this month</p>
            <div className="mt-auto flex items-end justify-between gap-3 pt-2">
              <ul className="min-w-0 flex-1 space-y-1 text-xs">
                <li className="flex items-center justify-between gap-2 text-zinc-600">
                  <span className="truncate">Pending</span>
                  <span className="tabular-nums font-semibold text-zinc-700">
                    {formatUsdCompact(w.payments.pending)}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-2 text-zinc-600">
                  <span className="truncate">Failed</span>
                  <span className="tabular-nums font-semibold text-rose-700">
                    {formatUsdCompact(w.payments.failed)}
                  </span>
                </li>
              </ul>
              <MiniSparkline values={w.payments.series} className="shrink-0" />
            </div>
          </CardShell>
        </div>

        {/* Team */}
        <div className="min-w-0 lg:col-span-4 xl:col-span-3">
          <CardShell
            moduleId="team"
            title="Team"
            icon={Users}
            meta={`${w.team.onlineNow} online now`}
            onOpen={onOpen}
            cardRef={(el) => registerCard("team", el)}
          >
            <div className="flex -space-x-2">
              {w.team.avatarIds.slice(0, 5).map((id, i) => (
                <span
                  key={id}
                  className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full ring-2 ring-white"
                  style={{ zIndex: 5 - i }}
                >
                  <Image
                    src={`https://images.unsplash.com/photo-${id}?w=72&h=72&fit=crop&crop=faces&q=80`}
                    alt=""
                    fill
                    sizes="36px"
                    className="object-cover"
                  />
                </span>
              ))}
              {w.team.active + w.team.invited - w.team.avatarIds.length > 0 && (
                <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-[11px] font-bold text-zinc-600 ring-2 ring-white">
                  +{w.team.active + w.team.invited - w.team.avatarIds.length}
                </span>
              )}
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums text-zinc-900">
              {w.team.active + w.team.invited}
            </p>
            <p className="text-xs text-zinc-500">members total</p>
            <div className="mt-auto flex items-center gap-2 pt-2 text-xs text-zinc-600">
              <span className="font-semibold text-zinc-700">
                {w.team.active}
              </span>{" "}
              active &middot;{" "}
              <span className="font-semibold text-zinc-700">
                {w.team.invited}
              </span>{" "}
              invited
            </div>
          </CardShell>
        </div>

        {/* Projects */}
        <div className="min-w-0 lg:col-span-4 xl:col-span-3">
          <CardShell
            moduleId="projects"
            title="Projects"
            icon={FolderKanban}
            meta={
              w.projects.dueThisWeek > 0
                ? `${w.projects.dueThisWeek} due this week`
                : "Nothing due this week"
            }
            onOpen={onOpen}
            cardRef={(el) => registerCard("projects", el)}
          >
            <ul className="space-y-2.5">
              {w.projects.items.slice(0, 3).map((p) => (
                <li key={p.name} className="min-w-0">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="min-w-0 truncate font-semibold text-zinc-700">
                      {p.name}
                    </span>
                    <span className="shrink-0 tabular-nums text-zinc-500">
                      {p.pct}%
                    </span>
                  </div>
                  <ProgressBar
                    pct={p.pct}
                    className="mt-1"
                    label={`${p.name} progress: ${p.pct}%`}
                  />
                </li>
              ))}
            </ul>
            <p className="mt-auto pt-2 text-xs text-zinc-500">
              {w.projects.items.length} active projects
            </p>
          </CardShell>
        </div>

        {/* Reports */}
        <div className="min-w-0 lg:col-span-4 xl:col-span-3">
          <CardShell
            moduleId="reports"
            title="Reports"
            icon={BarChart3}
            meta="Updated hourly"
            onOpen={onOpen}
            cardRef={(el) => registerCard("reports", el)}
          >
            <p className="text-2xl font-bold tabular-nums text-zinc-900">
              {w.reports.weekTotal}
            </p>
            <p className="text-xs text-zinc-500">generated this week</p>
            <div className="mt-auto pt-2">
              <MiniBars days={w.reports.days} />
            </div>
          </CardShell>
        </div>

        {/* Integrations */}
        <div className="min-w-0 lg:col-span-4 xl:col-span-3">
          <CardShell
            moduleId="integrations"
            title="Integrations"
            icon={Plug}
            meta={
              w.integrations.attention > 0
                ? `${w.integrations.attention} need attention`
                : "All integrations healthy"
            }
            onOpen={onOpen}
            cardRef={(el) => registerCard("integrations", el)}
          >
            <ul className="space-y-2">
              {w.integrations.items.map((item) => (
                <li
                  key={item.name}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <span className="min-w-0 truncate font-semibold text-zinc-700">
                    {item.name}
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
          </CardShell>
        </div>

        {/* Automations */}
        <div className="min-w-0 lg:col-span-4 xl:col-span-3">
          <CardShell
            moduleId="automations"
            title="Automations"
            icon={Workflow}
            meta={`${formatPercent(w.automations.successRatePct / 100)} success rate`}
            onOpen={onOpen}
            cardRef={(el) => registerCard("automations", el)}
          >
            <p className="text-2xl font-bold tabular-nums text-zinc-900">
              {w.automations.active}
            </p>
            <p className="text-xs text-zinc-500">active workflows</p>
            <div className="mt-auto flex items-end justify-between gap-3 pt-2">
              <p className="text-xs text-zinc-600">
                <span className="font-semibold tabular-nums text-zinc-700">
                  {formatNumber(w.automations.runsToday)}
                </span>{" "}
                runs today
              </p>
              <MiniSparkline
                values={w.automations.series}
                className="shrink-0"
              />
            </div>
          </CardShell>
        </div>

        {/* Support */}
        <div className="min-w-0 lg:col-span-4 xl:col-span-3">
          <CardShell
            moduleId="support"
            title="Support"
            icon={LifeBuoy}
            meta="View full queue"
            onOpen={onOpen}
            cardRef={(el) => registerCard("support", el)}
          >
            <p className="text-2xl font-bold tabular-nums text-zinc-900">
              {w.support.urgent + w.support.high + w.support.normal}
            </p>
            <p className="text-xs text-zinc-500">open tickets</p>
            <ul className="mt-auto space-y-1.5 pt-2">
              {w.support.tickets.slice(0, 3).map((t) => (
                <li
                  key={t.id}
                  className="flex min-w-0 items-center gap-2 text-xs"
                >
                  <Badge
                    tone={t.priority}
                    dotOnly
                    label={`${t.priority} priority`}
                    className="shrink-0 px-1 py-1"
                  />
                  <span className="min-w-0 truncate text-zinc-600">
                    {t.subject}
                  </span>
                </li>
              ))}
            </ul>
          </CardShell>
        </div>

        {/* Billing */}
        <div className="min-w-0 lg:col-span-4 xl:col-span-3">
          <CardShell
            moduleId="billing"
            title="Billing"
            icon={Receipt}
            meta={`Next invoice ${w.billing.nextInvoiceLabel}`}
            onOpen={onOpen}
            cardRef={(el) => registerCard("billing", el)}
          >
            <p className="text-2xl font-bold tabular-nums text-zinc-900">
              {w.plan} plan
            </p>
            <div className="mt-2.5">
              <div className="flex items-center justify-between text-xs text-zinc-600">
                <span>Seats used</span>
                <span className="tabular-nums font-semibold text-zinc-700">
                  {w.billing.seatsUsed} / {w.billing.seatsTotal}
                </span>
              </div>
              <ProgressBar
                pct={(w.billing.seatsUsed / w.billing.seatsTotal) * 100}
                className="mt-1"
                label={`Seats used: ${w.billing.seatsUsed} of ${w.billing.seatsTotal}`}
              />
            </div>
            <p className="mt-auto pt-2 text-xs text-zinc-600">
              Next invoice{" "}
              <span className="font-semibold tabular-nums text-zinc-700">
                {formatUsdCompact(w.billing.nextInvoice)}
              </span>
            </p>
          </CardShell>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Activity, Boxes, Check, ChevronsUpDown, Database, LogOut, Settings, ShieldAlert } from "lucide-react";
import { FOCUS_RING } from "./ui";

const NAV_ITEMS = [
  { key: "drift", label: "Drift monitor", icon: Activity, active: true },
  { key: "models", label: "Models", icon: Boxes, active: false },
  { key: "alerts", label: "Alerts", icon: ShieldAlert, active: false },
  { key: "sources", label: "Data sources", icon: Database, active: false },
] as const;

const DEPLOYMENTS = ["risk-core-v4 \u00b7 prod", "risk-core-v4 \u00b7 staging", "fraud-edge-v2 \u00b7 prod"] as const;

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [deployment, setDeployment] = useState<(typeof DEPLOYMENTS)[number]>(DEPLOYMENTS[0]);

  return (
    <div className="flex h-full w-full min-w-0 flex-col">
      <div className="flex items-center gap-2 px-4 pb-4 pt-5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-400 text-zinc-950">
          <Activity className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        <span className="truncate text-lg font-bold tracking-tight text-zinc-50">Quantile</span>
      </div>

      <div className="relative px-3 pb-3">
        <button
          type="button"
          aria-expanded={switcherOpen}
          aria-haspopup="listbox"
          onClick={() => setSwitcherOpen((v) => !v)}
          className={`flex w-full min-w-0 items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-2 text-left hover:bg-zinc-800 ${FOCUS_RING}`}
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-zinc-800 text-[11px] font-bold text-zinc-200">
            {deployment[0].toUpperCase()}
          </span>
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-200">{deployment}</span>
          <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
        </button>

        {switcherOpen ? (
          <div
            role="listbox"
            aria-label="Switch monitored deployment"
            className="absolute left-3 right-3 top-full z-20 mt-1 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900 py-1 shadow-lg"
          >
            {DEPLOYMENTS.map((d) => (
              <button
                key={d}
                type="button"
                role="option"
                aria-selected={d === deployment}
                onClick={() => {
                  setDeployment(d);
                  setSwitcherOpen(false);
                }}
                className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-zinc-200 hover:bg-zinc-800 ${FOCUS_RING}`}
              >
                <span className="w-4 shrink-0">
                  {d === deployment && <Check className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />}
                </span>
                <span className="min-w-0 flex-1 truncate">{d}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <nav className="min-w-0 flex-1 space-y-0.5 px-3" aria-label="Primary">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.key}
              href="#"
              aria-current={item.active ? "page" : undefined}
              onClick={(e) => {
                e.preventDefault();
                onNavigate?.();
              }}
              className={`flex min-w-0 items-center gap-2.5 rounded-lg border px-2.5 py-2 text-sm transition-colors ${FOCUS_RING} ${
                item.active
                  ? "border-cyan-400/50 bg-cyan-400/10 font-medium text-cyan-300"
                  : "border-transparent font-medium text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
            </a>
          );
        })}
      </nav>

      <div className="border-t border-zinc-800 px-3 py-3">
        <div className="flex min-w-0 items-center gap-2.5 rounded-lg px-2 py-1.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-[11px] font-bold text-zinc-200">
            PR
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-zinc-200">Priya Raghunathan</span>
            <span className="block truncate text-xs text-zinc-400">Data platform</span>
          </span>
          <button type="button" aria-label="Settings" className={`shrink-0 rounded-md p-1.5 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 ${FOCUS_RING}`}>
            <Settings className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" aria-label="Log out" className={`shrink-0 rounded-md p-1.5 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 ${FOCUS_RING}`}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-zinc-800 bg-zinc-950 lg:flex">
      <SidebarContent onNavigate={onNavigate} />
    </aside>
  );
}

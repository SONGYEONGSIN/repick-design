"use client";

import { Mountain, Activity, Building2, Layers, ListChecks, Settings, X, ChevronsUpDown } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { CURRENT_USER } from "../lib/data";
import { FOCUS_RING, MUTED } from "../lib/theme";

interface NavItem {
  label: string;
  icon: LucideIcon;
  active?: boolean;
}

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Monitor",
    items: [
      { label: "Activation feed", icon: Activity, active: true },
      { label: "Accounts", icon: Building2 },
      { label: "Cohorts", icon: Layers },
    ],
  },
  {
    label: "Operate",
    items: [
      { label: "Playbooks", icon: ListChecks },
      { label: "Settings", icon: Settings },
    ],
  },
];

function SidebarInner({ workspace, onCycleWorkspace }: { workspace: string; onCycleWorkspace: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-11 items-center gap-2 px-5 pt-5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
          <Mountain className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="font-[family-name:var(--font-display-wide)] text-base font-semibold tracking-[-0.01em] text-zinc-900">
          Ridgeline
        </span>
      </div>

      <button
        type="button"
        onClick={onCycleWorkspace}
        className={`mx-4 mt-4 flex h-11 items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-left hover:bg-zinc-100 ${FOCUS_RING}`}
        aria-label={`Switch workspace, currently ${workspace}`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Building2 className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
          <span className="min-w-0 truncate text-xs font-medium text-zinc-700">{workspace}</span>
        </span>
        <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
      </button>

      <nav aria-label="Primary" className="mt-5 flex flex-1 flex-col gap-4 px-3">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-500">{group.label}</p>
            <div className="mt-1.5 flex flex-col gap-0.5">
              {group.items.map((item) => (
                <span
                  key={item.label}
                  aria-current={item.active ? "page" : undefined}
                  className={`flex h-10 items-center gap-2.5 rounded-lg px-3 text-sm ${
                    item.active ? "bg-blue-50 font-medium text-blue-700" : `font-normal ${MUTED}`
                  }`}
                >
                  <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {item.label}
                </span>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-auto flex items-center gap-2.5 border-t border-zinc-200 px-5 py-4">
        <span
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-medium text-white"
        >
          {CURRENT_USER.initials}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="min-w-0 truncate text-sm font-medium text-zinc-900">{CURRENT_USER.name}</span>
          <span className={`min-w-0 truncate text-xs font-normal ${MUTED}`}>{CURRENT_USER.role}</span>
        </span>
      </div>
    </div>
  );
}

export function Sidebar({ workspace, onCycleWorkspace }: { workspace: string; onCycleWorkspace: () => void }) {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-zinc-200 bg-white lg:flex">
      <SidebarInner workspace={workspace} onCycleWorkspace={onCycleWorkspace} />
    </aside>
  );
}

export function MobileDrawer({
  open,
  onClose,
  workspace,
  onCycleWorkspace,
}: {
  open: boolean;
  onClose: () => void;
  workspace: string;
  onCycleWorkspace: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex lg:hidden">
      <button type="button" tabIndex={-1} aria-label="Close navigation menu" onClick={onClose} className="fixed inset-0 bg-zinc-900/40" />
      <div className="relative flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 ${FOCUS_RING}`}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
        <SidebarInner workspace={workspace} onCycleWorkspace={onCycleWorkspace} />
      </div>
    </div>
  );
}

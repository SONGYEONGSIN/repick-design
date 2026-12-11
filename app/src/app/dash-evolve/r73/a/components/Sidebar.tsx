"use client";

import { LayoutGrid, Grid3x3, ShieldAlert, Truck, ListChecks, Building2, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  onClick: () => void;
}

export function buildNavItems(opts: {
  onOverview: () => void;
  onMetrics: () => void;
  onFraud: () => void;
  onCarrier: () => void;
  onTable: () => void;
}): NavItem[] {
  return [
    { id: "overview", label: "Overview", icon: LayoutGrid, onClick: opts.onOverview },
    { id: "metrics", label: "Key metrics", icon: Grid3x3, onClick: opts.onMetrics },
    { id: "fraud", label: "Fraud flags", icon: ShieldAlert, onClick: opts.onFraud },
    { id: "carrier", label: "Carrier SLA", icon: Truck, onClick: opts.onCarrier },
    { id: "table", label: "Return requests", icon: ListChecks, onClick: opts.onTable },
  ];
}

function SidebarInner({
  workspace,
  onCycleWorkspace,
  navItems,
  activeId,
}: {
  workspace: string;
  onCycleWorkspace: () => void;
  navItems: NavItem[];
  activeId: string;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-11 items-center gap-2 px-5 pt-5">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2541B2] text-sm font-semibold text-white">
          L
        </span>
        <span className="font-[family-name:var(--font-display-wide)] text-base font-semibold text-zinc-900">
          Loopline
        </span>
      </div>

      <button
        type="button"
        onClick={onCycleWorkspace}
        className="mx-4 mt-4 flex h-11 items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-left hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2]"
        aria-label={`Switch workspace, currently ${workspace}`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Building2 className="h-4 w-4 shrink-0 text-zinc-600" aria-hidden="true" />
          <span className="min-w-0 truncate text-xs font-medium text-zinc-900">{workspace}</span>
        </span>
      </button>

      <nav aria-label="Primary" className="mt-4 flex flex-col gap-1 px-3">
        {navItems.map((item) => {
          const isActive = item.id === activeId;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              aria-current={isActive ? "page" : undefined}
              className={`flex h-10 items-center gap-2.5 rounded-lg px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2] ${
                isActive
                  ? "bg-[#EEF1FB] font-medium text-[#2541B2]"
                  : "font-normal text-zinc-700 hover:bg-zinc-50"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto flex items-center gap-2.5 border-t border-zinc-100 px-5 py-4">
        <span
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2541B2] text-xs font-medium text-white"
        >
          JA
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="min-w-0 truncate text-sm font-medium text-zinc-900">Jordan Ames</span>
          <span className="min-w-0 truncate text-xs font-normal text-zinc-600">Returns Lead</span>
        </span>
      </div>
    </div>
  );
}

export function Sidebar(props: {
  workspace: string;
  onCycleWorkspace: () => void;
  navItems: NavItem[];
  activeId: string;
}) {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-zinc-200 bg-white lg:flex">
      <SidebarInner {...props} />
    </aside>
  );
}

export function MobileDrawer({
  open,
  onClose,
  ...props
}: {
  open: boolean;
  onClose: () => void;
  workspace: string;
  onCycleWorkspace: () => void;
  navItems: NavItem[];
  activeId: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex lg:hidden">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close navigation menu"
        onClick={onClose}
        className="fixed inset-0 bg-zinc-900/40"
      />
      <div className="relative flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
        <SidebarInner {...props} />
      </div>
    </div>
  );
}

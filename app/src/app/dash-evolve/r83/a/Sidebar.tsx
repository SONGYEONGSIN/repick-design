"use client";

import { BarChart3, ChevronDown, Hexagon, LayoutDashboard, PackageCheck, Settings, Truck, X } from "lucide-react";
import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { useCallback, useState } from "react";
import { DropdownItem, DropdownPanel, useOutsideClose } from "./ui";

export type NavKey = "console" | "territories" | "fleet" | "deliveries" | "reports" | "settings";

const NAV: { key: NavKey; label: string; icon: LucideIcon; builtIn: boolean }[] = [
  { key: "console", label: "Operations console", icon: LayoutDashboard, builtIn: true },
  { key: "territories", label: "Territories", icon: Hexagon, builtIn: false },
  { key: "fleet", label: "Fleet & drivers", icon: Truck, builtIn: false },
  { key: "deliveries", label: "Deliveries", icon: PackageCheck, builtIn: false },
  { key: "reports", label: "Reports", icon: BarChart3, builtIn: false },
  { key: "settings", label: "Settings", icon: Settings, builtIn: false },
];

const WORKSPACES = ["Routehive — Pacific Northwest", "Routehive — Gulf Coast"] as const;

export function Sidebar({
  activeNav,
  onNavChange,
  workspace,
  onWorkspaceChange,
  mobileOpen,
  onCloseMobile,
}: {
  activeNav: NavKey;
  onNavChange: (k: NavKey) => void;
  workspace: string;
  onWorkspaceChange: (w: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const [wsOpen, setWsOpen] = useState(false);
  const closeWs = useCallback(() => setWsOpen(false), []);
  const wsRef = useOutsideClose(wsOpen, closeWs);

  const body = (
    <div className="flex h-full w-[248px] shrink-0 flex-col border-r border-zinc-200 bg-white">
      <div className="flex h-[44px] items-center gap-2 px-4 pt-4">
        <span className="flex size-6 items-center justify-center rounded-md bg-indigo-600">
          <Hexagon className="size-3.5 text-white" aria-hidden="true" />
        </span>
        <span className="font-[var(--font-display-grotesk)] text-[15px] font-semibold tracking-tight text-zinc-900">
          Routehive
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          className="ml-auto flex size-8 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 lg:hidden"
          aria-label="Close navigation"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div ref={wsRef} className="relative mx-4 mt-5">
        <button
          type="button"
          onClick={() => setWsOpen((o) => !o)}
          aria-haspopup="menu"
          aria-expanded={wsOpen}
          className="flex h-9 w-full items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-left text-[12px] font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <span className="min-w-0 flex-1 truncate">{workspace}</span>
          <ChevronDown className="size-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
        </button>
        <DropdownPanel open={wsOpen} label="Switch workspace" width="w-56">
          {WORKSPACES.map((w) => (
            <DropdownItem
              key={w}
              onClick={() => {
                onWorkspaceChange(w);
                setWsOpen(false);
              }}
            >
              {w}
            </DropdownItem>
          ))}
        </DropdownPanel>
      </div>

      <nav aria-label="Primary" className="mt-5 flex-1 space-y-0.5 px-4">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = item.key === activeNav;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onNavChange(item.key)}
              aria-current={active ? "page" : undefined}
              className={`flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                active ? "bg-indigo-50 text-indigo-700" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
              }`}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
              {!item.builtIn ? (
                <span className="shrink-0 rounded-full bg-zinc-100 px-1.5 py-0.5 text-[9px] uppercase tracking-wide text-zinc-600">
                  Soon
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="flex items-center gap-2.5 border-t border-zinc-200 p-4">
        <span className="relative size-7 shrink-0 overflow-hidden rounded-full bg-zinc-100">
          <Image
            src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=64&auto=format&fit=crop&crop=faces"
            alt=""
            fill
            sizes="28px"
            className="object-cover"
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[12.5px] font-medium text-zinc-900">Dana Whitfield</span>
          <span className="block truncate text-[11px] text-zinc-500">Dispatch lead</span>
        </span>
      </div>
    </div>
  );

  return (
    <>
      <div className="hidden lg:block">{body}</div>
      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Close navigation overlay" onClick={onCloseMobile} className="absolute inset-0 bg-zinc-900/40" />
          <div className="relative h-full motion-safe:animate-[rise_160ms_ease-out] motion-reduce:animate-none">{body}</div>
        </div>
      ) : null}
    </>
  );
}

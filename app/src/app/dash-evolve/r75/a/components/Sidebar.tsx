'use client';

import { BarChart3, Building2, ChevronsUpDown, FlaskConical, GitBranch, LogOut, Settings, SplitSquareHorizontal, Users, X } from "lucide-react";
import { useState } from "react";

export type NavId = "experiments" | "audiences" | "releases" | "reports" | "settings";

const NAV_ITEMS: { id: NavId; label: string; icon: typeof FlaskConical }[] = [
  { id: "experiments", label: "Experiments", icon: FlaskConical },
  { id: "audiences", label: "Audiences", icon: Users },
  { id: "releases", label: "Releases", icon: GitBranch },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

const WORKSPACES = ["Acme Labs", "Acme Labs (Sandbox)"];

type Props = {
  activeNav: NavId;
  onNavChange: (id: NavId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
};

function SidebarBody({ activeNav, onNavChange, onLogout }: Omit<Props, "mobileOpen" | "onCloseMobile">) {
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [workspace, setWorkspace] = useState(WORKSPACES[0]);

  return (
    <div className="flex h-full flex-col gap-4 p-3">
      <div className="flex items-center gap-2 px-1 pt-1">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white">
          <SplitSquareHorizontal className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="text-sm font-bold text-zinc-900">Delta</span>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => setWorkspaceOpen((v) => !v)}
          aria-expanded={workspaceOpen}
          aria-haspopup="listbox"
          className="flex w-full items-center gap-2 rounded-lg border border-zinc-200 px-2.5 py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600"
        >
          <Building2 className="h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
          <span className="block min-w-0 flex-1 truncate text-xs font-medium text-zinc-700">{workspace}</span>
          <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
        </button>
        {workspaceOpen && (
          <>
            <button type="button" aria-label="Close workspace menu" className="fixed inset-0 z-10 cursor-default" onClick={() => setWorkspaceOpen(false)} />
            <ul role="listbox" aria-label="Workspaces" className="absolute left-0 right-0 top-full z-20 mt-1 rounded-lg border border-zinc-200 bg-white p-1 shadow-lg">
              {WORKSPACES.map((w) => (
                <li key={w} role="option" aria-selected={w === workspace}>
                  <button
                    type="button"
                    onClick={() => {
                      setWorkspace(w);
                      setWorkspaceOpen(false);
                    }}
                    className="block w-full truncate rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600"
                  >
                    {w}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <nav aria-label="Primary" className="flex flex-1 flex-col gap-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.id === activeNav;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavChange(item.id)}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-2.5 rounded-full px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 ${
                active ? "bg-indigo-50 text-indigo-700" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="flex items-center gap-2 rounded-lg border border-zinc-200 p-2">
        {/* Decorative initials — not an interactive element, so it carries no accessible-name risk;
            the person's full name sits right beside it as real visible text. */}
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-xs font-bold text-zinc-700" aria-hidden="true">
          MR
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="block w-full truncate text-xs font-bold text-zinc-900">Mina Reyes</span>
          <span className="block w-full truncate text-xs font-normal text-zinc-600">Product analyst</span>
        </span>
        <button
          type="button"
          onClick={onLogout}
          aria-label="Log out"
          className="shrink-0 rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default function Sidebar({ activeNav, onNavChange, mobileOpen, onCloseMobile, onLogout }: Props) {
  return (
    <>
      <aside className="hidden w-60 shrink-0 border-r border-zinc-200 bg-zinc-50 md:block">
        <SidebarBody activeNav={activeNav} onNavChange={onNavChange} onLogout={onLogout} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button type="button" aria-label="Close navigation menu" className="absolute inset-0 bg-zinc-900/40" onClick={onCloseMobile} />
          <div className="absolute inset-y-0 left-0 w-64 bg-zinc-50 shadow-xl motion-safe:animate-[rise_200ms_ease-out]">
            <div className="flex justify-end p-2">
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="rounded-md p-1.5 text-zinc-600 hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <SidebarBody activeNav={activeNav} onNavChange={onNavChange} onLogout={onLogout} />
          </div>
        </div>
      )}
    </>
  );
}

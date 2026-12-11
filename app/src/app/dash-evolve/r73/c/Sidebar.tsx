"use client";

import { useCallback, useState } from "react";
import {
  LayoutGrid,
  Globe,
  ShieldAlert,
  Server,
  ChevronDown,
  Check,
  X,
  Waypoints,
  LogOut,
  UserCircle2,
  Settings,
} from "lucide-react";
import { FOCUS_RING, useDismiss } from "./ui";

export type NavId = "overview" | "regions" | "incidents" | "pops";

const NAV_ITEMS: { id: NavId; label: string; icon: typeof LayoutGrid }[] = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "regions", label: "Regions", icon: Globe },
  { id: "incidents", label: "Incidents", icon: ShieldAlert },
  { id: "pops", label: "Edge PoPs", icon: Server },
];

const WORKSPACES = ["Production", "Staging", "Sandbox"];

function SidebarContent({
  active,
  onNavigate,
  workspace,
  onWorkspaceChange,
  onAvatarAction,
  onClose,
}: {
  active: NavId;
  onNavigate: (id: NavId) => void;
  workspace: string;
  onWorkspaceChange: (w: string) => void;
  onAvatarAction: (msg: string) => void;
  onClose?: () => void;
}) {
  const [wsOpen, setWsOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const wsRef = useDismiss<HTMLDivElement>(wsOpen, useCallback(() => setWsOpen(false), []));
  const userRef = useDismiss<HTMLDivElement>(userOpen, useCallback(() => setUserOpen(false), []));

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 px-4 pt-5 pb-4">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white">
            <Waypoints className="h-4 w-4" aria-hidden="true" />
          </span>
          <span
            className="truncate text-[15px] font-semibold text-zinc-900"
            style={{ fontFamily: "var(--font-display-mono)" }}
          >
            Gridline
          </span>
        </div>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700 ${FOCUS_RING}`}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div ref={wsRef} className="relative px-3">
        <button
          type="button"
          onClick={() => setWsOpen((v) => !v)}
          aria-haspopup="listbox"
          aria-expanded={wsOpen}
          className={`flex w-full items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left hover:bg-zinc-100 ${FOCUS_RING}`}
        >
          <span className="min-w-0">
            <span className="block text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Workspace
            </span>
            <span className="block truncate text-sm font-medium text-zinc-900">{workspace}</span>
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform motion-reduce:transition-none ${wsOpen ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
        {wsOpen ? (
          <ul
            role="listbox"
            aria-label="Select workspace"
            className="absolute left-3 right-3 top-full z-20 mt-1 overflow-hidden rounded-lg border border-zinc-200 bg-white py-1 shadow-md"
          >
            {WORKSPACES.map((w) => (
              <li key={w}>
                <button
                  type="button"
                  role="option"
                  aria-selected={w === workspace}
                  onClick={() => {
                    onWorkspaceChange(w);
                    setWsOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
                >
                  {w}
                  {w === workspace ? <Check className="h-4 w-4 text-lime-700" aria-hidden="true" /> : null}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <nav aria-label="Primary" className="mt-4 flex-1 space-y-1 px-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
                isActive ? "bg-lime-50 text-lime-800" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
              }`}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div ref={userRef} className="relative border-t border-zinc-200 px-3 py-3">
        <button
          type="button"
          onClick={() => setUserOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={userOpen}
          className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left hover:bg-zinc-100 ${FOCUS_RING}`}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-[13px] font-semibold text-white">
            JM
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-zinc-900">Jordan Mercer</span>
            <span className="block truncate text-xs text-zinc-500">Platform Lead</span>
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform motion-reduce:transition-none ${userOpen ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
        {userOpen ? (
          <ul
            role="menu"
            aria-label="Account menu"
            className="absolute bottom-full left-3 right-3 z-20 mb-1 overflow-hidden rounded-lg border border-zinc-200 bg-white py-1 shadow-md"
          >
            <li role="none">
              <button
                role="menuitem"
                type="button"
                onClick={() => {
                  onAvatarAction("Account page is outside this demo route.");
                  setUserOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
              >
                <UserCircle2 className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                Account
              </button>
            </li>
            <li role="none">
              <button
                role="menuitem"
                type="button"
                onClick={() => {
                  onAvatarAction("Workspace settings are outside this demo route.");
                  setUserOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
              >
                <Settings className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                Workspace settings
              </button>
            </li>
            <li role="none">
              <button
                role="menuitem"
                type="button"
                onClick={() => {
                  onAvatarAction("Signed out (demo — session unchanged).");
                  setUserOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
              >
                <LogOut className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                Sign out
              </button>
            </li>
          </ul>
        ) : null}
      </div>
    </div>
  );
}

export default function Sidebar(props: {
  active: NavId;
  onNavigate: (id: NavId) => void;
  workspace: string;
  onWorkspaceChange: (w: string) => void;
  onAvatarAction: (msg: string) => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}) {
  const { mobileOpen, onMobileClose, ...rest } = props;
  return (
    <>
      <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:border-r md:border-zinc-200 md:bg-white">
        <SidebarContent {...rest} />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Close navigation overlay"
            onClick={onMobileClose}
            className="absolute inset-0 bg-zinc-900/40 motion-safe:animate-[rise_0.15s_ease-out] motion-reduce:animate-none"
          />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-zinc-200 bg-white shadow-xl">
            <SidebarContent {...rest} onClose={onMobileClose} />
          </aside>
        </div>
      ) : null}
    </>
  );
}

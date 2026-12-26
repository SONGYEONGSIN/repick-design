"use client";

import { useState } from "react";
import {
  BookOpen,
  ChevronDown,
  Circle,
  CreditCard,
  IdCard,
  Inbox,
  LayoutGrid,
  Radar,
  Settings,
  Shield,
  X,
} from "lucide-react";
import { FOCUS_RING } from "./ui";

// lucide-react in this project's version ships "id-card" rather than "fingerprint"; IdCard is
// used for the KYC nav item below.

export type NavId = "feed" | "fraud" | "kyc" | "chargebacks" | "analytics" | "playbooks" | "settings";

export type Presence = "available" | "away" | "dnd";

const NAV_SECTIONS: { label: string; items: { id: NavId; label: string; icon: typeof Inbox; count?: number }[] }[] = [
  {
    label: "Queues",
    items: [
      { id: "feed", label: "Escalation feed", icon: Inbox },
      { id: "fraud", label: "Fraud signals", icon: Radar },
      { id: "kyc", label: "KYC review", icon: IdCard },
      { id: "chargebacks", label: "Chargebacks", icon: CreditCard },
    ],
  },
  {
    label: "Workspace",
    items: [
      { id: "analytics", label: "Analytics", icon: LayoutGrid },
      { id: "playbooks", label: "Playbooks", icon: BookOpen },
      { id: "settings", label: "Settings", icon: Settings },
    ],
  },
];

const PRESENCE_LABEL: Record<Presence, string> = {
  available: "Available",
  away: "Away",
  dnd: "Do not disturb",
};

const PRESENCE_DOT: Record<Presence, string> = {
  available: "fill-emerald-500 text-emerald-500",
  away: "fill-amber-500 text-amber-500",
  dnd: "fill-rose-500 text-rose-500",
};

interface SidebarContentProps {
  activeNav: NavId;
  onNavigate: (id: NavId) => void;
  counts: Record<NavId, number | null>;
  workspace: string;
  onSwitchWorkspace: (name: string) => void;
  presence: Presence;
  onSetPresence: (p: Presence) => void;
  onClose?: () => void;
}

function SidebarContent({
  activeNav,
  onNavigate,
  counts,
  workspace,
  onSwitchWorkspace,
  presence,
  onSetPresence,
  onClose,
}: SidebarContentProps) {
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [presenceOpen, setPresenceOpen] = useState(false);
  const workspaces = ["Payments Trust", "Marketplace Trust"];

  return (
    <div className="flex h-full w-full min-w-0 flex-col bg-white">
      <div className="flex items-center justify-between gap-2 px-4 pt-5 pb-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-700 text-white">
            <Shield className="h-[18px] w-[18px]" aria-hidden="true" strokeWidth={2.25} />
          </span>
          <span className="truncate font-[var(--font-display-wide)] text-[17px] font-semibold tracking-tight text-zinc-900">
            Tern
          </span>
        </div>
        {onClose && (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={onClose}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700 ${FOCUS_RING}`}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="relative px-3 pb-4">
        <button
          type="button"
          onClick={() => setWorkspaceOpen((v) => !v)}
          aria-expanded={workspaceOpen}
          aria-haspopup="listbox"
          className={`flex w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-left text-sm font-medium text-zinc-700 hover:bg-zinc-100 ${FOCUS_RING}`}
        >
          <span className="min-w-0 flex-1 truncate">{workspace}</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
        </button>
        {workspaceOpen && (
          <ul
            role="listbox"
            aria-label="Switch workspace"
            className="absolute left-3 right-3 top-full z-20 mt-1 overflow-hidden rounded-lg border border-zinc-200 bg-white py-1 shadow-md"
          >
            {workspaces.map((w) => (
              <li key={w}>
                <button
                  type="button"
                  role="option"
                  aria-selected={w === workspace}
                  onClick={() => {
                    onSwitchWorkspace(w);
                    setWorkspaceOpen(false);
                  }}
                  className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
                >
                  <span className="min-w-0 flex-1 truncate">{w}</span>
                  {w === workspace && <Circle className="h-2 w-2 shrink-0 fill-teal-600 text-teal-600" aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <nav className="flex-1 min-w-0 overflow-y-auto px-3 pb-4" aria-label="Primary">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label} className="mb-5">
            <p className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
              {section.label}
            </p>
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeNav;
                const count = counts[item.id];
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate(item.id)}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex w-full min-w-0 items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
                        isActive
                          ? "bg-teal-50 font-medium text-teal-800"
                          : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                      }`}
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" strokeWidth={2} />
                      <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
                      {count !== null && count !== undefined && (
                        <span
                          className={`shrink-0 rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                            isActive ? "bg-teal-100 text-teal-800" : "bg-zinc-100 text-zinc-600"
                          }`}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="relative border-t border-zinc-100 p-3">
        <button
          type="button"
          onClick={() => setPresenceOpen((v) => !v)}
          aria-expanded={presenceOpen}
          aria-haspopup="listbox"
          className={`flex w-full min-w-0 items-center gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-zinc-50 ${FOCUS_RING}`}
        >
          <span className="relative shrink-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-200 text-xs font-semibold text-zinc-700">
              JP
            </span>
            <Circle
              className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-white ${PRESENCE_DOT[presence]}`}
              aria-hidden="true"
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-zinc-900">Jordan Patel</span>
            <span className="block truncate text-xs text-zinc-500">{PRESENCE_LABEL[presence]}</span>
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
        </button>
        {presenceOpen && (
          <ul
            role="listbox"
            aria-label="Set status"
            className="absolute bottom-full left-3 right-3 z-20 mb-1 overflow-hidden rounded-lg border border-zinc-200 bg-white py-1 shadow-md"
          >
            {(Object.keys(PRESENCE_LABEL) as Presence[]).map((p) => (
              <li key={p}>
                <button
                  type="button"
                  role="option"
                  aria-selected={p === presence}
                  onClick={() => {
                    onSetPresence(p);
                    setPresenceOpen(false);
                  }}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
                >
                  <Circle className={`h-2.5 w-2.5 rounded-full ${PRESENCE_DOT[p]}`} aria-hidden="true" />
                  {PRESENCE_LABEL[p]}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function DesktopSidebar(props: SidebarContentProps) {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-zinc-200 lg:flex lg:flex-col">
      <div className="flex w-full min-w-0 flex-1 flex-col">
        <SidebarContent {...props} />
      </div>
    </aside>
  );
}

export function MobileSidebarDrawer(props: SidebarContentProps & { open: boolean }) {
  return (
    <div
      className={`fixed inset-0 z-40 lg:hidden ${props.open ? "" : "pointer-events-none"}`}
      aria-hidden={!props.open}
    >
      <div
        onClick={props.onClose}
        className={`absolute inset-0 bg-zinc-900/40 transition-opacity motion-reduce:transition-none ${
          props.open ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        className={`absolute inset-y-0 left-0 flex w-72 max-w-[85vw] min-w-0 flex-col border-r border-zinc-200 bg-white shadow-xl transition-transform motion-reduce:transition-none ${
          props.open ? "translate-x-0" : "-translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
      >
        <SidebarContent {...props} />
      </div>
    </div>
  );
}

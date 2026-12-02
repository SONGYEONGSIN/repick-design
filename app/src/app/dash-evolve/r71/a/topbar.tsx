"use client";

import { useState } from "react";
import {
  Bell,
  Check,
  ChevronDown,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  User,
} from "lucide-react";
import { FOCUS_RING, IconButton } from "./ui";
import { formatRelative } from "./format";
import type { Density } from "./types";

export interface NotificationItem {
  id: string;
  caseId: string;
  text: string;
  at: string;
}

export const NOTIFICATIONS: NotificationItem[] = [
  { id: "n1", caseId: "ESC-2219", text: "Critical hold opened on Omar Haddad", at: "2026-12-02T13:12:00Z" },
  { id: "n2", caseId: "ESC-2216", text: "VIP customer escalation needs an owner", at: "2026-12-02T06:47:00Z" },
  { id: "n3", caseId: "ESC-2208", text: "Senior review requested on a velocity spike", at: "2026-11-29T21:02:00Z" },
];

interface TopbarProps {
  title: string;
  onOpenMobileNav: () => void;
  onOpenPalette: () => void;
  onOpenCreate: () => void;
  onOpenCase: (id: string) => void;
  onOpenStub: (id: "profile" | "signout") => void;
  density: Density;
  onSetDensity: (d: Density) => void;
}

export function Topbar({
  title,
  onOpenMobileNav,
  onOpenPalette,
  onOpenCreate,
  onOpenCase,
  onOpenStub,
  density,
  onSetDensity,
}: TopbarProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const unreadCount = NOTIFICATIONS.filter((n) => !readIds.has(n.id)).length;

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-zinc-200 bg-white px-4 lg:px-6">
      <button
        type="button"
        aria-label="Open navigation"
        onClick={onOpenMobileNav}
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 lg:hidden ${FOCUS_RING}`}
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <h1 className="sr-only shrink-0 truncate text-sm font-medium text-zinc-500 md:not-sr-only md:block">{title}</h1>

      <button
        type="button"
        onClick={onOpenPalette}
        className={`ml-0 flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-left text-sm text-zinc-500 hover:bg-zinc-100 hover:text-zinc-600 md:ml-4 md:max-w-sm ${FOCUS_RING}`}
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">Search cases, customers…</span>
        <kbd className="hidden shrink-0 rounded border border-zinc-300 bg-white px-1.5 py-0.5 text-[11px] font-medium text-zinc-500 sm:block">
          ⌘K
        </kbd>
      </button>

      <div className="ml-auto flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onOpenCreate}
          aria-label="New escalation"
          className={`flex h-11 items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 motion-reduce:transition-none ${FOCUS_RING}`}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">New escalation</span>
        </button>

        <div className="relative">
          <IconButton
            label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
            active={notifOpen}
            onClick={() => {
              setAccountOpen(false);
              setNotifOpen((v) => !v);
            }}
          >
            <span className="relative">
              <Bell className="h-5 w-5" aria-hidden="true" />
              {unreadCount > 0 && (
                <span
                  className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-600 text-[9px] font-semibold text-white"
                  aria-hidden="true"
                >
                  {unreadCount}
                </span>
              )}
            </span>
          </IconButton>
          {notifOpen && (
            <div
              role="dialog"
              aria-label="Notifications"
              className="absolute right-0 top-full z-30 mt-2 w-80 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
                <p className="text-sm font-semibold text-zinc-900">Notifications</p>
                <span className="text-xs text-zinc-500">{unreadCount} unread</span>
              </div>
              <ul className="max-h-80 overflow-y-auto">
                {NOTIFICATIONS.map((n) => {
                  const isRead = readIds.has(n.id);
                  return (
                    <li key={n.id} className="border-b border-zinc-50 last:border-0">
                      <button
                        type="button"
                        onClick={() => {
                          setReadIds((prev) => new Set(prev).add(n.id));
                          onOpenCase(n.caseId);
                          setNotifOpen(false);
                        }}
                        className={`flex w-full items-start gap-2.5 px-4 py-3 text-left hover:bg-zinc-50 ${FOCUS_RING}`}
                      >
                        <span
                          className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${isRead ? "bg-transparent" : "bg-teal-600"}`}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1">
                          <span className={`block text-sm ${isRead ? "text-zinc-500" : "font-medium text-zinc-900"}`}>
                            {n.text}
                          </span>
                          <span className="mt-0.5 block text-xs text-zinc-500">
                            {n.caseId} · {formatRelative(n.at)}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            aria-label="Account menu"
            aria-expanded={accountOpen}
            onClick={() => {
              setNotifOpen(false);
              setAccountOpen((v) => !v);
            }}
            className={`flex h-11 items-center gap-1.5 rounded-lg border border-zinc-200 pl-1 pr-2 hover:bg-zinc-50 ${FOCUS_RING}`}
          >
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-200 text-xs font-semibold text-zinc-700"
            >
              JP
            </span>
            <ChevronDown className="h-4 w-4 text-zinc-400" aria-hidden="true" />
          </button>
          {accountOpen && (
            <div
              role="menu"
              aria-label="Account"
              className="absolute right-0 top-full z-30 mt-2 w-60 overflow-hidden rounded-xl border border-zinc-200 bg-white py-1 shadow-lg"
            >
              <div className="border-b border-zinc-100 px-3.5 py-2.5">
                <p className="text-sm font-medium text-zinc-900">Jordan Patel</p>
                <p className="text-xs text-zinc-500">Senior Trust &amp; Safety Analyst</p>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onOpenStub("profile");
                  setAccountOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
              >
                <User className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                Profile
              </button>
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={density === "compact"}
                onClick={() => onSetDensity(density === "compact" ? "comfortable" : "compact")}
                className={`flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
              >
                <Settings className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                <span className="flex-1">Compact density</span>
                {density === "compact" && <Check className="h-4 w-4 text-teal-700" aria-hidden="true" />}
              </button>
              <div className="my-1 border-t border-zinc-100" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onOpenStub("signout");
                  setAccountOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-sm text-rose-600 hover:bg-rose-50 ${FOCUS_RING}`}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

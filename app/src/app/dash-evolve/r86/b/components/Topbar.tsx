"use client";

import { useState } from "react";
import { Search, Menu, Bell, ChevronDown, PlusCircle, LogOut } from "lucide-react";
import { InitialsAvatar, FOCUS_RING } from "./ui";
import { useOutsideClose } from "./useOutsideClose";

export interface TopbarNotification {
  id: string;
  title: string;
  detail: string;
  timeLabel: string;
  read: boolean;
}

const CURRENT_USER = { name: "Priya Natarajan", email: "priya.natarajan@driftwork.app" };

export function Topbar({
  onOpenMobileNav,
  query,
  onQueryChange,
  notifications,
  onToggleRead,
  mobileNavTriggerRef,
  searchInputRef,
}: {
  onOpenMobileNav: () => void;
  query: string;
  onQueryChange: (value: string) => void;
  notifications: TopbarNotification[];
  onToggleRead: (id: string) => void;
  mobileNavTriggerRef?: React.RefObject<HTMLButtonElement | null>;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const notifRef = useOutsideClose<HTMLDivElement>(notifOpen, () => setNotifOpen(false));
  const accountRef = useOutsideClose<HTMLDivElement>(accountOpen, () => setAccountOpen(false));
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b border-white/10 bg-zinc-950 px-4 sm:px-6">
      <button
        ref={mobileNavTriggerRef}
        type="button"
        onClick={onOpenMobileNav}
        aria-label="Open navigation menu"
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-900 hover:text-zinc-50 lg:hidden ${FOCUS_RING}`}
      >
        <Menu className="h-4 w-4" aria-hidden="true" />
      </button>

      <label
        className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-white/10 bg-zinc-900 px-3 text-zinc-400 focus-within:border-amber-400/40 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-amber-400 sm:max-w-xs"
      >
        <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="sr-only">Search units by brand, model, SKU, or technician</span>
        <input
          ref={searchInputRef}
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search units, SKUs, techs…"
          className="min-w-0 flex-1 bg-transparent text-sm font-normal text-zinc-50 outline-none placeholder:text-zinc-400"
        />
        <kbd className="hidden shrink-0 rounded border border-white/10 bg-zinc-950 px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 sm:inline">
          ⌘K
        </kbd>
      </label>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          className={`hidden h-11 items-center gap-2 rounded-lg bg-amber-400 px-3.5 text-sm font-medium text-zinc-950 hover:bg-amber-300 sm:flex ${FOCUS_RING}`}
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          New intake
        </button>

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-haspopup="true"
            aria-expanded={notifOpen}
            aria-label={`Notifications, ${unread} unread`}
            className={`relative flex h-11 w-11 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-900 hover:text-zinc-50 ${FOCUS_RING}`}
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unread > 0 && <span className="absolute right-2 top-2 flex h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />}
          </button>
          {notifOpen && (
            <div role="menu" aria-label="Notifications" className="absolute right-0 top-12 z-30 w-80 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-lg">
              <div className="border-b border-white/10 px-4 py-3">
                <p className="text-sm font-semibold text-zinc-50">Notifications</p>
              </div>
              <ul className="max-h-80 overflow-y-auto">
                {notifications.map((n) => (
                  <li key={n.id} className="border-b border-white/5 last:border-0">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => onToggleRead(n.id)}
                      className={`flex w-full items-start gap-2 px-4 py-3 text-left hover:bg-zinc-800 ${FOCUS_RING}`}
                    >
                      <span className={`mt-1.5 flex h-1.5 w-1.5 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-amber-400"}`} aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className={`block text-sm ${n.read ? "font-normal text-zinc-400" : "font-semibold text-zinc-50"}`}>{n.title}</span>
                        <span className="mt-0.5 block text-xs font-normal text-zinc-400">{n.detail}</span>
                        <span className="mt-1 block text-[11px] font-normal text-zinc-400">
                          {n.timeLabel} · {n.read ? "Read" : "Mark as read"}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div ref={accountRef} className="relative">
          <button
            type="button"
            onClick={() => setAccountOpen((v) => !v)}
            aria-haspopup="true"
            aria-expanded={accountOpen}
            aria-label={`PN — Account menu for ${CURRENT_USER.name}`}
            className={`flex h-11 items-center gap-1.5 rounded-lg px-1.5 hover:bg-zinc-900 ${FOCUS_RING}`}
          >
            <InitialsAvatar initials="PN" size={30} />
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
          </button>
          {accountOpen && (
            <div role="menu" aria-label="Account menu" className="absolute right-0 top-12 z-30 w-64 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-lg">
              <div className="border-b border-white/10 px-4 py-3">
                <p className="text-sm font-medium text-zinc-50">{CURRENT_USER.name}</p>
                <p className="text-xs font-normal text-zinc-400">{CURRENT_USER.email}</p>
              </div>
              <div className="p-2">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => setAccountOpen(false)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-zinc-200 hover:bg-zinc-800 ${FOCUS_RING}`}
                >
                  <LogOut className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

"use client";

import { useState } from "react";
import { Bell, ChevronDown, Command, Menu, Plus } from "lucide-react";
import { Kbd } from "./ui";

export type Notification = {
  id: string;
  text: string;
  time: string;
  read: boolean;
};

export function Topbar({
  onOpenCommandPalette,
  onNewSearch,
  savedCount,
  notifications,
  onMarkAllRead,
  onMarkOneRead,
  onOpenMobileNav,
  onProfile,
  onWorkspaceSettings,
  onSignOut,
}: {
  onOpenCommandPalette: () => void;
  onNewSearch: () => void;
  savedCount: number;
  notifications: Notification[];
  onMarkAllRead: () => void;
  onMarkOneRead: (id: string) => void;
  onOpenMobileNav: () => void;
  onProfile: () => void;
  onWorkspaceSettings: () => void;
  onSignOut: () => void;
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-zinc-200 bg-white px-4 sm:px-6">
      <button
        type="button"
        aria-label="Open navigation menu"
        onClick={onOpenMobileNav}
        className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2 lg:hidden"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onOpenCommandPalette}
        className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-left text-sm font-normal text-zinc-600 hover:border-zinc-300 hover:bg-white focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2 sm:max-w-sm"
      >
        <Command className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">Search or jump to…</span>
        <span className="hidden shrink-0 sm:inline">
          <Kbd>&#8984;K</Kbd>
        </span>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={onNewSearch}
          className="relative inline-flex h-11 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2 sm:px-4"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">New saved search</span>
          <span className="sm:hidden">Save</span>
          {savedCount > 0 && (
            <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-800 px-1 text-[11px] font-medium tabular-nums text-white">
              {savedCount}
            </span>
          )}
        </button>

        <div className="relative" onKeyDown={(e) => e.key === "Escape" && setNotifOpen(false)}>
          <button
            type="button"
            aria-label={`Notifications${unread > 0 ? `, ${unread} unread` : ""}`}
            aria-expanded={notifOpen}
            aria-haspopup="true"
            onClick={() => setNotifOpen((v) => !v)}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
          >
            <Bell className="h-4.5 w-4.5" aria-hidden="true" />
            {unread > 0 && (
              <span
                aria-hidden="true"
                className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-blue-600"
              />
            )}
          </button>
          {notifOpen && (
            <>
              <button
                type="button"
                aria-label="Close notifications"
                onClick={() => setNotifOpen(false)}
                className="fixed inset-0 z-40"
                tabIndex={-1}
              />
              <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-lg border border-zinc-200 bg-white shadow-lg">
                <div className="flex items-center justify-between border-b border-zinc-100 px-3.5 py-2.5">
                  <p className="text-sm font-semibold text-zinc-900">Notifications</p>
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="rounded text-xs font-medium text-blue-700 hover:text-blue-900 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
                  >
                    Mark all read
                  </button>
                </div>
                <ul className="max-h-72 overflow-y-auto">
                  {notifications.map((n) => (
                    <li key={n.id} className="border-b border-zinc-50 last:border-0">
                      <button
                        type="button"
                        onClick={() => onMarkOneRead(n.id)}
                        className="flex w-full items-start gap-2 px-3.5 py-2.5 text-left hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-1.5 flex h-1.5 w-1.5 shrink-0 rounded-full ${
                            n.read ? "bg-transparent" : "bg-blue-600"
                          }`}
                        />
                        <span className="min-w-0 flex-1">
                          <span
                            className={`block text-sm ${
                              n.read ? "font-normal text-zinc-500" : "font-medium text-zinc-900"
                            }`}
                          >
                            {n.text}
                          </span>
                          <span className="mt-0.5 block text-xs font-normal tabular-nums text-zinc-500">
                            {n.time}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>

        <div className="relative" onKeyDown={(e) => e.key === "Escape" && setUserOpen(false)}>
          <button
            type="button"
            aria-expanded={userOpen}
            aria-haspopup="true"
            onClick={() => setUserOpen((v) => !v)}
            className="flex h-11 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-1.5 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-200 text-[11px] font-medium text-zinc-700">
              JK
            </span>
            <span className="sr-only">Open account menu</span>
            <ChevronDown className="mr-1 h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
          </button>
          {userOpen && (
            <>
              <button
                type="button"
                aria-label="Close account menu"
                onClick={() => setUserOpen(false)}
                className="fixed inset-0 z-40"
                tabIndex={-1}
              />
              <div
                role="menu"
                aria-label="Account"
                className="absolute right-0 top-full z-50 mt-2 w-56 rounded-lg border border-zinc-200 bg-white p-1.5 shadow-lg"
              >
                <div className="px-2.5 py-2">
                  <p className="truncate text-sm font-medium text-zinc-900">Jordan Kim</p>
                  <p className="truncate text-xs font-normal text-zinc-500">jordan@tracebase.io</p>
                </div>
                <div className="my-1 h-px bg-zinc-100" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onProfile();
                    setUserOpen(false);
                  }}
                  className="block w-full rounded-md px-2.5 py-2 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
                >
                  Profile
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onWorkspaceSettings();
                    setUserOpen(false);
                  }}
                  className="block w-full rounded-md px-2.5 py-2 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
                >
                  Workspace settings
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onSignOut();
                    setUserOpen(false);
                  }}
                  className="block w-full rounded-md px-2.5 py-2 text-left text-sm font-normal text-red-600 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
                >
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

"use client";

import { useCallback, useState } from "react";
import { Bell, Command, Menu, Plus, Settings, LogOut } from "lucide-react";
import { useDismiss } from "./hooks";
import { IconButton, InitialMark } from "./ui";

const NOTIFICATIONS = [
  { id: "n1", text: "Alderway Consignment Group's contract renews in 37 days.", time: "2h ago" },
  { id: "n2", text: "Pelham Surplus Trading's lot LOT-3390 was rejected at intake.", time: "1d ago" },
  { id: "n3", text: "Birchfield Liquidators contract lapsed — renewal action needed.", time: "3d ago" },
];

export function Topbar({ onOpenPalette, onOpenNav }: { onOpenPalette: () => void; onOpenNav: () => void }) {
  const [notifOpen, setNotifOpen] = useState(false);
  const closeNotif = useCallback(() => setNotifOpen(false), []);
  const notifRef = useDismiss<HTMLDivElement>(notifOpen, closeNotif);

  const [accountOpen, setAccountOpen] = useState(false);
  const closeAccount = useCallback(() => setAccountOpen(false), []);
  const accountRef = useDismiss<HTMLDivElement>(accountOpen, closeAccount);

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 bg-zinc-950/95 px-4 backdrop-blur">
      <button
        type="button"
        onClick={onOpenNav}
        aria-label="Open navigation menu"
        className="flex h-11 w-11 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 md:hidden"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onOpenPalette}
        className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-white/10 bg-zinc-900 px-3 text-sm text-zinc-400 transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 sm:max-w-sm"
      >
        <Command className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="truncate">Jump to vendor…</span>
        <span className="ml-auto hidden shrink-0 items-center gap-0.5 rounded border border-white/10 bg-zinc-950 px-1.5 py-0.5 text-[11px] text-zinc-400 sm:flex">
          <span aria-hidden="true">⌘</span>K
        </span>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          className="hidden h-11 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-sm font-medium text-white transition-colors hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 sm:flex"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New contract
        </button>

        <div ref={notifRef} className="relative">
          <IconButton
            label={`Notifications (${NOTIFICATIONS.length} unread)`}
            aria-expanded={notifOpen}
            aria-controls="notifications-panel"
            onClick={() => setNotifOpen((open) => !open)}
          >
            <span className="relative">
              <Bell className="h-4 w-4" aria-hidden="true" />
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-indigo-500" aria-hidden="true" />
            </span>
          </IconButton>
          {notifOpen ? (
            <div
              id="notifications-panel"
              role="group"
              aria-label="Notifications"
              className="absolute right-0 top-full z-20 mt-2 w-80 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-lg shadow-black/40"
            >
              <p className="border-b border-white/10 px-3 py-2 text-xs font-semibold text-zinc-300">Notifications</p>
              <div>
                {NOTIFICATIONS.map((item) => (
                  <div key={item.id} className="border-b border-white/5 px-3 py-2.5 last:border-0">
                    <p className="text-xs text-zinc-300">{item.text}</p>
                    <p className="mt-1 text-[11px] text-zinc-400">{item.time}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div ref={accountRef} className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={accountOpen}
            aria-label="HC, account menu for Hana Cho"
            onClick={() => setAccountOpen((open) => !open)}
            className="flex h-11 w-11 items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          >
            <InitialMark name="Hana Cho" text="HC" tone="accent" className="h-8 w-8 text-xs" />
          </button>
          {accountOpen ? (
            <div
              role="menu"
              aria-label="Account menu"
              className="absolute right-0 top-full z-20 mt-2 w-44 overflow-hidden rounded-lg border border-white/10 bg-zinc-900 shadow-lg shadow-black/40"
            >
              <button
                type="button"
                role="menuitem"
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-zinc-300 transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-400"
              >
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                Settings
              </button>
              <button
                type="button"
                role="menuitem"
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-zinc-300 transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-400"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign out
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}

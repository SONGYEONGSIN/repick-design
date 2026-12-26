"use client";

import { useRef, useState } from "react";
import { Bell, LogOut, Menu, Plus, Search, Settings, UserRound } from "lucide-react";
import type { NotificationItem } from "../data";
import { FOCUS_RING } from "../lib/focus";
import { Popover, PopoverItem } from "./ui/Popover";
import { Badge } from "./ui/Badge";

export function Topbar({
  onOpenDrawer,
  onOpenPalette,
  onNewComparison,
  notifications,
  onMarkAllRead,
  onOpenSettings,
  onOpenProfile,
  onSignOut,
  searchButtonRef,
}: {
  onOpenDrawer: () => void;
  onOpenPalette: () => void;
  onNewComparison: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
  onSignOut: () => void;
  searchButtonRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const notifRef = useRef<HTMLButtonElement | null>(null);
  const accountRef = useRef<HTMLButtonElement | null>(null);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-white/10 bg-zinc-950/95 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onOpenDrawer}
        aria-label="Open navigation menu"
        className={`${FOCUS_RING} flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/5 lg:hidden`}
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        ref={searchButtonRef}
        type="button"
        onClick={onOpenPalette}
        className={`${FOCUS_RING} flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-white/10 bg-zinc-900 px-3.5 text-left text-sm font-normal text-zinc-400 hover:border-white/20 sm:max-w-sm`}
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="truncate">Search vendors, attributes…</span>
        <span className="ml-auto hidden shrink-0 items-center gap-0.5 rounded-md border border-white/10 bg-zinc-950 px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 sm:flex">
          ⌘K
        </span>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={onNewComparison}
          aria-label="New comparison"
          className={`${FOCUS_RING} flex h-11 items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 text-sm font-medium text-white motion-safe:transition-colors motion-safe:duration-150 hover:bg-violet-400`}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">New comparison</span>
        </button>

        <div className="relative">
          <button
            ref={notifRef}
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={notifOpen}
            aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
            className={`${FOCUS_RING} relative flex h-11 w-11 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/5`}
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unreadCount > 0 ? (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-violet-400 px-1 text-[10px] font-bold tabular-nums text-zinc-950">
                {unreadCount}
              </span>
            ) : null}
          </button>
          <Popover open={notifOpen} onClose={() => setNotifOpen(false)} anchorRef={notifRef} label="Notifications">
            <div className="flex items-center justify-between px-2 pb-1.5 pt-1">
              <span className="text-xs font-bold uppercase tracking-wide text-zinc-400">Notifications</span>
              <button
                type="button"
                onClick={onMarkAllRead}
                className={`${FOCUS_RING} rounded-sm text-xs font-medium text-violet-300 hover:text-violet-200`}
              >
                Mark all read
              </button>
            </div>
            <ul className="flex flex-col gap-1">
              {notifications.map((note) => (
                <li key={note.id}>
                  <div className="flex items-start gap-2 rounded-lg px-2 py-2">
                    <span
                      className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${note.read ? "bg-transparent border border-white/20" : "bg-violet-400"}`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-zinc-100">{note.title}</p>
                      <p className="text-xs font-normal text-zinc-400">{note.detail}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs font-normal text-zinc-400">
                        {!note.read ? <Badge tone="accent">Unread</Badge> : null}
                        {note.timestamp}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Popover>
        </div>

        <div className="relative">
          <button
            ref={accountRef}
            type="button"
            onClick={() => setAccountOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={accountOpen}
            className={`${FOCUS_RING} flex h-11 w-11 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/5`}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-400/15 text-xs font-bold text-violet-300">
              AK
            </span>
            <span className="sr-only">Account menu</span>
          </button>
          <Popover open={accountOpen} onClose={() => setAccountOpen(false)} anchorRef={accountRef} label="Account menu">
            <PopoverItem
              onClick={() => {
                setAccountOpen(false);
                onOpenProfile();
              }}
            >
              <UserRound className="h-4 w-4 text-zinc-400" aria-hidden="true" />
              Profile
            </PopoverItem>
            <PopoverItem
              onClick={() => {
                setAccountOpen(false);
                onOpenSettings();
              }}
            >
              <Settings className="h-4 w-4 text-zinc-400" aria-hidden="true" />
              Preferences
            </PopoverItem>
            <PopoverItem
              onClick={() => {
                setAccountOpen(false);
                onSignOut();
              }}
            >
              <LogOut className="h-4 w-4 text-zinc-400" aria-hidden="true" />
              Sign out
            </PopoverItem>
          </Popover>
        </div>
      </div>
    </header>
  );
}

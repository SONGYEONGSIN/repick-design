"use client";

import { useCallback, useState } from "react";
import { Search, Bell, UserPlus, PanelLeft, ChevronDown, LogOut, Settings, UserCircle2 } from "lucide-react";
import { FOCUS_RING, useDismiss } from "./ui";
import { STATUS_STYLE, type Status } from "./data";

export interface NotificationItem {
  id: string;
  text: string;
  time: string;
  regionId?: string;
  status: Status;
}

export const NOTIFICATIONS: NotificationItem[] = [
  { id: "n1", text: "Singapore (SIN) — active incident, elevated error rate", time: "6 min ago", regionId: "apse1", status: "incident" },
  { id: "n2", text: "Cape Town (CPT) — latency degraded on primary PoP", time: "41 min ago", regionId: "afs1", status: "degraded" },
  { id: "n3", text: "Weekly edge network report is ready", time: "3 hr ago", status: "healthy" },
];

export default function Topbar({
  onOpenNav,
  onOpenPalette,
  onPrimaryAction,
  onNotificationSelect,
  onAvatarAction,
}: {
  onOpenNav: () => void;
  onOpenPalette: () => void;
  onPrimaryAction: () => void;
  onNotificationSelect: (regionId?: string) => void;
  onAvatarAction: (msg: string) => void;
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [unread, setUnread] = useState<Set<string>>(new Set(NOTIFICATIONS.map((n) => n.id)));
  const notifRef = useDismiss<HTMLDivElement>(notifOpen, useCallback(() => setNotifOpen(false), []));
  const userRef = useDismiss<HTMLDivElement>(userOpen, useCallback(() => setUserOpen(false), []));

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onOpenNav}
        aria-label="Open navigation"
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 md:hidden ${FOCUS_RING}`}
      >
        <PanelLeft className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onOpenPalette}
        className={`flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-500 hover:bg-zinc-100 sm:max-w-xs ${FOCUS_RING}`}
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-left">Search regions, PoPs…</span>
        <kbd className="hidden shrink-0 rounded border border-zinc-300 bg-white px-1.5 py-0.5 text-[11px] font-medium text-zinc-500 sm:inline">
          ⌘K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={onPrimaryAction}
          className={`flex h-11 items-center gap-2 rounded-lg bg-zinc-900 px-3.5 text-sm font-medium text-white hover:bg-zinc-800 sm:px-4 ${FOCUS_RING}`}
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Invite teammate</span>
        </button>

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={notifOpen}
            aria-label={`Notifications${unread.size ? `, ${unread.size} unread` : ""}`}
            className={`relative flex h-11 w-11 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 ${FOCUS_RING}`}
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
            {unread.size > 0 ? (
              <span className="absolute right-2 top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-700 px-1 text-[10px] font-semibold text-white">
                {unread.size}
              </span>
            ) : null}
          </button>
          {notifOpen ? (
            <div
              role="menu"
              aria-label="Notifications"
              className="absolute right-0 top-full z-20 mt-1.5 w-80 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 px-3.5 py-2.5">
                <span className="text-sm font-semibold text-zinc-900">Notifications</span>
                <button
                  type="button"
                  onClick={() => setUnread(new Set())}
                  className={`rounded px-1.5 py-1 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700 ${FOCUS_RING}`}
                >
                  Mark all as read
                </button>
              </div>
              <ul className="max-h-72 overflow-y-auto py-1">
                {NOTIFICATIONS.map((n) => (
                  <li key={n.id}>
                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        setUnread((prev) => {
                          const next = new Set(prev);
                          next.delete(n.id);
                          return next;
                        });
                        setNotifOpen(false);
                        onNotificationSelect(n.regionId);
                      }}
                      className={`flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left hover:bg-zinc-50 ${FOCUS_RING}`}
                    >
                      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${STATUS_STYLE[n.status].dot}`} aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="block text-sm text-zinc-700">{n.text}</span>
                        <span className="mt-0.5 block text-xs text-zinc-500">{n.time}</span>
                      </span>
                      {unread.has(n.id) ? (
                        <span className="mt-1.5 ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-orange-600" aria-hidden="true" />
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div ref={userRef} className="relative">
          <button
            type="button"
            onClick={() => setUserOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={userOpen}
            className={`flex h-11 items-center gap-1.5 rounded-lg px-1.5 hover:bg-zinc-100 ${FOCUS_RING}`}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-[12px] font-semibold text-white">
              JM
            </span>
            <ChevronDown className="hidden h-4 w-4 text-zinc-500 sm:block" aria-hidden="true" />
          </button>
          {userOpen ? (
            <ul
              role="menu"
              aria-label="Account menu"
              className="absolute right-0 top-full z-20 mt-1.5 w-56 overflow-hidden rounded-xl border border-zinc-200 bg-white py-1 shadow-lg"
            >
              <li role="none">
                <button
                  role="menuitem"
                  type="button"
                  onClick={() => {
                    onAvatarAction("Account page is outside this demo route.");
                    setUserOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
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
                  className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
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
                  className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
                >
                  <LogOut className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                  Sign out
                </button>
              </li>
            </ul>
          ) : null}
        </div>
      </div>
    </header>
  );
}

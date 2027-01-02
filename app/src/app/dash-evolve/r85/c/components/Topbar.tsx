"use client";

import { useEffect, useRef, useState } from "react";
import { Search, Menu, Bell, ChevronDown, PlusCircle, LogOut } from "lucide-react";
import { Avatar, FOCUS_RING } from "./ui";
import { AGENT } from "../lib/data";

export interface TopbarNotification {
  id: string;
  title: string;
  detail: string;
  timeLabel: string;
  read: boolean;
}

function useOutsideClose(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    function onDocPointerDown(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("pointerdown", onDocPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onDocPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);
  return ref;
}

export function Topbar({
  onOpenMobileNav,
  onFocusSearch,
  notifications,
  onToggleRead,
  mobileNavTriggerRef,
}: {
  onOpenMobileNav: () => void;
  onFocusSearch: () => void;
  notifications: TopbarNotification[];
  onToggleRead: (id: string) => void;
  mobileNavTriggerRef?: React.RefObject<HTMLButtonElement | null>;
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const notifRef = useOutsideClose(notifOpen, () => setNotifOpen(false));
  const accountRef = useOutsideClose(accountOpen, () => setAccountOpen(false));
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b border-zinc-200 bg-white px-4 sm:px-6">
      <button
        ref={mobileNavTriggerRef}
        type="button"
        onClick={onOpenMobileNav}
        aria-label="Open navigation menu"
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 lg:hidden ${FOCUS_RING}`}
      >
        <Menu className="h-4 w-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onFocusSearch}
        className={`flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-left text-zinc-500 hover:border-zinc-300 sm:max-w-xs ${FOCUS_RING}`}
      >
        <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-sm font-normal">Search escalations…</span>
        <kbd className="hidden shrink-0 rounded border border-zinc-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-zinc-500 sm:inline">⌘K</kbd>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          className={`hidden h-11 items-center gap-2 rounded-lg bg-teal-700 px-3.5 text-sm font-semibold text-white hover:bg-teal-800 sm:flex ${FOCUS_RING}`}
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          New escalation
        </button>

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-haspopup="true"
            aria-expanded={notifOpen}
            aria-label={`Notifications, ${unread} unread`}
            className={`relative flex h-11 w-11 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 ${FOCUS_RING}`}
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unread > 0 && <span className="absolute right-2 top-2 flex h-2 w-2 rounded-full bg-rose-500" aria-hidden="true" />}
          </button>
          {notifOpen && (
            <div role="menu" aria-label="Notifications" className="absolute right-0 top-12 z-30 w-80 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg">
              <div className="border-b border-zinc-200 px-4 py-3">
                <p className="text-sm font-semibold text-zinc-900">Notifications</p>
              </div>
              <ul className="max-h-80 overflow-y-auto">
                {notifications.map((n) => (
                  <li key={n.id} className="border-b border-zinc-100 last:border-0">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => onToggleRead(n.id)}
                      className={`flex w-full items-start gap-2 px-4 py-3 text-left hover:bg-zinc-50 ${FOCUS_RING}`}
                    >
                      <span className={`mt-1.5 flex h-1.5 w-1.5 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-teal-600"}`} aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className={`block text-sm ${n.read ? "font-normal text-zinc-500" : "font-semibold text-zinc-900"}`}>{n.title}</span>
                        <span className="mt-0.5 block text-xs font-normal text-zinc-500">{n.detail}</span>
                        <span className="mt-1 block text-[11px] font-normal text-zinc-500">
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
            aria-label={`Account menu for ${AGENT.name}`}
            className={`flex h-11 items-center gap-1.5 rounded-lg px-1.5 hover:bg-zinc-100 ${FOCUS_RING}`}
          >
            <Avatar name={AGENT.name} photoId={AGENT.photoId} size={30} />
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
          </button>
          {accountOpen && (
            <div role="menu" aria-label="Account menu" className="absolute right-0 top-12 z-30 w-64 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg">
              <div className="border-b border-zinc-200 px-4 py-3">
                <p className="text-sm font-medium text-zinc-900">{AGENT.name}</p>
                <p className="text-xs font-normal text-zinc-500">{AGENT.email}</p>
              </div>
              <div className="p-2">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => setAccountOpen(false)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-zinc-700 hover:bg-zinc-100 ${FOCUS_RING}`}
                >
                  <LogOut className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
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

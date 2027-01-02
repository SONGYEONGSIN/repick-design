"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, Search, Bell, Download, ChevronDown, User, Settings2, LogOut, Command } from "lucide-react";
import { Avatar, FOCUS_RING } from "./ui";
import { ACTORS } from "./data";

const CURRENT_USER = ACTORS[2];

export interface NotificationItem {
  id: string;
  label: string;
  read: boolean;
}

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  { id: "n1", label: "Quarterly control test due in 3 days — Core Banking API", read: false },
  { id: "n2", label: "2 access grants are pending a second approver", read: false },
  { id: "n3", label: "Retention policy v2.2 was published", read: true },
];

function useOutsideClose(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", handle);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handle);
      document.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);
  return ref;
}

export function Topbar({
  onOpenMobileNav,
  onOpenPalette,
  onExport,
  notifications,
  onMarkRead,
}: {
  onOpenMobileNav: () => void;
  onOpenPalette: () => void;
  onExport: () => void;
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
}) {
  const [bellOpen, setBellOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const bellRef = useOutsideClose(() => setBellOpen(false));
  const menuRef = useOutsideClose(() => setMenuOpen(false));
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b border-zinc-200 bg-white px-3 sm:px-5">
      <button
        type="button"
        onClick={onOpenMobileNav}
        aria-label="Open navigation"
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 lg:hidden ${FOCUS_RING}`}
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onOpenPalette}
        className={`flex h-11 w-full max-w-xs items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-left text-sm font-normal text-zinc-500 hover:border-zinc-300 ${FOCUS_RING}`}
      >
        <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
        <span className="hidden truncate sm:inline">Search evidence, policies, controls…</span>
        <span className="sm:hidden">Search</span>
        <span className="ml-auto hidden shrink-0 items-center gap-0.5 rounded border border-zinc-300 bg-white px-1.5 py-0.5 text-[11px] font-medium text-zinc-500 sm:flex">
          <Command className="h-3 w-3" aria-hidden="true" />K
        </span>
      </button>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onExport}
          className={`flex h-11 items-center gap-1.5 rounded-lg bg-zinc-900 px-3 text-sm font-medium text-white hover:bg-zinc-800 ${FOCUS_RING}`}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Export evidence</span>
        </button>

        <div ref={bellRef} className="relative">
          <button
            type="button"
            onClick={() => setBellOpen((o) => !o)}
            aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
            aria-expanded={bellOpen}
            className={`relative flex h-11 w-11 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 ${FOCUS_RING}`}
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 flex h-2 w-2 rounded-full bg-blue-600" aria-hidden="true" />
            )}
          </button>
          {bellOpen && (
            <div
              role="menu"
              aria-label="Notifications"
              className="absolute right-0 top-12 z-30 w-80 rounded-xl border border-zinc-200 bg-white p-2 shadow-lg"
            >
              {notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  role="menuitem"
                  onClick={() => onMarkRead(n.id)}
                  className={`flex w-full items-start gap-2 rounded-lg p-2.5 text-left text-xs font-normal hover:bg-zinc-50 ${FOCUS_RING} ${
                    n.read ? "text-zinc-400" : "text-zinc-800"
                  }`}
                >
                  <span
                    className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${n.read ? "bg-zinc-200" : "bg-blue-600"}`}
                    aria-hidden="true"
                  />
                  {n.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-label={`Account menu — ${CURRENT_USER.name}`}
            className={`flex h-11 items-center gap-1.5 rounded-lg px-1.5 hover:bg-zinc-100 ${FOCUS_RING}`}
          >
            <Avatar actor={CURRENT_USER} size={28} />
            <ChevronDown className="hidden h-3.5 w-3.5 text-zinc-400 sm:block" aria-hidden="true" />
          </button>
          {menuOpen && (
            <div
              role="menu"
              aria-label="Account"
              className="absolute right-0 top-12 z-30 w-52 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className={`flex h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-xs font-medium text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
              >
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                Profile
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className={`flex h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-xs font-medium text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
              >
                <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
                Workspace settings
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className={`flex h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-xs font-medium text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

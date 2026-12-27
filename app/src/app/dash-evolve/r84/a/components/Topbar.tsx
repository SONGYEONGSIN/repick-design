"use client";

import { useEffect, useRef, useState } from "react";
import { Search, Menu, Bell, ChevronDown, FilePlus2, LayoutList, Rows3 } from "lucide-react";
import { Avatar, FOCUS_RING } from "./ui";
import type { NotificationItem } from "../lib/data";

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
  onOpenPalette,
  notifications,
  onToggleRead,
  compact,
  onToggleCompact,
  mobileNavTriggerRef,
}: {
  onOpenMobileNav: () => void;
  onOpenPalette: () => void;
  notifications: NotificationItem[];
  onToggleRead: (id: string) => void;
  compact: boolean;
  onToggleCompact: () => void;
  mobileNavTriggerRef?: React.RefObject<HTMLButtonElement | null>;
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const notifRef = useOutsideClose(notifOpen, () => setNotifOpen(false));
  const accountRef = useOutsideClose(accountOpen, () => setAccountOpen(false));
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="flex h-[60px] shrink-0 items-center gap-2 border-b border-white/10 bg-zinc-950 px-4 sm:px-6">
      <button
        ref={mobileNavTriggerRef}
        type="button"
        onClick={onOpenMobileNav}
        aria-label="Open navigation menu"
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-50 lg:hidden ${FOCUS_RING}`}
      >
        <Menu className="h-4 w-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onOpenPalette}
        className={`flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-white/10 bg-zinc-900 px-3 text-left text-zinc-400 hover:border-white/20 sm:max-w-xs ${FOCUS_RING}`}
      >
        <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-sm font-normal">Search cases, buyers, orders…</span>
        <kbd className="hidden shrink-0 rounded border border-white/10 bg-zinc-800 px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 sm:inline">⌘K</kbd>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          className={`hidden h-11 items-center gap-2 rounded-lg bg-orange-500 px-3.5 text-sm font-semibold text-zinc-950 hover:bg-orange-400 sm:flex ${FOCUS_RING}`}
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          New case note
        </button>

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-haspopup="true"
            aria-expanded={notifOpen}
            aria-label={`Notifications, ${unreadCount} unread`}
            className={`relative flex h-11 w-11 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-50 ${FOCUS_RING}`}
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 flex h-2 w-2 rounded-full bg-orange-500" aria-hidden="true" />
            )}
          </button>
          {notifOpen && (
            <div role="menu" aria-label="Notifications" className="absolute right-0 top-12 z-30 w-80 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-xl">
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
                      className={`flex w-full items-start gap-2 px-4 py-3 text-left hover:bg-white/[0.04] ${FOCUS_RING}`}
                    >
                      <span
                        className={`mt-1.5 flex h-1.5 w-1.5 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-orange-500"}`}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span className={`block text-sm ${n.read ? "font-normal text-zinc-400" : "font-semibold text-zinc-50"}`}>{n.title}</span>
                        <span className="mt-0.5 block text-xs font-normal text-zinc-400">{n.detail}</span>
                        <span className="mt-1 block text-[11px] font-normal text-zinc-400">{n.timeLabel} · {n.read ? "Read" : "Mark as read"}</span>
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
            className={`flex h-11 items-center gap-1.5 rounded-lg px-1.5 hover:bg-white/[0.06] ${FOCUS_RING}`}
          >
            <Avatar name="Jae-won Oh" photoId="1507003211169-0a1dd7228f2d" size={30} />
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
          </button>
          {accountOpen && (
            <div role="menu" aria-label="Account menu" className="absolute right-0 top-12 z-30 w-64 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-xl">
              <div className="border-b border-white/10 px-4 py-3">
                <p className="text-sm font-medium text-zinc-50">Jae-won Oh</p>
                <p className="text-xs font-normal text-zinc-400">jaewon.oh@repick.example</p>
              </div>
              <div className="p-2">
                <button
                  type="button"
                  role="menuitemcheckbox"
                  aria-checked={compact}
                  onClick={onToggleCompact}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-zinc-200 hover:bg-white/[0.06] ${FOCUS_RING}`}
                >
                  <span className="flex items-center gap-2.5">
                    {compact ? <Rows3 className="h-4 w-4 text-zinc-400" aria-hidden="true" /> : <LayoutList className="h-4 w-4 text-zinc-400" aria-hidden="true" />}
                    Compact feed rows
                  </span>
                  <span
                    className={`relative h-5 w-9 shrink-0 rounded-full transition-colors motion-reduce:transition-none ${compact ? "bg-orange-500" : "bg-zinc-700"}`}
                  >
                    <span
                      className={`absolute top-0.5 h-4 w-4 rounded-full bg-zinc-50 transition-transform motion-reduce:transition-none ${compact ? "translate-x-4" : "translate-x-0.5"}`}
                    />
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

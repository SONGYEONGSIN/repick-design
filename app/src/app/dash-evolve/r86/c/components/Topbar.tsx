"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { Bell, ChevronDown, Download, LogOut, Menu, Search } from "lucide-react";
import { FOCUS, TEXT_AUX, cx } from "../lib/tokens";
import { InitialsAvatar } from "./ui";
import { OPS_LEAD } from "../lib/data";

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
  searchInputRef,
  notifications,
  onToggleRead,
  onExport,
  mobileNavTriggerRef,
}: {
  onOpenMobileNav: () => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  notifications: TopbarNotification[];
  onToggleRead: (id: string) => void;
  onExport: () => void;
  mobileNavTriggerRef?: RefObject<HTMLButtonElement | null>;
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const notifRef = useOutsideClose(notifOpen, () => setNotifOpen(false));
  const accountRef = useOutsideClose(accountOpen, () => setAccountOpen(false));
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b border-white/10 bg-zinc-950 px-4 sm:px-6">
      <button
        ref={mobileNavTriggerRef}
        type="button"
        onClick={onOpenMobileNav}
        aria-label="Open navigation menu"
        className={cx("flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-50 lg:hidden", FOCUS)}
      >
        <Menu className="h-4 w-4" aria-hidden="true" />
      </button>

      <div className={cx("flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 sm:max-w-xs", "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-rose-400")}>
        <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
        <input
          ref={searchInputRef}
          type="text"
          placeholder="Search payouts, sellers, batch IDs…"
          aria-label="Search payouts, sellers, batch IDs"
          className="min-w-0 flex-1 bg-transparent text-sm font-normal text-zinc-50 placeholder:text-zinc-400 focus:outline-none"
        />
        <kbd className={cx("hidden shrink-0 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[11px] font-medium sm:inline", TEXT_AUX)}>⌘K</kbd>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button type="button" onClick={onExport} className={cx("hidden h-11 items-center gap-2 rounded-lg bg-zinc-50 px-3.5 text-sm font-semibold text-zinc-900 hover:bg-white sm:flex", FOCUS)}>
          <Download className="h-4 w-4" aria-hidden="true" />
          Export flagged payouts
        </button>

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-haspopup="true"
            aria-expanded={notifOpen}
            aria-label={`Notifications, ${unread} unread`}
            className={cx("relative flex h-11 w-11 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-50", FOCUS)}
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unread > 0 && <span className="absolute right-2 top-2 flex h-2 w-2 rounded-full bg-rose-500" aria-hidden="true" />}
          </button>
          {notifOpen && (
            <div role="menu" aria-label="Notifications" className="absolute right-0 top-12 z-30 w-80 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-lg shadow-black/40">
              <div className="border-b border-white/10 px-4 py-3">
                <p className="text-sm font-semibold text-zinc-50">Notifications</p>
              </div>
              <ul className="max-h-80 overflow-y-auto">
                {notifications.map((n) => (
                  <li key={n.id} className="border-b border-white/5 last:border-0">
                    <button type="button" role="menuitem" onClick={() => onToggleRead(n.id)} className={cx("flex w-full items-start gap-2 px-4 py-3 text-left hover:bg-white/[0.04]", FOCUS)}>
                      <span className={cx("mt-1.5 flex h-1.5 w-1.5 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-rose-500")} aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className={cx("block text-sm", n.read ? "font-normal text-zinc-400" : "font-semibold text-zinc-50")}>{n.title}</span>
                        <span className={cx("mt-0.5 block text-xs font-normal", TEXT_AUX)}>{n.detail}</span>
                        <span className={cx("mt-1 block text-[11px] font-normal", TEXT_AUX)}>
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
            aria-label={`${OPS_LEAD.initials} — Account menu for ${OPS_LEAD.name}`}
            className={cx("flex h-11 items-center gap-1.5 rounded-lg px-1.5 hover:bg-white/[0.06]", FOCUS)}
          >
            <InitialsAvatar initials={OPS_LEAD.initials} size={30} />
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
          </button>
          {accountOpen && (
            <div role="menu" aria-label="Account menu" className="absolute right-0 top-12 z-30 w-64 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-lg shadow-black/40">
              <div className="border-b border-white/10 px-4 py-3">
                <p className="text-sm font-medium text-zinc-50">{OPS_LEAD.name}</p>
                <p className={cx("text-xs font-normal", TEXT_AUX)}>{OPS_LEAD.title}</p>
              </div>
              <div className="p-2">
                <button type="button" role="menuitem" onClick={() => setAccountOpen(false)} className={cx("flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-zinc-300 hover:bg-white/[0.06]", FOCUS)}>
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

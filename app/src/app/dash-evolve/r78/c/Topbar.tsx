"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Bell, Menu, Search, UserPlus } from "lucide-react";
import { NOTIFICATIONS } from "./data";
import { FOCUS_RING, cx } from "./ui";
import { useOutsideClose } from "./useOutsideClose";

export function Topbar({ onOpenMobileNav, onInviteMember }: { onOpenMobileNav: () => void; onInviteMember: () => void }) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const notifRef = useOutsideClose(notifOpen, () => setNotifOpen(false));
  const avatarRef = useOutsideClose(avatarOpen, () => setAvatarOpen(false));

  // ⌘K / Ctrl+K focuses the search field, matching the app shell's documented shortcut.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-zinc-200 bg-white/95 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onOpenMobileNav}
        aria-label="Open navigation"
        className={cx("-ml-1 rounded-md p-2 text-zinc-600 hover:bg-zinc-100 lg:hidden", FOCUS_RING)}
      >
        <Menu size={18} aria-hidden="true" />
      </button>

      <label htmlFor="shell-search" className="sr-only">
        Search Kestrel
      </label>
      <div className="relative min-w-0 max-w-sm flex-1">
        <Search size={14} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
        <input
          ref={searchRef}
          id="shell-search"
          type="text"
          placeholder="Search…"
          className={cx(
            "h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-8 pr-12 text-sm text-zinc-900 placeholder:text-zinc-400",
            "focus-visible:border-rose-500 focus-visible:bg-white",
            FOCUS_RING,
          )}
        />
        <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-zinc-300 bg-white px-1.5 py-0.5 text-[10px] font-medium text-zinc-500">
          ⌘K
        </kbd>
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onInviteMember}
          className={cx(
            "hidden items-center gap-1.5 rounded-lg bg-rose-600 px-3 text-sm font-medium text-white hover:bg-rose-700 sm:inline-flex h-9",
            FOCUS_RING,
          )}
        >
          <UserPlus size={14} aria-hidden="true" />
          Invite member
        </button>

        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-haspopup="true"
            aria-expanded={notifOpen}
            aria-label={`Notifications, ${NOTIFICATIONS.length} unread`}
            className={cx("relative rounded-lg p-2 text-zinc-600 hover:bg-zinc-100", FOCUS_RING)}
          >
            <Bell size={17} aria-hidden="true" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-600 ring-2 ring-white" aria-hidden="true" />
          </button>
          {notifOpen ? (
            <div role="dialog" aria-label="Notifications" className="absolute right-0 top-full z-20 mt-2 w-72 overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-lg">
              <p className="border-b border-zinc-100 px-3.5 py-2.5 text-xs font-semibold uppercase tracking-wide text-zinc-500">Notifications</p>
              <ul>
                {NOTIFICATIONS.map((n) => (
                  <li key={n.id} className="border-b border-zinc-100 px-3.5 py-2.5 last:border-0">
                    <p className="text-sm font-medium text-zinc-900">{n.title}</p>
                    <p className="mt-0.5 text-xs text-zinc-500">{n.detail}</p>
                    <p className="mt-1 text-[11px] text-zinc-400">{n.timeLabel}</p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="relative" ref={avatarRef}>
          <button
            type="button"
            onClick={() => setAvatarOpen((v) => !v)}
            aria-haspopup="true"
            aria-expanded={avatarOpen}
            aria-label="Account menu"
            className={cx("block rounded-full", FOCUS_RING)}
          >
            <Image
              src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=64&auto=format&fit=crop"
              alt=""
              width={32}
              height={32}
              className="h-8 w-8 rounded-full object-cover"
            />
          </button>
          {avatarOpen ? (
            <div role="dialog" aria-label="Account" className="absolute right-0 top-full z-20 mt-2 w-56 overflow-hidden rounded-lg border border-zinc-200 bg-white p-3 shadow-lg">
              <p className="truncate text-sm font-medium text-zinc-900">Liam Carter</p>
              <p className="truncate text-xs text-zinc-500">liam@kestrel.app</p>
              <p className="mt-2 text-xs text-zinc-500">Signed in to Acme Robotics as workspace admin.</p>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}

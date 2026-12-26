"use client";

import { Bell, Command, Menu, Plus, Search, Settings } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ActivityItem } from "./data";
import { FOCUS_RING } from "./ui";

export function Topbar({
  workspaceName,
  onOpenMobileNav,
  onOpenPalette,
  recentActivity,
}: {
  workspaceName: string;
  onOpenMobileNav: () => void;
  onOpenPalette: () => void;
  recentActivity: ActivityItem[];
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node))
        setNotifOpen(false);
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node))
        setAvatarOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setNotifOpen(false);
        setAvatarOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-zinc-200 bg-white/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-white/80 sm:px-6">
      <button
        type="button"
        onClick={onOpenMobileNav}
        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 lg:hidden ${FOCUS_RING}`}
        aria-label="Open navigation"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onOpenPalette}
        className={`flex h-11 w-full max-w-xs items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-500 transition-colors duration-150 hover:border-zinc-300 hover:bg-white sm:max-w-sm ${FOCUS_RING}`}
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="flex-1 truncate text-left">
          Search {workspaceName}&hellip;
        </span>
        <span className="hidden shrink-0 items-center gap-0.5 rounded border border-zinc-300 bg-white px-1.5 py-0.5 text-[11px] font-semibold text-zinc-500 sm:inline-flex">
          <Command className="h-3 w-3" aria-hidden="true" />K
        </span>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenPalette}
          className={`inline-flex h-11 items-center gap-1.5 rounded-lg bg-sky-700 px-3.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-sky-800 sm:px-4 ${FOCUS_RING}`}
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Invite</span>
        </button>

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v);
              setAvatarOpen(false);
            }}
            aria-haspopup="true"
            aria-expanded={notifOpen}
            aria-label="Notifications, 3 unread"
            className={`relative inline-flex h-11 w-11 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 ${FOCUS_RING}`}
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
            <span
              className="absolute right-2 top-2 h-2 w-2 rounded-full bg-sky-600 ring-2 ring-white"
              aria-hidden="true"
            />
          </button>
          {notifOpen && (
            <div
              role="menu"
              aria-label="Notifications"
              className="absolute right-0 top-[calc(100%+8px)] z-30 w-80 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg"
            >
              <div className="border-b border-zinc-100 px-4 py-3">
                <p className="text-sm font-bold text-zinc-900">Notifications</p>
              </div>
              <ul className="max-h-72 overflow-y-auto">
                {recentActivity.slice(0, 4).map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-3 border-b border-zinc-50 px-4 py-3 last:border-0"
                  >
                    {item.avatarId ? (
                      <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-zinc-200">
                        <Image
                          src={`https://images.unsplash.com/photo-${item.avatarId}?w=64&h=64&fit=crop&crop=faces&q=80`}
                          alt=""
                          fill
                          sizes="32px"
                          className="object-cover"
                        />
                      </span>
                    ) : (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-500">
                        <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm text-zinc-700">
                        <span className="font-semibold text-zinc-900">
                          {item.actor}
                        </span>{" "}
                        {item.text}
                      </span>
                      <span className="mt-0.5 block text-xs text-zinc-500">
                        {item.when}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div ref={avatarRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setAvatarOpen((v) => !v);
              setNotifOpen(false);
            }}
            aria-haspopup="true"
            aria-expanded={avatarOpen}
            className={`flex h-11 w-11 items-center justify-center rounded-lg hover:bg-zinc-100 ${FOCUS_RING}`}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-200 text-xs font-bold text-zinc-700">
              <span className="sr-only">Account menu, </span>EC
            </span>
          </button>
          {avatarOpen && (
            <div
              role="menu"
              aria-label="Account"
              className="absolute right-0 top-[calc(100%+8px)] z-30 w-56 overflow-hidden rounded-xl border border-zinc-200 bg-white py-1 shadow-lg"
            >
              <div className="px-3.5 py-2.5">
                <p className="text-sm font-semibold text-zinc-900">
                  Elena Cruz
                </p>
                <p className="text-xs text-zinc-500">Workspace owner</p>
              </div>
              <div className="my-1 border-t border-zinc-100" />
              <button
                type="button"
                role="menuitem"
                className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
              >
                <Settings
                  className="h-4 w-4 text-zinc-400"
                  aria-hidden="true"
                />
                Settings
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

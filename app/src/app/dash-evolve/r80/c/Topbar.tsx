"use client";

import { useEffect, useState } from "react";
import { Bell, ChevronDown, Menu, Plus, Search, User } from "lucide-react";
import { BATCH_CATEGORIES, NOTIFICATIONS, type Category } from "./data";
import { FOCUS, TechAvatar } from "./ui";

type MenuKey = "batch" | "alerts" | "profile" | null;

export function Topbar({
  onOpenPalette,
  onToggleDrawer,
  queuedCount,
  lastQueuedLabel,
  onQueueBatch,
}: {
  onOpenPalette: () => void;
  onToggleDrawer: () => void;
  queuedCount: number;
  lastQueuedLabel: string | null;
  onQueueBatch: (category: Category) => void;
}) {
  const [openMenu, setOpenMenu] = useState<MenuKey>(null);

  useEffect(() => {
    if (!openMenu) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenMenu(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openMenu]);

  function toggle(key: Exclude<MenuKey, null>) {
    setOpenMenu((cur) => (cur === key ? null : key));
  }

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-white/10 bg-zinc-950/95 px-3 backdrop-blur sm:px-4 lg:pl-[16px] relative">
      <button
        type="button"
        onClick={onToggleDrawer}
        aria-label="Open navigation menu"
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/5 hover:text-zinc-100 lg:hidden ${FOCUS}`}
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onOpenPalette}
        className={`flex h-11 flex-1 items-center gap-2 rounded-xl border border-white/10 bg-zinc-900 px-3 text-left text-[13px] text-zinc-400 transition-colors hover:border-white/20 sm:max-w-xs ${FOCUS}`}
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">Search or jump to…</span>
        <kbd className="hidden shrink-0 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 sm:inline-block">
          ⌘K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-1.5">
        {/* Primary action — real behavior: opens a category picker, queues a deterministic batch number */}
        <div className="relative">
          <button
            type="button"
            onClick={() => toggle("batch")}
            aria-expanded={openMenu === "batch"}
            aria-haspopup="true"
            className={`flex h-11 items-center gap-1.5 rounded-xl bg-sky-500 px-3 text-[13px] font-semibold text-zinc-950 transition-colors hover:bg-sky-400 ${FOCUS}`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">New batch</span>
          </button>
          {openMenu === "batch" && (
            <>
              <button type="button" aria-hidden="true" tabIndex={-1} className="fixed inset-0 z-30 cursor-default" onClick={() => setOpenMenu(null)} />
              <div role="menu" aria-label="Start a new intake batch" className="absolute right-0 z-40 mt-2 w-60 rounded-xl border border-white/10 bg-zinc-900 p-1.5 shadow-lg shadow-black/40">
                <p className="px-2 py-1.5 text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">Batch category</p>
                {BATCH_CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onQueueBatch(category);
                      setOpenMenu(null);
                    }}
                    className={`flex h-9 w-full items-center rounded-lg px-2 text-[13px] text-zinc-200 transition-colors hover:bg-white/5 ${FOCUS}`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => toggle("alerts")}
            aria-expanded={openMenu === "alerts"}
            aria-haspopup="true"
            aria-label={`Notifications${NOTIFICATIONS.length ? `, ${NOTIFICATIONS.length} unread` : ""}`}
            className={`relative flex h-11 w-11 items-center justify-center rounded-xl text-zinc-400 hover:bg-white/5 hover:text-zinc-100 ${FOCUS}`}
          >
            <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
            <span className="absolute top-2.5 right-2.5 h-1.5 w-1.5 rounded-full bg-sky-400" aria-hidden="true" />
          </button>
          {openMenu === "alerts" && (
            <>
              <button type="button" aria-hidden="true" tabIndex={-1} className="fixed inset-0 z-30 cursor-default" onClick={() => setOpenMenu(null)} />
              <div role="menu" aria-label="Notifications" className="absolute right-0 z-40 mt-2 w-80 rounded-xl border border-white/10 bg-zinc-900 p-1.5 shadow-lg shadow-black/40">
                {NOTIFICATIONS.map((n) => (
                  <div key={n.id} role="menuitem" tabIndex={0} className={`rounded-lg px-2.5 py-2 ${FOCUS}`}>
                    <p className="text-[13px] font-medium text-zinc-100">{n.title}</p>
                    <p className="mt-0.5 text-[12px] text-zinc-400">{n.detail}</p>
                    <p className="mt-1 text-[11px] text-zinc-400">{n.timeLabel}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Avatar menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => toggle("profile")}
            aria-expanded={openMenu === "profile"}
            aria-haspopup="true"
            aria-label="Account menu"
            className={`flex h-11 items-center gap-1 rounded-xl pl-1 pr-2 text-zinc-300 hover:bg-white/5 ${FOCUS}`}
          >
            <TechAvatar avatarId="1519244703995-f4e0f30006d5" name="" size={32} />
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          {openMenu === "profile" && (
            <>
              <button type="button" aria-hidden="true" tabIndex={-1} className="fixed inset-0 z-30 cursor-default" onClick={() => setOpenMenu(null)} />
              <div role="menu" aria-label="Account" className="absolute right-0 z-40 mt-2 w-48 rounded-xl border border-white/10 bg-zinc-900 p-1.5 shadow-lg shadow-black/40">
                <div role="menuitem" tabIndex={0} className={`flex h-9 items-center gap-2 rounded-lg px-2 text-[13px] text-zinc-200 ${FOCUS}`}>
                  <User className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                  Nadia Fox · Hub ops lead
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {queuedCount > 0 && lastQueuedLabel && (
        <output className="pointer-events-none absolute -bottom-9 left-3 right-3 z-20 truncate rounded-lg border border-sky-400/25 bg-sky-500/10 px-3 py-1.5 text-[12px] font-medium text-sky-200 shadow-lg shadow-black/30 sm:left-auto sm:w-auto sm:max-w-xs">
          {lastQueuedLabel}
        </output>
      )}
    </header>
  );
}

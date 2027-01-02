"use client";

import { useRef, useState } from "react";
import { Menu, Search, Plus, Bell, Building2, Rows3, Command } from "lucide-react";
import { CURRENT_USER, NOTIFICATIONS } from "../lib/data";

const ACCENT = "#F97316";

function NotificationsMenu({
  readIds,
  onToggleRead,
}: {
  readIds: string[];
  onToggleRead: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const unreadCount = NOTIFICATIONS.length - readIds.length;

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <div
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) close();
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 text-zinc-300 hover:bg-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ outlineColor: ACCENT }}
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-medium tabular-nums"
            style={{ backgroundColor: ACCENT, color: "#1c0a00" }}
          >
            {unreadCount}
          </span>
        )}
      </button>
      {open && (
        <>
          <button type="button" tabIndex={-1} aria-label="Close notifications" onClick={close} className="fixed inset-0 z-40" />
          <div
            role="menu"
            aria-label="Notifications"
            onKeyDown={(e) => {
              if (e.key === "Escape") close();
            }}
            className="absolute right-0 top-[calc(100%+8px)] z-50 w-72 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-xl"
          >
            <p className="border-b border-white/10 px-3 py-2.5 text-xs font-medium uppercase tracking-wide text-zinc-400">Notifications</p>
            <ul className="max-h-72 overflow-y-auto">
              {NOTIFICATIONS.map((n) => {
                const isRead = readIds.includes(n.id);
                return (
                  <li key={n.id}>
                    <button
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={isRead}
                      onClick={() => onToggleRead(n.id)}
                      className="flex w-full items-start gap-2.5 px-3 py-2.5 text-left hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2"
                      style={{ outlineColor: ACCENT }}
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: isRead ? "transparent" : ACCENT, border: isRead ? "1px solid rgba(255,255,255,0.2)" : "none" }}
                      />
                      <span className="min-w-0 flex-1">
                        <span className={`block text-xs ${isRead ? "font-normal text-zinc-400" : "font-medium text-zinc-50"}`}>{n.text}</span>
                        <span className="mt-0.5 block whitespace-nowrap text-[11px] font-normal text-zinc-400">{n.time}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}

function AvatarMenu({
  onCycleWorkspace,
  compact,
  onToggleCompact,
}: {
  onCycleWorkspace: () => void;
  compact: boolean;
  onToggleCompact: () => void;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <div
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) close();
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${CURRENT_USER.initials}, account menu for ${CURRENT_USER.name}`}
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 w-11 items-center justify-center rounded-full text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ backgroundColor: ACCENT, color: "#1c0a00", outlineColor: ACCENT }}
      >
        {CURRENT_USER.initials}
      </button>
      {open && (
        <>
          <button type="button" tabIndex={-1} aria-label="Close account menu" onClick={close} className="fixed inset-0 z-40" />
          <div
            role="menu"
            aria-label="Account"
            onKeyDown={(e) => {
              if (e.key === "Escape") close();
            }}
            className="absolute right-0 top-[calc(100%+8px)] z-50 w-56 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 p-1.5 shadow-xl"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onCycleWorkspace();
                close();
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-normal text-zinc-200 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ outlineColor: ACCENT }}
            >
              <Building2 className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
              Switch workspace
            </button>
            <button
              type="button"
              role="menuitemcheckbox"
              aria-checked={compact}
              onClick={() => {
                onToggleCompact();
                close();
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-normal text-zinc-200 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ outlineColor: ACCENT }}
            >
              <Rows3 className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
              {compact ? "Use comfortable rows" : "Use compact rows"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function Topbar({
  onOpenMobileNav,
  onOpenPalette,
  onToggleDraft,
  draftAdded,
  readIds,
  onToggleRead,
  onCycleWorkspace,
  compact,
  onToggleCompact,
}: {
  onOpenMobileNav: () => void;
  onOpenPalette: () => void;
  onToggleDraft: () => void;
  draftAdded: boolean;
  readIds: string[];
  onToggleRead: (id: string) => void;
  onCycleWorkspace: () => void;
  compact: boolean;
  onToggleCompact: () => void;
}) {
  return (
    <header className="flex h-16 items-center gap-3 border-b border-white/10 bg-zinc-950 px-4 sm:px-6 lg:px-10">
      <button
        type="button"
        onClick={onOpenMobileNav}
        aria-label="Open navigation menu"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-300 hover:bg-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 lg:hidden"
        style={{ outlineColor: ACCENT }}
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onOpenPalette}
        className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-white/10 bg-zinc-900 px-3 text-left text-zinc-400 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 sm:max-w-sm"
        style={{ outlineColor: ACCENT }}
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-sm font-normal">Search flights, channels…</span>
        <kbd className="hidden shrink-0 items-center gap-0.5 rounded border border-white/10 bg-zinc-800 px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 sm:inline-flex">
          <Command className="h-2.5 w-2.5" aria-hidden="true" />K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          aria-pressed={draftAdded}
          aria-label={draftAdded ? "Remove draft flight" : "New flight"}
          onClick={onToggleDraft}
          className="flex h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ backgroundColor: ACCENT, color: "#1c0a00", outlineColor: ACCENT }}
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">{draftAdded ? "Remove draft flight" : "New flight"}</span>
        </button>
        <NotificationsMenu readIds={readIds} onToggleRead={onToggleRead} />
        <AvatarMenu onCycleWorkspace={onCycleWorkspace} compact={compact} onToggleCompact={onToggleCompact} />
      </div>
    </header>
  );
}

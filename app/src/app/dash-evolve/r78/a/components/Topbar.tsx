"use client";

import { useRef, useState } from "react";
import { Menu, Search, Plus, Bell, Command, Building2, LogOut } from "lucide-react";
import { CURRENT_USER, NOTIFICATIONS } from "../lib/data";
import { FOCUS_RING, MUTED, MOTION } from "../lib/theme";

function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const unreadCount = NOTIFICATIONS.length - readIds.length;

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <div className="relative" onKeyDown={(e) => { if (e.key === "Escape" && open) close(); }}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
        onClick={() => setOpen((v) => !v)}
        className={`relative flex h-11 w-11 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 ${FOCUS_RING}`}
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[10px] font-medium tabular-nums text-white"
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
            onKeyDown={(e) => { if (e.key === "Escape") close(); }}
            className="absolute right-0 top-[calc(100%+8px)] z-50 w-72 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xl"
          >
            <p className="border-b border-zinc-200 px-3 py-2.5 text-xs font-medium uppercase tracking-wide text-zinc-500">Notifications</p>
            <ul className="max-h-72 overflow-y-auto">
              {NOTIFICATIONS.map((n) => {
                const isRead = readIds.includes(n.id);
                return (
                  <li key={n.id}>
                    <button
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={isRead}
                      onClick={() => setReadIds((prev) => (isRead ? prev.filter((id) => id !== n.id) : [...prev, n.id]))}
                      className={`flex w-full items-start gap-2.5 px-3 py-2.5 text-left hover:bg-zinc-50 ${FOCUS_RING}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${isRead ? "border border-zinc-300" : "bg-blue-600"}`}
                      />
                      <span className="min-w-0 flex-1">
                        <span className={`block text-xs ${isRead ? `font-normal ${MUTED}` : "font-medium text-zinc-900"}`}>{n.text}</span>
                        <span className={`mt-0.5 block whitespace-nowrap text-[11px] font-normal ${MUTED}`}>{n.time}</span>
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

function AvatarMenu({ onCycleWorkspace }: { onCycleWorkspace: () => void }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <div className="relative" onKeyDown={(e) => { if (e.key === "Escape" && open) close(); }}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${CURRENT_USER.initials}, account menu for ${CURRENT_USER.name}`}
        onClick={() => setOpen((v) => !v)}
        className={`flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-xs font-medium text-white ${FOCUS_RING}`}
      >
        {CURRENT_USER.initials}
      </button>
      {open && (
        <>
          <button type="button" tabIndex={-1} aria-label="Close account menu" onClick={close} className="fixed inset-0 z-40" />
          <div
            role="menu"
            aria-label="Account"
            onKeyDown={(e) => { if (e.key === "Escape") close(); }}
            className="absolute right-0 top-[calc(100%+8px)] z-50 w-56 overflow-hidden rounded-xl border border-zinc-200 bg-white p-1.5 shadow-xl"
          >
            <p className="truncate px-2.5 pb-1 pt-1.5 text-xs font-medium text-zinc-900">{CURRENT_USER.name}</p>
            <button
              type="button"
              role="menuitem"
              onClick={() => { onCycleWorkspace(); close(); }}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
            >
              <Building2 className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
              Switch workspace
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={close}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
            >
              <LogOut className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
              Sign out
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
  onCycleWorkspace,
  draftPlaybook,
  onToggleDraftPlaybook,
}: {
  onOpenMobileNav: () => void;
  onOpenPalette: () => void;
  onCycleWorkspace: () => void;
  draftPlaybook: boolean;
  onToggleDraftPlaybook: () => void;
}) {
  return (
    <header className="flex h-16 items-center gap-3 border-b border-zinc-200 bg-white px-4 sm:px-6 lg:px-10">
      <button
        type="button"
        onClick={onOpenMobileNav}
        aria-label="Open navigation menu"
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-50 lg:hidden ${FOCUS_RING}`}
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onOpenPalette}
        className={`flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-left text-zinc-500 hover:bg-zinc-100 sm:max-w-sm ${FOCUS_RING}`}
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-sm font-normal">Search accounts, blockers…</span>
        <kbd className="hidden shrink-0 items-center gap-0.5 rounded border border-zinc-300 bg-white px-1.5 py-0.5 text-[11px] font-medium text-zinc-500 sm:inline-flex">
          <Command className="h-2.5 w-2.5" aria-hidden="true" />K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleDraftPlaybook}
          aria-pressed={draftPlaybook}
          aria-label={draftPlaybook ? "Discard draft playbook" : "New playbook"}
          className={`flex h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-white hover:bg-blue-700 ${FOCUS_RING} ${
            draftPlaybook ? "bg-blue-800" : "bg-blue-600"
          }`}
        >
          <Plus className={`h-4 w-4 shrink-0 ${MOTION} ${draftPlaybook ? "rotate-45" : ""}`} aria-hidden="true" />
          <span className="hidden sm:inline">{draftPlaybook ? "Discard draft playbook" : "New playbook"}</span>
        </button>
        <NotificationsMenu />
        <AvatarMenu onCycleWorkspace={onCycleWorkspace} />
      </div>
    </header>
  );
}

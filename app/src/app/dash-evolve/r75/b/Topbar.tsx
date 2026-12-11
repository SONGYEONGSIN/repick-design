"use client";

import { useMemo, useState } from "react";
import { Search, Plus, Bell, Menu } from "lucide-react";
import { TICKETS } from "./data";
import { FOCUS_RING } from "./ui";

// Notifications are derived straight from the ticket dataset — never a hand-typed count that could
// drift from what the rail and header stats show.
function buildNotifications() {
  const breached = TICKETS.filter((t) => t.status !== "Resolved" && t.slaBreached);
  const urgentOpen = TICKETS.filter((t) => t.status === "Open" && t.priority === "Urgent").length;
  const items: { id: string; text: string }[] = breached
    .slice(0, 3)
    .map((t) => ({ id: `breach-${t.id}`, text: `${t.id} breached its SLA — ${t.company}.` }));
  if (urgentOpen > 0) {
    items.push({ id: "urgent-open", text: `${urgentOpen} urgent ticket${urgentOpen === 1 ? "" : "s"} still open.` });
  }
  return items;
}

const NOTIFICATIONS = buildNotifications();

export function Topbar({
  onOpenPalette,
  onOpenMenu,
  onNewTicket,
}: {
  onOpenPalette: () => void;
  onOpenMenu: () => void;
  onNewTicket: () => void;
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const hasAlerts = useMemo(() => NOTIFICATIONS.length > 0, []);

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-white/10 bg-zinc-950 px-4 sm:px-6">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Open navigation"
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/5 hover:text-zinc-100 lg:hidden ${FOCUS_RING}`}
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onOpenPalette}
        className={`flex h-11 min-w-0 max-w-sm flex-1 items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 text-[13px] text-zinc-400 transition-colors hover:bg-white/10 ${FOCUS_RING}`}
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 truncate">Search tickets, customers…</span>
        <kbd className="ml-auto hidden shrink-0 items-center rounded border border-white/10 bg-zinc-900 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400 sm:flex">
          ⌘K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={onNewTicket}
          className={`flex h-11 items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-emerald-600 ${FOCUS_RING}`}
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">New ticket</span>
        </button>

        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            aria-haspopup="true"
            aria-expanded={notifOpen}
            onClick={() => {
              setNotifOpen((v) => !v);
              setAccountOpen(false);
            }}
            className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/5 hover:text-zinc-100 ${FOCUS_RING}`}
          >
            <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
            {hasAlerts ? (
              <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-rose-400" aria-hidden="true" />
            ) : null}
          </button>
          {notifOpen ? (
            <div
              role="group"
              aria-label="Notifications"
              className="absolute right-0 top-[52px] z-30 max-h-72 w-72 overflow-y-auto rounded-lg border border-white/10 bg-zinc-900 py-1.5 shadow-lg shadow-black/40"
            >
              {NOTIFICATIONS.length === 0 ? (
                <p className="px-3.5 py-2.5 text-[13px] font-normal text-zinc-400">You&rsquo;re all caught up.</p>
              ) : (
                <ul>
                  {NOTIFICATIONS.map((n) => (
                    <li key={n.id} className="border-b border-white/5 px-3.5 py-2.5 text-[13px] font-normal text-zinc-300 last:border-0">
                      {n.text}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}
        </div>

        <div className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={accountOpen}
            aria-label="TK account menu"
            onClick={() => {
              setAccountOpen((v) => !v);
              setNotifOpen(false);
            }}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-[12px] font-semibold text-zinc-100 ${FOCUS_RING}`}
          >
            TK
          </button>
          {accountOpen ? (
            <ul role="menu" aria-label="Account" className="absolute right-0 top-[52px] z-30 w-48 rounded-lg border border-white/10 bg-zinc-900 py-1 shadow-lg shadow-black/40">
              <li role="none">
                <button role="menuitem" type="button" className={`block w-full px-3 py-2 text-left text-[13px] text-zinc-200 hover:bg-white/5 ${FOCUS_RING}`}>
                  Account settings
                </button>
              </li>
              <li role="none">
                <button role="menuitem" type="button" className={`block w-full px-3 py-2 text-left text-[13px] text-zinc-200 hover:bg-white/5 ${FOCUS_RING}`}>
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

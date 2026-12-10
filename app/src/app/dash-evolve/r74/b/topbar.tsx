"use client";

import { useState } from "react";
import { Bell, LogOut, Menu, Plus, Search } from "lucide-react";
import { FOCUS_RING } from "./ui";

const NOTIFICATIONS = [
  { id: "n1", text: "PL-10429 is out of hours 40 miles short of Columbia." },
  { id: "n2", text: "PL-10437 held at the Savannah port access gate." },
  { id: "n3", text: "Carrier confirmation received for PL-10438." },
];

export function Topbar({
  onOpenPalette,
  onOpenMenu,
  onOpenNewLoad,
}: {
  onOpenPalette: () => void;
  onOpenMenu: () => void;
  onOpenNewLoad: () => void;
}) {
  // Each of these two menus owns its own open flag — opening one closes the other, but neither
  // touches the grid, filters, or anything in DashboardClient.
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [signedOutMessage, setSignedOutMessage] = useState("");

  return (
    <header className="relative flex h-14 shrink-0 items-center gap-3 border-b border-zinc-200 bg-white px-4 sm:px-6">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Open navigation menu"
        className={`-ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 md:hidden ${FOCUS_RING}`}
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      {/* Brand wordmark, not a heading — the page's single <h1> lives in the main content. */}
      <span
        className="text-[15px] font-semibold text-zinc-900 md:hidden"
        style={{ fontFamily: "var(--font-display-grotesk)" }}
      >
        Portline
      </span>

      <button
        type="button"
        onClick={onOpenPalette}
        className={`ml-0 flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-left text-zinc-600 hover:bg-zinc-100 sm:ml-2 sm:max-w-sm ${FOCUS_RING}`}
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-[13px] font-normal">Search loads, shippers, carriers…</span>
        <kbd className="hidden shrink-0 rounded border border-zinc-300 bg-white px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 sm:inline-block">
          ⌘K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenNewLoad}
          className={`hidden items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 text-[13px] font-medium text-white hover:bg-emerald-800 sm:inline-flex ${FOCUS_RING}`}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New load
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setAccountOpen(false);
              setNotifOpen((v) => !v);
            }}
            aria-expanded={notifOpen}
            aria-label="Notifications"
            className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 ${FOCUS_RING}`}
          >
            <Bell className="h-4.5 w-4.5" aria-hidden="true" />
            <span
              className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-emerald-600"
              aria-hidden="true"
            />
          </button>
          {notifOpen && (
            <div
              role="group"
              aria-label="Notifications"
              className="absolute right-0 z-30 mt-1 w-72 rounded-lg border border-zinc-200 bg-white p-2 shadow-lg"
            >
              <p className="px-2 py-1 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                Dispatch alerts
              </p>
              <ul className="flex flex-col gap-0.5">
                {NOTIFICATIONS.map((n) => (
                  <li
                    key={n.id}
                    className="rounded-md px-2 py-1.5 text-[12px] font-normal text-zinc-700"
                  >
                    {n.text}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                className={`mt-1 flex w-full items-center justify-center rounded-md border border-zinc-200 px-2 py-1 text-[11px] font-medium text-zinc-600 hover:bg-zinc-50 ${FOCUS_RING}`}
              >
                Close
              </button>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen(false);
              setAccountOpen((v) => !v);
            }}
            aria-expanded={accountOpen}
            aria-label="MK account menu"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-300 ${FOCUS_RING}`}
          >
            MK
          </button>
          {accountOpen && (
            <div
              role="group"
              aria-label="Account"
              className="absolute right-0 z-30 mt-1 w-52 rounded-lg border border-zinc-200 bg-white p-2 shadow-lg"
            >
              <div className="px-2 py-1.5">
                <p className="text-[12px] font-medium text-zinc-900">Mara Kessler</p>
                <p className="text-[11px] font-normal text-zinc-500">mara@portline.app</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAccountOpen(false);
                  setSignedOutMessage("Signed out of the demo session.");
                }}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12px] font-normal text-red-700 hover:bg-red-50 ${FOCUS_RING}`}
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {signedOutMessage}
      </p>
    </header>
  );
}

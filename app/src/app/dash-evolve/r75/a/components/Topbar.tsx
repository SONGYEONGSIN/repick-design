'use client';

import { Bell, LogOut, Menu, Plus, Search, Settings } from "lucide-react";
import { useState } from "react";
import type { NavId } from "./Sidebar";

const NOTIFICATIONS = [
  { id: "n1", text: "Checkout button color crossed 1,000 conversions on Treatment.", time: "2h ago" },
  { id: "n2", text: "Pricing page layout is scheduled to conclude in 2 days.", time: "1d ago" },
];

type Props = {
  onOpenMobileNav: () => void;
  onOpenPalette: () => void;
  onNewExperiment: () => void;
  onLogout: () => void;
  onNavChange: (id: NavId) => void;
};

export default function Topbar({ onOpenMobileNav, onOpenPalette, onNewExperiment, onLogout, onNavChange }: Props) {
  const [bellOpen, setBellOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);

  return (
    // Header control height: every interactive control in this bar is h-11 (44px), uniformly —
    // the bar itself is exactly that tall too, so controls sit flush top-to-bottom with no extra
    // vertical padding to keep uniform.
    <header className="flex h-11 items-center gap-2 border-b border-zinc-200 bg-white px-4 sm:gap-3 sm:px-6">
      <button
        type="button"
        onClick={onOpenMobileNav}
        aria-label="Open navigation menu"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 md:hidden"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <h1 className="min-w-0 shrink truncate text-sm font-bold text-zinc-900 sm:text-base">Experiment comparison</h1>

      <button
        type="button"
        onClick={onOpenPalette}
        className="ml-2 hidden h-11 min-w-0 max-w-[14rem] shrink items-center gap-2 rounded-lg border border-zinc-200 px-3 text-xs font-normal text-zinc-600 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 md:flex"
      >
        <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">Search experiments…</span>
        <kbd className="ml-2 shrink-0 rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600">⌘K</kbd>
      </button>

      <button
        type="button"
        onClick={onOpenPalette}
        aria-label="Search experiments"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 md:hidden"
      >
        <Search className="h-4 w-4" aria-hidden="true" />
      </button>

      <div className="ml-auto flex items-center gap-1">
        <button
          type="button"
          onClick={onNewExperiment}
          aria-label="New experiment"
          className="flex h-11 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-xs font-bold text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">New experiment</span>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setBellOpen((v) => !v);
              setAvatarOpen(false);
            }}
            aria-expanded={bellOpen}
            aria-haspopup="true"
            aria-label="Notifications"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
          </button>
          {bellOpen && (
            <>
              <button type="button" aria-label="Close notifications" className="fixed inset-0 z-10" onClick={() => setBellOpen(false)} />
              <div className="absolute right-0 top-full z-20 mt-2 w-72 rounded-lg border border-zinc-200 bg-white p-1.5 shadow-lg">
                <p className="px-2 py-1 text-xs font-bold text-zinc-700">Notifications</p>
                <ul>
                  {NOTIFICATIONS.map((n) => (
                    <li key={n.id} className="rounded-md px-2 py-2 hover:bg-zinc-50">
                      <p className="text-xs font-normal text-zinc-700">{n.text}</p>
                      <p className="mt-0.5 text-[11px] font-normal text-zinc-500">{n.time}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>

        {/*
          Account menu — the button's VISIBLE text is the initials "MR". This is the exact pattern
          Lighthouse's `label-content-name-mismatch` audit checks: it compares the accessible name
          against rendered visible text, and `aria-hidden` on the visible text changes nothing
          about what is visually present, so it never satisfies this rule. The fix applied here is
          to give the custom `aria-label` a value that LITERALLY CONTAINS the visible text "MR" as
          a substring ("MR, account menu for Mina Reyes" starts with it) — confirmed to work,
          independent of any aria-hidden. The initials text itself is left in the normal (non
          aria-hidden) accessible tree.
        */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setAvatarOpen((v) => !v);
              setBellOpen(false);
            }}
            aria-expanded={avatarOpen}
            aria-haspopup="true"
            aria-label="MR, account menu for Mina Reyes"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-200 text-xs font-bold text-zinc-700">MR</span>
          </button>
          {avatarOpen && (
            <>
              <button type="button" aria-label="Close account menu" className="fixed inset-0 z-10" onClick={() => setAvatarOpen(false)} />
              <div className="absolute right-0 top-full z-20 mt-2 w-48 rounded-lg border border-zinc-200 bg-white p-1 shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    onNavChange("settings");
                    setAvatarOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600"
                >
                  <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                  Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAvatarOpen(false);
                    onLogout();
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Log out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

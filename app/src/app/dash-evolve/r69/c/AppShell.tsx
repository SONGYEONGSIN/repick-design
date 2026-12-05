"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bell,
  CalendarDays,
  ChevronDown,
  Columns3,
  Hash,
  LayoutList,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  User,
  X,
} from "lucide-react";
import { CHANNEL_META, CHANNEL_IDS, STAGE_META, STAGE_IDS } from "./data";
import { FOCUS_RING, FOCUS_RING_INSET } from "./focus";
import { ACCENT_SOLID } from "./ui";

export type NavKey = "calendar" | "board" | "library" | "channels" | "settings";

const NAV_ITEMS: Array<{ key: NavKey; label: string; icon: typeof CalendarDays }> = [
  { key: "calendar", label: "Calendar", icon: CalendarDays },
  { key: "board", label: "Board", icon: Columns3 },
  { key: "library", label: "Library", icon: LayoutList },
  { key: "channels", label: "Channels", icon: Hash },
  { key: "settings", label: "Settings", icon: Settings },
];

const WORKSPACES = ["Birchwood Coffee Co. — Marketing", "Birchwood Coffee Co. — Sandbox"];

const NOTIFICATIONS = [
  { id: "n1", text: "Cyber week promo teaser still needs review before Nov 30.", time: "2m ago" },
  { id: "n2", text: "3 Instagram posts are scheduled to go live this week.", time: "40m ago" },
  { id: "n3", text: "Grinder buying guide draft is 9 days past its target date.", time: "2h ago" },
];

const CURRENT_USER = { initials: "NP", name: "Nora Picard", role: "Content lead", email: "nora.picard@birchwoodcoffee.example" };

function useOutsideClose(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    function onPointer(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
  return ref;
}

export default function AppShell({
  activeNav,
  onNavChange,
  onOpenSearch,
  onToast,
  children,
}: {
  activeNav: NavKey;
  onNavChange: (key: NavKey) => void;
  onOpenSearch: () => void;
  onToast: (message: string) => void;
  children: React.ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const [workspace, setWorkspace] = useState(WORKSPACES[0]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unread, setUnread] = useState(NOTIFICATIONS.length);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [topUserMenuOpen, setTopUserMenuOpen] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  const [newContentOpen, setNewContentOpen] = useState(false);
  const topUserMenuRef = useOutsideClose(topUserMenuOpen, () => setTopUserMenuOpen(false));

  return (
    <div className="flex h-dvh overflow-hidden bg-zinc-50 text-zinc-900">
      {drawerOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-30 bg-zinc-900/40 lg:hidden"
        />
      )}

      <aside
        id="mobile-nav"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-zinc-200 bg-white transition-transform duration-200 motion-reduce:transition-none lg:static lg:z-auto lg:translate-x-0 lg:transition-none ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-zinc-200 px-4">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
              <CalendarDays aria-hidden="true" className="size-4.5" />
            </span>
            <span style={{ fontFamily: "var(--font-display-grotesk)" }} className="text-base font-semibold text-zinc-900">
              Tideline
            </span>
          </div>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setDrawerOpen(false)}
            className={`flex size-9 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 lg:hidden ${FOCUS_RING}`}
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>

        <div className="relative shrink-0 border-b border-zinc-200 p-3">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={workspaceMenuOpen}
            onClick={() => setWorkspaceMenuOpen((v) => !v)}
            className={`flex h-11 w-full items-center justify-between gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-3 text-left text-sm text-zinc-700 hover:bg-zinc-100 ${FOCUS_RING}`}
          >
            <span className="truncate">{workspace}</span>
            <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-zinc-600" />
          </button>
          {workspaceMenuOpen && (
            <ul role="listbox" aria-label="Workspaces" className="absolute left-3 right-3 top-full z-10 mt-1 overflow-hidden rounded-md border border-zinc-200 bg-white shadow-lg">
              {WORKSPACES.map((w) => (
                <li key={w}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={w === workspace}
                    onClick={() => {
                      setWorkspace(w);
                      setWorkspaceMenuOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left text-sm ${FOCUS_RING_INSET} ${
                      w === workspace ? "bg-emerald-50 text-emerald-700" : "text-zinc-700 hover:bg-zinc-50"
                    }`}
                  >
                    {w}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <nav aria-label="Primary" className="min-h-0 flex-1 overflow-y-auto p-3">
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = item.key === activeNav;
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => {
                      onNavChange(item.key);
                      setDrawerOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium ${FOCUS_RING} ${
                      active ? "bg-emerald-50 text-emerald-700" : "text-zinc-700 hover:bg-zinc-100"
                    }`}
                  >
                    <Icon aria-hidden="true" className="size-4.5 shrink-0" />
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="relative shrink-0 border-t border-zinc-200 p-3">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={avatarMenuOpen}
            onClick={() => setAvatarMenuOpen((v) => !v)}
            className={`flex h-12 w-full items-center gap-2.5 rounded-md px-2 text-left hover:bg-zinc-100 ${FOCUS_RING}`}
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-semibold text-emerald-700">
              {CURRENT_USER.initials}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-zinc-900">{CURRENT_USER.name}</span>
              <span className="block truncate text-xs font-normal text-zinc-600">{CURRENT_USER.role}</span>
            </span>
            <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-zinc-600" />
          </button>
          {avatarMenuOpen && (
            <div role="menu" aria-label="Account menu" className="absolute inset-x-3 bottom-full z-10 mb-1 overflow-hidden rounded-md border border-zinc-200 bg-white shadow-lg">
              <div className="border-b border-zinc-200 px-3 py-2.5">
                <p className="truncate text-sm font-medium text-zinc-900">{CURRENT_USER.name}</p>
                <p className="truncate text-xs font-normal text-zinc-600">{CURRENT_USER.email}</p>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setAvatarMenuOpen(false);
                  setSignedOut(true);
                }}
                className={`flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING_INSET}`}
              >
                <LogOut aria-hidden="true" className="size-4 text-zinc-500" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-zinc-200 bg-white px-4">
          <button
            type="button"
            aria-label="Open navigation"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav"
            onClick={() => setDrawerOpen(true)}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-zinc-700 hover:bg-zinc-100 lg:hidden ${FOCUS_RING}`}
          >
            <Menu aria-hidden="true" className="size-5" />
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            className={`flex h-11 min-w-0 flex-1 items-center gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-600 hover:bg-zinc-100 sm:max-w-xs ${FOCUS_RING}`}
          >
            <Search aria-hidden="true" className="size-4 shrink-0" />
            <span className="truncate">Search content…</span>
            <kbd className="ml-auto hidden shrink-0 rounded border border-zinc-200 bg-white px-1.5 py-0.5 text-[10px] font-normal text-zinc-600 sm:inline">
              &#8984;K
            </kbd>
          </button>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setNewContentOpen(true)}
              className={`${ACCENT_SOLID} flex h-11 items-center gap-1.5 rounded-md px-3.5 text-sm font-medium ${FOCUS_RING}`}
            >
              <Plus aria-hidden="true" className="size-4 shrink-0" />
              <span className="sr-only sm:not-sr-only">New content</span>
            </button>

            <div className="relative">
              <button
                type="button"
                aria-haspopup="true"
                aria-expanded={notifOpen}
                onClick={() => {
                  setNotifOpen((v) => !v);
                  if (!notifOpen) setUnread(0);
                }}
                className={`relative flex h-11 w-11 items-center justify-center rounded-md text-zinc-700 hover:bg-zinc-100 ${FOCUS_RING}`}
              >
                <Bell aria-hidden="true" className="size-4.5" />
                {unread > 0 && (
                  <span aria-hidden="true" className="absolute right-2 top-2 flex size-4 items-center justify-center rounded-full bg-emerald-700 text-[10px] font-semibold tabular-nums text-white">
                    {unread}
                  </span>
                )}
                <span className="sr-only">{unread > 0 ? `${unread} unread notifications` : "Notifications"}</span>
              </button>
              {notifOpen && (
                <div role="menu" aria-label="Notifications" className="absolute right-0 top-full z-20 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-md border border-zinc-200 bg-white shadow-lg">
                  <p className="border-b border-zinc-200 px-3 py-2 text-[11px] font-medium uppercase tracking-wide text-zinc-600">
                    Notifications
                  </p>
                  <ul className="max-h-72 overflow-y-auto">
                    {NOTIFICATIONS.map((n) => (
                      <li key={n.id} className="border-b border-zinc-100 px-3 py-2.5 last:border-b-0">
                        <p className="text-sm font-normal text-zinc-900">{n.text}</p>
                        <p className="mt-0.5 text-xs font-normal text-zinc-600">{n.time}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div ref={topUserMenuRef} className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={topUserMenuOpen}
                onClick={() => setTopUserMenuOpen((v) => !v)}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-emerald-50 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 ${FOCUS_RING}`}
              >
                {CURRENT_USER.initials}
                <span className="sr-only">{CURRENT_USER.name} account menu</span>
              </button>
              {topUserMenuOpen && (
                <div role="menu" aria-label="Account" className="absolute right-0 top-full z-20 mt-2 w-60 overflow-hidden rounded-md border border-zinc-200 bg-white shadow-lg">
                  <div className="border-b border-zinc-200 px-3 py-2.5">
                    <p className="truncate text-sm font-medium text-zinc-900">{CURRENT_USER.name}</p>
                    <p className="truncate text-xs font-normal text-zinc-600">{CURRENT_USER.email}</p>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setTopUserMenuOpen(false);
                      onNavChange("settings");
                    }}
                    className={`flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING_INSET}`}
                  >
                    <User aria-hidden="true" className="size-4 shrink-0 text-zinc-500" />
                    Account settings
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setTopUserMenuOpen(false);
                      setSignedOut(true);
                    }}
                    className={`flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING_INSET}`}
                  >
                    <LogOut aria-hidden="true" className="size-4 shrink-0 text-zinc-500" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main id="main-content" className="min-h-0 flex-1 overflow-y-auto">
          {activeNav === "calendar" || activeNav === "board" || activeNav === "library" ? children : <StubPanel navKey={activeNav} onBack={() => onNavChange("calendar")} />}
        </main>
      </div>

      {newContentOpen && (
        <NewContentModal
          onClose={() => setNewContentOpen(false)}
          onCreate={(title, stage) => {
            setNewContentOpen(false);
            onToast(`Added "${title}" to ${STAGE_META[stage].label}.`);
          }}
        />
      )}

      {signedOut && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 px-4">
          <div className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-6 text-center shadow-2xl">
            <p className="text-base font-semibold text-zinc-900">You&apos;ve been signed out</p>
            <p className="mt-1.5 text-sm font-normal text-zinc-600">Sign back in to resume planning {workspace}.</p>
            <button
              type="button"
              onClick={() => setSignedOut(false)}
              className={`${ACCENT_SOLID} mt-4 h-11 w-full rounded-md text-sm font-medium ${FOCUS_RING}`}
            >
              Sign back in
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function StubPanel({ navKey, onBack }: { navKey: NavKey; onBack: () => void }) {
  const copy: Record<Extract<NavKey, "channels" | "settings">, { title: string; body: string; icon: typeof Hash }> = {
    channels: {
      title: "Channels",
      body: "Connection settings and posting defaults for each channel live here. From Calendar or Board, pin any card to inspect that piece of content in the pinned panel.",
      icon: Hash,
    },
    settings: {
      title: "Settings",
      body: "Workspace, team and notification preferences for Tideline are managed here.",
      icon: Settings,
    },
  };
  const { title, body, icon: Icon } = copy[navKey as Extract<NavKey, "channels" | "settings">];

  return (
    <div className="flex h-full items-center justify-center overflow-y-auto p-6">
      <div className="max-w-sm text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <Icon aria-hidden="true" className="size-6" />
        </span>
        <h1 className="mt-4 text-lg font-semibold text-zinc-900">{title}</h1>
        <p className="mt-2 text-sm font-normal text-zinc-600">{body}</p>
        <button type="button" onClick={onBack} className={`mt-5 h-11 rounded-md border border-zinc-200 px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}>
          Back to Calendar
        </button>
      </div>
    </div>
  );
}

function NewContentModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (title: string, stage: (typeof STAGE_IDS)[number]) => void;
}) {
  const [title, setTitle] = useState("");
  const [channel, setChannel] = useState(CHANNEL_IDS[0]);
  const [stage, setStage] = useState(STAGE_IDS[0]);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    firstFieldRef.current?.focus();
  }, []);

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 px-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <div role="dialog" aria-modal="true" aria-labelledby="new-content-title" className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 id="new-content-title" className="text-base font-semibold text-zinc-900">
            New content idea
          </h2>
          <button type="button" aria-label="Close dialog" onClick={onClose} className={`flex size-8 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 ${FOCUS_RING}`}>
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>

        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            onCreate(title.trim() || "Untitled idea", stage);
          }}
        >
          <div>
            <label htmlFor="new-content-title-field" className="mb-1 block text-xs font-medium text-zinc-600">
              Title
            </label>
            <input
              ref={firstFieldRef}
              id="new-content-title-field"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Holiday hours announcement"
              className={`h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm font-normal text-zinc-900 placeholder:text-zinc-500 ${FOCUS_RING}`}
            />
          </div>
          <div>
            <label htmlFor="new-content-channel" className="mb-1 block text-xs font-medium text-zinc-600">
              Channel
            </label>
            <select
              id="new-content-channel"
              value={channel}
              onChange={(e) => setChannel(e.target.value as (typeof CHANNEL_IDS)[number])}
              className={`h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm font-normal text-zinc-900 ${FOCUS_RING}`}
            >
              {CHANNEL_IDS.map((c) => (
                <option key={c} value={c}>
                  {CHANNEL_META[c].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="new-content-stage" className="mb-1 block text-xs font-medium text-zinc-600">
              Stage
            </label>
            <select
              id="new-content-stage"
              value={stage}
              onChange={(e) => setStage(e.target.value as (typeof STAGE_IDS)[number])}
              className={`h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm font-normal text-zinc-900 ${FOCUS_RING}`}
            >
              {STAGE_IDS.map((s) => (
                <option key={s} value={s}>
                  {STAGE_META[s].label}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-1 flex justify-end gap-2">
            <button type="button" onClick={onClose} className={`h-10 rounded-md border border-zinc-200 px-3.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}>
              Cancel
            </button>
            <button type="submit" className={`${ACCENT_SOLID} h-10 rounded-md px-3.5 text-sm font-medium ${FOCUS_RING}`}>
              Add idea
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

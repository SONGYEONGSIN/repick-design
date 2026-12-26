"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bell,
  Building2,
  ChevronDown,
  Download,
  Flag,
  LayoutList,
  LogOut,
  Menu,
  ScanSearch,
  Settings,
  User,
  X,
} from "lucide-react";
import { COMPANY_NAME } from "./data";
import { FOCUS_RING, FOCUS_RING_INSET } from "./focus";
import { ACCENT_SOLID } from "./ui";

type NavKey = "queue" | "rules" | "departments" | "settings";

const NAV_ITEMS: Array<{ key: NavKey; label: string; icon: typeof LayoutList }> = [
  { key: "queue", label: "Audit queue", icon: LayoutList },
  { key: "rules", label: "Flag rules", icon: Flag },
  { key: "departments", label: "Departments", icon: Building2 },
  { key: "settings", label: "Settings", icon: Settings },
];

const WORKSPACES = [`${COMPANY_NAME} — Global`, `${COMPANY_NAME} — EMEA`];

const NOTIFICATIONS = [
  { id: "n1", text: "Wyatt Sorensen's R-0514 was escalated — risk score 95, three open violations.", time: "6m ago" },
  { id: "n2", text: "Marcus Webb's R-0512 crossed the missing-receipt threshold and auto-escalated.", time: "41m ago" },
  { id: "n3", text: "Greta Lindqvist's R-0511 has been awaiting a receipt for 6 days.", time: "2h ago" },
];

const CURRENT_USER = { initials: "RK", name: "Renata Kowalski", role: "Audit lead, Finance", email: "renata.kowalski@solenne-dynamics.example" };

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
  onOpenSearch,
  children,
}: {
  onOpenSearch: () => void;
  children: React.ReactNode;
}) {
  const [activeNav, setActiveNav] = useState<NavKey>("queue");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const [workspace, setWorkspace] = useState(WORKSPACES[0]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unread, setUnread] = useState(NOTIFICATIONS.length);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [topUserMenuOpen, setTopUserMenuOpen] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const topUserMenuRef = useOutsideClose(topUserMenuOpen, () => setTopUserMenuOpen(false));
  const notifRef = useOutsideClose(notifOpen, () => setNotifOpen(false));

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(id);
  }, [toast]);

  return (
    <div className="flex h-dvh overflow-hidden bg-zinc-950 text-zinc-100">
      {drawerOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-30 bg-zinc-950/70 lg:hidden"
        />
      )}

      <aside
        id="mobile-nav"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-white/10 bg-zinc-950 transition-transform duration-200 motion-reduce:transition-none lg:static lg:z-auto lg:translate-x-0 lg:transition-none ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-md bg-cyan-400/15 text-cyan-300">
              <ScanSearch aria-hidden="true" className="size-4.5" />
            </span>
            <span style={{ fontFamily: "var(--font-display-mono)" }} className="text-base font-semibold text-zinc-50">
              Probity
            </span>
          </div>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setDrawerOpen(false)}
            className={`flex size-9 items-center justify-center rounded-md text-zinc-400 hover:bg-white/10 lg:hidden ${FOCUS_RING}`}
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>

        <div className="relative shrink-0 border-b border-white/10 p-3">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={workspaceMenuOpen}
            onClick={() => setWorkspaceMenuOpen((v) => !v)}
            className={`flex h-11 w-full items-center justify-between gap-2 rounded-md border border-white/10 bg-white/5 px-3 text-left text-sm text-zinc-200 hover:bg-white/10 ${FOCUS_RING}`}
          >
            <span className="truncate">{workspace}</span>
            <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-zinc-400" />
          </button>
          {workspaceMenuOpen && (
            <ul role="listbox" aria-label="Workspaces" className="absolute left-3 right-3 top-full z-10 mt-1 overflow-hidden rounded-md border border-white/10 bg-zinc-900 shadow-xl">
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
                      w === workspace ? "bg-cyan-400/15 text-cyan-200" : "text-zinc-200 hover:bg-white/10"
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
                      setActiveNav(item.key);
                      setDrawerOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium ${FOCUS_RING} ${
                      active ? "bg-cyan-400/15 text-cyan-200" : "text-zinc-300 hover:bg-white/10 hover:text-zinc-100"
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

        <div className="relative shrink-0 border-t border-white/10 p-3">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={avatarMenuOpen}
            onClick={() => setAvatarMenuOpen((v) => !v)}
            className={`flex h-12 w-full items-center gap-2.5 rounded-md px-2 text-left hover:bg-white/5 ${FOCUS_RING}`}
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-cyan-400/20 text-xs font-semibold text-cyan-200">
              {CURRENT_USER.initials}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-zinc-100">{CURRENT_USER.name}</span>
              <span className="block truncate text-xs font-normal text-zinc-400">{CURRENT_USER.role}</span>
            </span>
            <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-zinc-400" />
          </button>
          {avatarMenuOpen && (
            <div role="menu" aria-label="Account menu" className="absolute inset-x-3 bottom-full z-10 mb-1 overflow-hidden rounded-md border border-white/10 bg-zinc-900 shadow-xl">
              <div className="border-b border-white/10 px-3 py-2.5">
                <p className="truncate text-sm font-medium text-zinc-100">{CURRENT_USER.name}</p>
                <p className="truncate text-xs font-normal text-zinc-400">{CURRENT_USER.email}</p>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setAvatarMenuOpen(false);
                  setSignedOut(true);
                }}
                className={`flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm font-normal text-zinc-200 hover:bg-white/10 ${FOCUS_RING_INSET}`}
              >
                <LogOut aria-hidden="true" className="size-4 text-zinc-400" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-white/10 bg-zinc-950 px-4">
          <a
            href="#main-content"
            className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-50 focus-visible:rounded-md focus-visible:bg-cyan-500 focus-visible:px-3 focus-visible:py-2 focus-visible:text-sm focus-visible:font-medium focus-visible:text-zinc-950"
          >
            Skip to audit queue
          </a>
          <button
            type="button"
            aria-label="Open navigation"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav"
            onClick={() => setDrawerOpen(true)}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-zinc-300 hover:bg-white/10 lg:hidden ${FOCUS_RING}`}
          >
            <Menu aria-hidden="true" className="size-5" />
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            className={`flex h-11 min-w-0 flex-1 items-center gap-2 rounded-md border border-white/10 bg-white/5 px-3 text-sm text-zinc-400 hover:bg-white/10 sm:max-w-xs ${FOCUS_RING}`}
          >
            <ScanSearch aria-hidden="true" className="size-4 shrink-0" />
            <span className="truncate">Jump to a report…</span>
            <kbd className="ml-auto hidden shrink-0 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-normal text-zinc-400 sm:inline">
              &#8984;K
            </kbd>
          </button>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setToast(`Audit log exported for ${workspace} — 12 flagged reports, 46 line items.`)}
              className={`${ACCENT_SOLID} flex h-11 items-center gap-1.5 rounded-md px-3.5 text-sm font-medium ${FOCUS_RING}`}
            >
              <Download aria-hidden="true" className="size-4 shrink-0" />
              <span className="sr-only sm:not-sr-only">Export audit log</span>
            </button>

            <div ref={notifRef} className="relative">
              <button
                type="button"
                aria-haspopup="true"
                aria-expanded={notifOpen}
                onClick={() => {
                  setNotifOpen((v) => !v);
                  if (!notifOpen) setUnread(0);
                }}
                className={`relative flex h-11 w-11 items-center justify-center rounded-md text-zinc-300 hover:bg-white/10 ${FOCUS_RING}`}
              >
                <Bell aria-hidden="true" className="size-4.5" />
                {unread > 0 && (
                  <span aria-hidden="true" className="absolute right-2 top-2 flex size-4 items-center justify-center rounded-full bg-cyan-500 text-[10px] font-semibold tabular-nums text-zinc-950">
                    {unread}
                  </span>
                )}
                <span className="sr-only">{unread > 0 ? `${unread} unread notifications` : "Notifications"}</span>
              </button>
              {notifOpen && (
                <div role="menu" aria-label="Notifications" className="absolute right-0 top-full z-20 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-md border border-white/10 bg-zinc-900 shadow-xl">
                  <p className="border-b border-white/10 px-3 py-2 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                    Notifications
                  </p>
                  <ul className="max-h-72 overflow-y-auto">
                    {NOTIFICATIONS.map((n) => (
                      <li key={n.id} className="border-b border-white/5 px-3 py-2.5 last:border-b-0">
                        <p className="text-sm font-normal text-zinc-200">{n.text}</p>
                        <p className="mt-0.5 text-xs font-normal text-zinc-400">{n.time}</p>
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
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-xs font-semibold text-cyan-200 hover:bg-white/10 ${FOCUS_RING}`}
              >
                {CURRENT_USER.initials}
                <span className="sr-only">{CURRENT_USER.name} account menu</span>
              </button>
              {topUserMenuOpen && (
                <div role="menu" aria-label="Account" className="absolute right-0 top-full z-20 mt-2 w-60 overflow-hidden rounded-md border border-white/10 bg-zinc-900 shadow-xl">
                  <div className="border-b border-white/10 px-3 py-2.5">
                    <p className="truncate text-sm font-medium text-zinc-100">{CURRENT_USER.name}</p>
                    <p className="truncate text-xs font-normal text-zinc-400">{CURRENT_USER.email}</p>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setTopUserMenuOpen(false);
                      setActiveNav("settings");
                    }}
                    className={`flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm font-normal text-zinc-200 hover:bg-white/10 ${FOCUS_RING_INSET}`}
                  >
                    <User aria-hidden="true" className="size-4 shrink-0 text-zinc-400" />
                    Account settings
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setTopUserMenuOpen(false);
                      setSignedOut(true);
                    }}
                    className={`flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm font-normal text-zinc-200 hover:bg-white/10 ${FOCUS_RING_INSET}`}
                  >
                    <LogOut aria-hidden="true" className="size-4 shrink-0 text-zinc-400" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main id="main-content" className="min-h-0 flex-1 overflow-hidden">
          {activeNav === "queue" ? children : <StubPanel navKey={activeNav} onBack={() => setActiveNav("queue")} />}
        </main>
      </div>

      {toast && (
        <div role="status" aria-live="polite" className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-md border border-cyan-400/30 bg-zinc-900 px-4 py-2.5 text-sm font-normal text-zinc-100 shadow-xl">
          {toast}
        </div>
      )}

      {signedOut && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/90 px-4">
          <div className="w-full max-w-sm rounded-xl border border-white/10 bg-zinc-900 p-6 text-center shadow-2xl">
            <p className="text-base font-semibold text-zinc-50">You&apos;ve been signed out</p>
            <p className="mt-1.5 text-sm font-normal text-zinc-400">Sign back in to resume auditing {workspace}.</p>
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
  const copy: Record<Exclude<NavKey, "queue">, { title: string; body: string; icon: typeof Flag }> = {
    rules: {
      title: "Flag rules",
      body: "Policy-cap, per-diem, duplicate-charge and missing-receipt thresholds are configured here. They are what generated every violation shown against reports in the audit queue.",
      icon: Flag,
    },
    departments: {
      title: "Departments",
      body: "Department-level spend baselines and peer-group definitions live here — the same figures the audit queue's spend comparison chart reads from.",
      icon: Building2,
    },
    settings: {
      title: "Settings",
      body: "Workspace, escalation-routing and notification preferences for Probity are managed here.",
      icon: Settings,
    },
  };
  const { title, body, icon: Icon } = copy[navKey as Exclude<NavKey, "queue">];

  return (
    <div className="flex h-full items-center justify-center overflow-y-auto p-6">
      <div className="max-w-sm text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-cyan-400/15 text-cyan-300">
          <Icon aria-hidden="true" className="size-6" />
        </span>
        <h1 className="mt-4 text-lg font-semibold text-zinc-50">{title}</h1>
        <p className="mt-2 text-sm font-normal text-zinc-400">{body}</p>
        <button type="button" onClick={onBack} className={`mt-5 h-11 rounded-md border border-white/10 px-4 text-sm font-medium text-zinc-200 hover:bg-white/10 ${FOCUS_RING}`}>
          Back to audit queue
        </button>
      </div>
    </div>
  );
}

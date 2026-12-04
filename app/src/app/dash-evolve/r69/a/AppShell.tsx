"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Plug,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  User,
  Workflow as WorkflowIcon,
  X,
} from "lucide-react";
import { FOCUS_RING, FOCUS_RING_INSET } from "./focus";
import { ACCENT_SOLID, Avatar } from "./ui";
import { openIncidentCount } from "./data";

type NavKey = "overview" | "workflows" | "incidents" | "integrations" | "settings";

const NAV_ITEMS: Array<{ key: NavKey; label: string; icon: typeof LayoutDashboard }> = [
  { key: "overview", label: "Run console", icon: LayoutDashboard },
  { key: "workflows", label: "Workflows", icon: WorkflowIcon },
  { key: "incidents", label: "Incidents", icon: ShieldAlert },
  { key: "integrations", label: "Integrations", icon: Plug },
  { key: "settings", label: "Settings", icon: Settings },
];

const WORKSPACES = ["Northwind Labs — Production", "Northwind Labs — Staging"];

const NOTIFICATIONS = [
  { id: "n1", text: "Order Fulfillment Handoff failed 3 times in the last hour — inventory service returning 503.", time: "6m ago" },
  { id: "n2", text: "Expense Report Approval success rate dropped to 88% this week.", time: "41m ago" },
  { id: "n3", text: "Nightly Data Warehouse Load completed in 10m 12s, within target.", time: "2h ago" },
];

const CURRENT_USER = { initials: "RV", name: "Rina Vance", role: "Automation lead", email: "rina.vance@northwind-labs.example" };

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
  children,
}: {
  activeNav: NavKey;
  onNavChange: (key: NavKey) => void;
  onOpenSearch: () => void;
  children: React.ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const [workspace, setWorkspace] = useState(WORKSPACES[0]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unread, setUnread] = useState(NOTIFICATIONS.length);
  const [topUserMenuOpen, setTopUserMenuOpen] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  const [newWorkflowOpen, setNewWorkflowOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const topUserMenuRef = useOutsideClose(topUserMenuOpen, () => setTopUserMenuOpen(false));
  const incidentCount = openIncidentCount();

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(id);
  }, [toast]);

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
            <span className="flex size-8 items-center justify-center rounded-md bg-blue-600 text-white">
              <WorkflowIcon aria-hidden="true" className="size-4.5" />
            </span>
            <span style={{ fontFamily: "var(--font-display-wide)" }} className="text-base font-semibold text-zinc-900">
              Patchbay
            </span>
          </div>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setDrawerOpen(false)}
            className={`flex h-11 w-11 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 lg:hidden ${FOCUS_RING}`}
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
            className={`flex h-11 w-full items-center justify-between gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-3 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-100 ${FOCUS_RING}`}
          >
            <span className="min-w-0 flex-1 truncate">{workspace}</span>
            <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-zinc-500" />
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
                    className={`w-full px-3 py-2 text-left text-sm font-normal ${FOCUS_RING_INSET} ${
                      w === workspace ? "bg-blue-50 text-blue-700" : "text-zinc-700 hover:bg-zinc-100"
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
                      active ? "bg-blue-50 text-blue-700" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                    }`}
                  >
                    <Icon aria-hidden="true" className="size-4.5 shrink-0" />
                    <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
                    {item.key === "incidents" && incidentCount > 0 && (
                      <span className="shrink-0 rounded-full bg-rose-100 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-rose-700">
                        {incidentCount}
                      </span>
                    )}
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
            aria-expanded={topUserMenuOpen}
            onClick={() => setTopUserMenuOpen((v) => !v)}
            className={`flex h-12 w-full items-center gap-2.5 rounded-md px-2 text-left hover:bg-zinc-100 ${FOCUS_RING}`}
          >
            <Avatar name={CURRENT_USER.name} size={32} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-zinc-900">{CURRENT_USER.name}</span>
              <span className="block truncate text-xs font-normal text-zinc-500">{CURRENT_USER.role}</span>
            </span>
            <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-zinc-500" />
          </button>
          {topUserMenuOpen && (
            <div role="menu" aria-label="Account menu" className="absolute inset-x-3 bottom-full z-10 mb-1 overflow-hidden rounded-md border border-zinc-200 bg-white shadow-lg">
              <div className="border-b border-zinc-200 px-3 py-2.5">
                <p className="truncate text-sm font-medium text-zinc-900">{CURRENT_USER.name}</p>
                <p className="truncate text-xs font-normal text-zinc-500">{CURRENT_USER.email}</p>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setTopUserMenuOpen(false);
                  setSignedOut(true);
                }}
                className={`flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-100 ${FOCUS_RING_INSET}`}
              >
                <LogOut aria-hidden="true" className="size-4 text-zinc-500" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center gap-2 border-b border-zinc-200 bg-white px-4">
          <button
            type="button"
            aria-label="Open navigation"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav"
            onClick={() => setDrawerOpen(true)}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 lg:hidden ${FOCUS_RING}`}
          >
            <Menu aria-hidden="true" className="size-5" />
          </button>

          {/*
            THE FIX: this is the header's search / ⌘K-trigger button, and the exact control that
            sank the previous build of this page at 390px. It needs `flex-1` to take up the slack
            in this row, but `flex-1` alone only sets flex-grow/flex-shrink on a flex-basis:0%-ish
            box — it does NOT override the item's own content-based intrinsic minimum width in the
            cross axis of shrinking. Without `min-w-0` sitting right next to `flex-1`, that
            intrinsic minimum wins, the button (and the `truncate` span inside it) refuses to
            shrink, and it pushes the bell + avatar cluster off-screen — an ~8px horizontal
            overflow at 390px. `min-w-0` zeroes that intrinsic minimum so `flex-1` can actually
            shrink the button, and only then does the inner `truncate` span have a meaningful
            width to truncate against.
          */}
          <button
            type="button"
            onClick={onOpenSearch}
            className={`flex h-11 min-w-0 flex-1 items-center gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-3 text-sm font-normal text-zinc-500 hover:bg-zinc-100 sm:max-w-xs ${FOCUS_RING}`}
          >
            <Search aria-hidden="true" className="size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate text-left">Search workflows, runs…</span>
            <kbd className="ml-auto hidden shrink-0 rounded border border-zinc-200 bg-white px-1.5 py-0.5 text-[10px] font-normal text-zinc-500 sm:inline">
              &#8984;K
            </kbd>
          </button>

          {/*
            Audit of every other `flex-1` on this header: the only other candidate is the
            workspace-switcher button in the sidebar above, which lives in its own fixed-width
            aside (not this shrinking row) and already carries `min-w-0` on both itself and its
            inner truncate span. Nothing else in this header row uses `flex-1` — the primary
            action, bell and avatar below are all `shrink-0` fixed-size controls, so none of them
            can be the thing that overflows this row.
          */}
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setNewWorkflowOpen(true)}
              className={`${ACCENT_SOLID} flex h-11 items-center gap-1.5 rounded-md px-3.5 text-sm font-medium ${FOCUS_RING}`}
            >
              <Plus aria-hidden="true" className="size-4 shrink-0" />
              <span className="sr-only sm:not-sr-only">New workflow</span>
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
                className={`relative flex h-11 w-11 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 ${FOCUS_RING}`}
              >
                <Bell aria-hidden="true" className="size-4.5" />
                {unread > 0 && (
                  <span aria-hidden="true" className="absolute right-2 top-2 flex size-4 items-center justify-center rounded-full bg-blue-600 text-[10px] font-semibold tabular-nums text-white">
                    {unread}
                  </span>
                )}
                <span className="sr-only">{unread > 0 ? `${unread} unread notifications` : "Notifications"}</span>
              </button>
              {notifOpen && (
                <div role="menu" aria-label="Notifications" className="absolute right-0 top-full z-20 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-md border border-zinc-200 bg-white shadow-lg">
                  <p className="border-b border-zinc-200 px-3 py-2 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                    Notifications
                  </p>
                  <ul className="max-h-72 overflow-y-auto">
                    {NOTIFICATIONS.map((n) => (
                      <li key={n.id} className="border-b border-zinc-100 px-3 py-2.5 last:border-b-0">
                        <p className="text-sm font-normal text-zinc-700">{n.text}</p>
                        <p className="mt-0.5 text-xs font-normal text-zinc-500">{n.time}</p>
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
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-zinc-200 hover:bg-zinc-100 ${FOCUS_RING}`}
              >
                <Avatar name={CURRENT_USER.name} size={28} />
                <span className="sr-only">{CURRENT_USER.name} account menu</span>
              </button>
              {topUserMenuOpen && (
                <div role="menu" aria-label="Account" className="absolute right-0 top-full z-20 mt-2 w-60 overflow-hidden rounded-md border border-zinc-200 bg-white shadow-lg">
                  <div className="border-b border-zinc-200 px-3 py-2.5">
                    <p className="truncate text-sm font-medium text-zinc-900">{CURRENT_USER.name}</p>
                    <p className="truncate text-xs font-normal text-zinc-500">{CURRENT_USER.email}</p>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setTopUserMenuOpen(false);
                      onNavChange("settings");
                    }}
                    className={`flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-100 ${FOCUS_RING_INSET}`}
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
                    className={`flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-100 ${FOCUS_RING_INSET}`}
                  >
                    <LogOut aria-hidden="true" className="size-4 shrink-0 text-zinc-500" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto">
          {activeNav === "overview" ? children : <StubPanel navKey={activeNav} onBack={() => onNavChange("overview")} />}
        </main>
      </div>

      {newWorkflowOpen && (
        <NewWorkflowModal
          onClose={() => setNewWorkflowOpen(false)}
          onCreate={(name) => {
            setNewWorkflowOpen(false);
            setToast(`"${name}" was created as a draft workflow.`);
          }}
        />
      )}

      {toast && (
        <div role="status" aria-live="polite" className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-md border border-blue-200 bg-white px-4 py-2.5 text-sm font-normal text-zinc-900 shadow-lg">
          {toast}
        </div>
      )}

      {signedOut && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 px-4">
          <div role="alertdialog" aria-modal="true" aria-labelledby="signed-out-title" className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-6 text-center shadow-2xl">
            <p id="signed-out-title" className="text-base font-semibold text-zinc-900">You&apos;ve been signed out</p>
            <p className="mt-1.5 text-sm font-normal text-zinc-500">Sign back in to resume monitoring {workspace}.</p>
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
  const copy: Record<Exclude<NavKey, "overview">, { title: string; body: string; icon: typeof WorkflowIcon }> = {
    workflows: {
      title: "Workflows",
      body: "The full workflow builder and version history live here. From the run console, sort the workflow table and click a row to filter the live feed to that workflow.",
      icon: WorkflowIcon,
    },
    incidents: {
      title: "Incidents",
      body: "Incident rules for failed and retrying runs are managed here. Open incidents also surface in the sidebar badge and the run console's severity panel.",
      icon: ShieldAlert,
    },
    integrations: {
      title: "Integrations",
      body: "Connected apps and webhook endpoints for Patchbay workflows are managed here.",
      icon: Plug,
    },
    settings: {
      title: "Settings",
      body: "Workspace, notification and retry-policy preferences for Patchbay are managed here.",
      icon: Settings,
    },
  };
  const { title, body, icon: Icon } = copy[navKey as Exclude<NavKey, "overview">];

  return (
    <div className="flex h-full items-center justify-center overflow-y-auto p-6">
      <div className="max-w-sm text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          <Icon aria-hidden="true" className="size-6" />
        </span>
        <h1 className="mt-4 text-lg font-semibold text-zinc-900">{title}</h1>
        <p className="mt-2 text-sm font-normal text-zinc-500">{body}</p>
        <button type="button" onClick={onBack} className={`mt-5 h-11 rounded-md border border-zinc-200 px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-100 ${FOCUS_RING}`}>
          Back to run console
        </button>
      </div>
    </div>
  );
}

function NewWorkflowModal({ onClose, onCreate }: { onClose: () => void; onCreate: (name: string) => void }) {
  const [name, setName] = useState("");
  const [trigger, setTrigger] = useState("Webhook");
  const firstFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    firstFieldRef.current?.focus();
  }, []);

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/50 px-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <div role="dialog" aria-modal="true" aria-labelledby="new-workflow-title" className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 id="new-workflow-title" className="text-base font-semibold text-zinc-900">
            New workflow
          </h2>
          <button type="button" aria-label="Close dialog" onClick={onClose} className={`flex size-8 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 ${FOCUS_RING}`}>
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>

        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            onCreate(name.trim() || "Untitled workflow");
          }}
        >
          <div>
            <label htmlFor="new-workflow-name" className="mb-1 block text-xs font-medium text-zinc-500">
              Workflow name
            </label>
            <input
              ref={firstFieldRef}
              id="new-workflow-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Refund Request Handoff"
              className={`h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm font-normal text-zinc-900 placeholder:text-zinc-500 ${FOCUS_RING}`}
            />
          </div>
          <div>
            <label htmlFor="new-workflow-trigger" className="mb-1 block text-xs font-medium text-zinc-500">
              Trigger
            </label>
            <select
              id="new-workflow-trigger"
              value={trigger}
              onChange={(e) => setTrigger(e.target.value)}
              className={`h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm font-normal text-zinc-900 ${FOCUS_RING}`}
            >
              {["Webhook", "Schedule", "Event", "Manual"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="mt-1 flex justify-end gap-2">
            <button type="button" onClick={onClose} className={`h-10 rounded-md border border-zinc-200 px-3.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 ${FOCUS_RING}`}>
              Cancel
            </button>
            <button type="submit" className={`${ACCENT_SOLID} h-10 rounded-md px-3.5 text-sm font-medium ${FOCUS_RING}`}>
              Create draft
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

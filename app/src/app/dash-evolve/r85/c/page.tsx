"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MobileDrawer, Sidebar } from "./components/Sidebar";
import { Topbar, type TopbarNotification } from "./components/Topbar";
import { ThreadRail } from "./components/ThreadRail";
import { ThreadPane } from "./components/ThreadPane";
import { THREADS, WORKSPACES, unreadCount, type EscalationStatus, type MessageVisibility, type Thread } from "./lib/data";

const INITIAL_NOTIFICATIONS: TopbarNotification[] = [
  {
    id: "n1",
    title: "SLA breached — Brightline Freight",
    detail: "Tier 3 escalation is now over its one-hour SLA window.",
    timeLabel: "6m ago",
    read: false,
  },
  {
    id: "n2",
    title: "Auto-escalated to Tier 2",
    detail: "Marlow Biotech's onboarding thread was flagged for manager review.",
    timeLabel: "31m ago",
    read: false,
  },
  {
    id: "n3",
    title: "Weekly escalation digest ready",
    detail: "14 threads closed inside their SLA window last week.",
    timeLabel: "Yesterday",
    read: true,
  },
];

export default function Page() {
  // --- App shell / chrome state ---
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [workspaceIndex, setWorkspaceIndex] = useState(0);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [mobileView, setMobileView] = useState<"list" | "thread">("list");

  // --- The one real data model this page owns: the escalation threads
  // themselves (status, tier, and every message). Everything below reads
  // and writes this single array, so a status change or a new message is
  // automatically consistent everywhere it's rendered. ---
  const [threads, setThreads] = useState<Thread[]>(THREADS);

  // Selection fan-out, kept to exactly two tiers (dash-brief-v3 lesson):
  // the raw id is threaded only into ThreadRail for self-highlighting;
  // the fully-resolved Thread object is threaded only into ThreadPane,
  // the single "detail" consumer. Nothing else reads either one.
  const [selectedId, setSelectedId] = useState<string>(THREADS[0].id);

  const mainHeadingRef = useRef<HTMLHeadingElement>(null);
  const mobileNavTriggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const closeMobileNav = useCallback(() => {
    setMobileNavOpen(false);
    mobileNavTriggerRef.current?.focus();
  }, []);

  const focusSearch = useCallback(() => {
    searchInputRef.current?.focus();
  }, []);

  // Global ⌘K focuses the rail's own search field rather than opening a
  // separate overlay — this console has exactly one place escalations are
  // searched, so there is nothing a modal palette would add.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        focusSearch();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focusSearch]);

  const cycleWorkspace = useCallback(() => {
    setWorkspaceIndex((i) => (i + 1) % WORKSPACES.length);
  }, []);

  const toggleNotificationRead = useCallback((id: string) => {
    setNotifications((cur) => cur.map((n) => (n.id === id ? { ...n, read: !n.read } : n)));
  }, []);

  // Interaction 2: selecting a thread syncs the message pane and marks the
  // thread's own messages read — a real, visible effect on the same data
  // that drives the unread badges, not a cosmetic flag.
  const selectThread = useCallback((id: string) => {
    setSelectedId(id);
    setMobileView("thread");
    setThreads((cur) => cur.map((t) => (t.id === id ? { ...t, messages: t.messages.map((m) => ({ ...m, unread: false })) } : t)));
  }, []);

  const setStatus = useCallback((id: string, status: EscalationStatus) => {
    setThreads((cur) => cur.map((t) => (t.id === id ? { ...t, status } : t)));
  }, []);

  const escalateFurther = useCallback((id: string) => {
    setThreads((cur) =>
      cur.map((t) => (t.id === id ? { ...t, tier: t.tier >= 3 ? 3 : ((t.tier + 1) as Thread["tier"]) } : t))
    );
  }, []);

  const sendMessage = useCallback((id: string, body: string, visibility: MessageVisibility) => {
    setThreads((cur) =>
      cur.map((t) => {
        if (t.id !== id) return t;
        const message = {
          id: `${t.id}-m${t.messages.length + 1}`,
          role: "agent" as const,
          visibility,
          authorName: "Priya Natarajan",
          body,
          timeLabel: "Just now",
          unread: false,
        };
        return { ...t, messages: [...t.messages, message], lastActivityLabel: "Just now" };
      })
    );
  }, []);

  const selectedThread = useMemo(() => threads.find((t) => t.id === selectedId) ?? threads[0], [threads, selectedId]);
  const openCount = useMemo(() => threads.filter((t) => t.status !== "resolved").length, [threads]);
  const inboxCount = useMemo(() => threads.filter((t) => t.status !== "resolved" && unreadCount(t) > 0).length, [threads]);

  return (
    <div className="flex h-dvh bg-white text-zinc-900">
      <Sidebar workspace={WORKSPACES[workspaceIndex]} onCycleWorkspace={cycleWorkspace} activeId="inbox" inboxCount={inboxCount} />
      <MobileDrawer
        open={mobileNavOpen}
        onClose={closeMobileNav}
        workspace={WORKSPACES[workspaceIndex]}
        onCycleWorkspace={cycleWorkspace}
        activeId="inbox"
        inboxCount={inboxCount}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onFocusSearch={focusSearch}
          notifications={notifications}
          onToggleRead={toggleNotificationRead}
          mobileNavTriggerRef={mobileNavTriggerRef}
        />

        <main className="flex min-h-0 flex-1 flex-col px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1
                ref={mainHeadingRef}
                tabIndex={-1}
                className="font-[family-name:var(--font-display-wide)] text-2xl font-semibold text-zinc-900 focus:outline-2 focus:outline-offset-2 focus:outline-teal-600"
              >
                Escalation inbox
              </h1>
              <p className="mt-1 text-sm font-normal text-zinc-500">
                {WORKSPACES[workspaceIndex]} · {openCount} open escalation{openCount === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
            <div className={`${mobileView === "thread" ? "hidden lg:flex" : "flex"} w-full min-w-0 shrink-0 lg:w-[380px]`}>
              <ThreadRail threads={threads} selectedId={selectedId} onSelect={selectThread} searchInputRef={searchInputRef} />
            </div>
            <div className={`${mobileView === "list" ? "hidden lg:flex" : "flex"} min-w-0 flex-1`}>
              <ThreadPane
                thread={selectedThread}
                onSetStatus={setStatus}
                onEscalateFurther={escalateFurther}
                onSendMessage={sendMessage}
                onBackToInbox={() => setMobileView("list")}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

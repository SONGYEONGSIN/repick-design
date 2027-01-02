"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TICKETS, WORKSPACES, NOTIFICATIONS, type Severity } from "./lib/data";
import { Sidebar, MobileDrawer } from "./components/Sidebar";
import { Topbar } from "./components/Topbar";
import { CommandPalette, type CommandAction } from "./components/CommandPalette";
import { QueueRail } from "./components/QueueRail";
import { TicketFeed, FEED_VIEW_OPTIONS, type FeedView } from "./components/TicketFeed";
import { InspectorPanel } from "./components/InspectorPanel";

export default function Page() {
  // --- App shell / chrome state ---
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [workspaceIndex, setWorkspaceIndex] = useState(0);
  const [notifications, setNotifications] = useState(NOTIFICATIONS);

  // --- Independently-scoped widget state. Four disjoint axes, each
  // written by its own controls and read by its own, disjoint set of
  // components — nothing here is a single shared "selectedId" threaded
  // identically into every sibling. ---
  //
  // Axis 1 (feed view + severity filter): written only by the feed's own
  // segmented control and the queue rail's severity chips; read only by
  // the feed's filtering logic.
  const [feedView, setFeedView] = useState<FeedView>("active");
  const [severityFilter, setSeverityFilter] = useState<Severity[]>([]);
  // Axis 2 (selection): a raw id threaded only into the feed for
  // self-highlighting, plus a *separately resolved* full ticket object
  // threaded only into the inspector panel below.
  const [selectedId, setSelectedId] = useState<string>("t1");
  // Axis 3 (queue rail's own sort/pin state) lives entirely inside
  // QueueRail — it never reads or writes selectedId, feedView, or
  // severityFilter, and nothing outside QueueRail reads it either.
  // Axis 4 (chrome-level, unrelated to any of the above): notification
  // read-state and the avatar menu's density toggle.
  const [compact, setCompact] = useState(false);

  const mainHeadingRef = useRef<HTMLHeadingElement>(null);
  const mobileNavTriggerRef = useRef<HTMLButtonElement>(null);

  const closePalette = useCallback(() => {
    setPaletteOpen(false);
    mainHeadingRef.current?.focus();
  }, []);

  const closeMobileNav = useCallback(() => {
    setMobileNavOpen(false);
    mobileNavTriggerRef.current?.focus();
  }, []);

  const selectedTicket = useMemo(() => TICKETS.find((t) => t.id === selectedId) ?? TICKETS[0], [selectedId]);

  const viewTickets = useMemo(() => {
    const byView = TICKETS.filter((t) => {
      if (feedView === "resolved") return t.status === "resolved";
      if (feedView === "escalated") return t.escalated && t.status !== "resolved";
      return t.status !== "resolved";
    });
    if (severityFilter.length === 0) return byView;
    return byView.filter((t) => severityFilter.includes(t.severity));
  }, [feedView, severityFilter]);

  const toggleSeverity = useCallback((severity: Severity) => {
    setSeverityFilter((cur) => (cur.includes(severity) ? cur.filter((s) => s !== severity) : [...cur, severity]));
  }, []);

  const toggleNotificationRead = useCallback((id: string) => {
    setNotifications((cur) => cur.map((n) => (n.id === id ? { ...n, read: !n.read } : n)));
  }, []);

  const cycleWorkspace = useCallback(() => {
    setWorkspaceIndex((i) => (i + 1) % WORKSPACES.length);
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const actions: CommandAction[] = useMemo(() => {
    const list: CommandAction[] = [
      ...FEED_VIEW_OPTIONS.map((opt) => ({
        id: `view-${opt.value}`,
        label: `Show view: ${opt.label}`,
        hint: "Switch the case feed to this view",
        onSelect: () => setFeedView(opt.value),
      })),
      {
        id: "clear-severity",
        label: "Clear severity filter",
        hint: "Show cases of every severity in the feed",
        onSelect: () => setSeverityFilter([]),
      },
      {
        id: "toggle-compact",
        label: compact ? "Switch to comfortable feed rows" : "Switch to compact feed rows",
        hint: "Changes the row density of the case feed",
        onSelect: () => setCompact((v) => !v),
      },
      ...TICKETS.map((t) => ({
        id: `ticket-${t.id}`,
        label: `Open ${t.caseNumber}`,
        hint: `${t.itemTitle} · ${t.buyer.name}`,
        onSelect: () => setSelectedId(t.id),
      })),
    ];
    return list;
  }, [compact]);

  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-50">
      <Sidebar workspace={WORKSPACES[workspaceIndex]} onCycleWorkspace={cycleWorkspace} activeId="disputes" />
      <MobileDrawer
        open={mobileNavOpen}
        onClose={closeMobileNav}
        workspace={WORKSPACES[workspaceIndex]}
        onCycleWorkspace={cycleWorkspace}
        activeId="disputes"
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenPalette={() => setPaletteOpen(true)}
          notifications={notifications}
          onToggleRead={toggleNotificationRead}
          compact={compact}
          onToggleCompact={() => setCompact((v) => !v)}
          mobileNavTriggerRef={mobileNavTriggerRef}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1
                ref={mainHeadingRef}
                tabIndex={-1}
                className="font-[family-name:var(--font-display-wide)] text-2xl font-semibold text-zinc-50 focus:outline-2 focus:outline-offset-2 focus:outline-orange-500"
              >
                Dispute triage console
              </h1>
              <p className="mt-1 text-sm font-normal text-zinc-400">{WORKSPACES[workspaceIndex]} · buyer and seller disputes</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-12 gap-4 lg:gap-5">
            <div className="order-2 col-span-12 min-w-0 lg:order-1 lg:col-span-3">
              <QueueRail tickets={TICKETS} severityFilter={severityFilter} onToggleSeverity={toggleSeverity} />
            </div>

            <div className="order-1 col-span-12 min-w-0 lg:order-2 lg:col-span-6">
              <TicketFeed
                tickets={viewTickets}
                view={feedView}
                onViewChange={setFeedView}
                resultCount={viewTickets.length}
                selectedId={selectedId}
                onSelect={setSelectedId}
                compact={compact}
              />
            </div>

            <div className="order-3 col-span-12 min-w-0 lg:col-span-3">
              <InspectorPanel ticket={selectedTicket} />
            </div>
          </div>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={closePalette} actions={actions} />
    </div>
  );
}

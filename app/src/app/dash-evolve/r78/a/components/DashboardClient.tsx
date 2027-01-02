"use client";

/**
 * Selection → multi-widget sync wiring (documented per repo doctrine — this must match the real
 * state-read sites below, not just describe intent):
 *
 * - `period` (Today / This week / This month segmented control, FeedToolbar): read ONLY by
 *   EventFeed, to decide which rows render. FunnelCard and BlockersCard are cohort-wide summaries
 *   ("this cohort", "this week" as a fixed label) and never re-read `period` — toggling it does
 *   not recompute them.
 * - `activeType` (event-type chips, FeedToolbar): read ONLY by EventFeed, to filter rows by
 *   `EventType`. Not read by FunnelCard or BlockersCard, for the same reason as above.
 * - `pinnedBlockerId` (clicking a row in BlockersCard): read by EventFeed, which does NOT remove
 *   any row for it — it only adds a highlight ring + "Matches pinned blocker" tag to events whose
 *   `stalledAtStage` matches. It is NOT read by FunnelCard, so pinning a blocker never changes the
 *   funnel's numbers. It is also read, separately, by the draft-playbook banner below (to name its
 *   target) when that banner is open — a second, independent read that only changes banner copy
 *   and still touches neither the funnel nor which feed rows render.
 * - FunnelCard's hover/focus tooltip state (`hoveredId`) is declared and used entirely inside
 *   FunnelCard.tsx — never lifted here, never read by EventFeed or BlockersCard. It is genuinely
 *   ephemeral: it changes what FunnelCard's own tooltip paragraph says and nothing else.
 * - BlockersCard's sort toggle (`sortMode`, count vs. trend) is also local to BlockersCard — it
 *   only reorders that card's own list and is not read anywhere else.
 *
 * Net effect: three selections (`period`, `activeType`, `pinnedBlockerId`) are all capable of
 * touching the feed, but each does something different to it (filter / filter / highlight-only),
 * while FunnelCard is reachable by none of them — only by its own local hover/focus state.
 */

import { useEffect, useRef, useState } from "react";
import { ListChecks, X } from "lucide-react";
import { Sidebar, MobileDrawer } from "./Sidebar";
import { Topbar } from "./Topbar";
import { FeedToolbar } from "./FeedToolbar";
import { EventFeed, typeCounts } from "./EventFeed";
import { FunnelCard } from "./FunnelCard";
import { BlockersCard } from "./BlockersCard";
import { CommandPalette, type Command } from "./CommandPalette";
import { BLOCKERS, FEED_EVENTS, WORKSPACES, blockerById, type BlockerId, type EventType, type Period } from "../lib/data";
import { FOCUS_RING } from "../lib/theme";

export function DashboardClient() {
  const [period, setPeriod] = useState<Period>("week");
  const [activeType, setActiveType] = useState<EventType | null>(null);
  const [pinnedBlockerId, setPinnedBlockerId] = useState<BlockerId | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [workspaceIdx, setWorkspaceIdx] = useState(0);
  const [draftPlaybook, setDraftPlaybook] = useState(false);
  const blockersRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKey(ev: KeyboardEvent) {
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "k") {
        ev.preventDefault();
        setPaletteOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const counts = typeCounts();
  const todayCount = FEED_EVENTS.filter((e) => e.recency === "today").length;

  const commands: Command[] = [
    { id: "clear", label: "Clear all feed filters", run: () => { setActiveType(null); setPinnedBlockerId(null); setPeriod("week"); } },
    { id: "today", label: "View: Today", run: () => setPeriod("today") },
    { id: "week", label: "View: This week", run: () => setPeriod("week") },
    { id: "month", label: "View: This month", run: () => setPeriod("month") },
    { id: "filter-quiet", label: "Filter feed: Went quiet", run: () => setActiveType("quiet") },
    { id: "filter-signup", label: "Filter feed: New signup", run: () => setActiveType("signup") },
    {
      id: "jump-blockers",
      label: "Jump to top blockers",
      run: () => blockersRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    },
    ...BLOCKERS.map((b) => ({
      id: `pin-${b.id}`,
      label: `Highlight blocker: ${b.label}`,
      run: () => setPinnedBlockerId(b.id),
    })),
  ];

  const workspace = WORKSPACES[workspaceIdx];
  function cycleWorkspace() {
    setWorkspaceIdx((i) => (i + 1) % WORKSPACES.length);
  }

  // The draft-playbook banner targets whichever blocker is pinned, or the single biggest blocker
  // by count when nothing is pinned — a real (if small) consequence of both the topbar button and
  // the blocker pin, not a decorative toggle.
  const topBlocker = [...BLOCKERS].sort((a, b) => b.count - a.count)[0];
  const draftTarget = pinnedBlockerId ? blockerById(pinnedBlockerId) : topBlocker;

  return (
    <div className="flex min-h-screen bg-zinc-50 text-zinc-900">
      <Sidebar workspace={workspace} onCycleWorkspace={cycleWorkspace} />
      <MobileDrawer open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} workspace={workspace} onCycleWorkspace={cycleWorkspace} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenPalette={() => setPaletteOpen(true)}
          onCycleWorkspace={cycleWorkspace}
          draftPlaybook={draftPlaybook}
          onToggleDraftPlaybook={() => setDraftPlaybook((v) => !v)}
        />

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10">
          <h1 className="font-[family-name:var(--font-display-wide)] text-2xl font-semibold tracking-[-0.01em] text-zinc-900 sm:text-3xl">
            Activation feed
          </h1>
          <p className="mt-1 text-sm font-normal text-zinc-600">
            <span className="font-medium tabular-nums text-zinc-900">{todayCount}</span> events today ·{" "}
            <span className="font-medium tabular-nums text-zinc-900">{FEED_EVENTS.length}</span> logged this month across 15 accounts.
          </p>

          {draftPlaybook && (
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
              <ListChecks className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-blue-900">Draft playbook — not yet sent</p>
                <p className="mt-0.5 text-xs font-normal text-blue-800">
                  Target: accounts blocked on “{draftTarget.label}” ({draftTarget.count} companies). Pin a different blocker to retarget.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDraftPlaybook(false)}
                aria-label="Discard draft playbook"
                className={`shrink-0 rounded-md p-1 text-blue-700 hover:bg-blue-100 ${FOCUS_RING}`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="min-w-0 lg:col-span-8">
              <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5">
                <FeedToolbar
                  period={period}
                  onPeriodChange={setPeriod}
                  activeType={activeType}
                  onTypeChange={setActiveType}
                  typeCounts={counts}
                />
                <div className="mt-4">
                  <EventFeed period={period} activeType={activeType} pinnedBlockerId={pinnedBlockerId} />
                </div>
              </div>
            </section>

            <aside className="flex min-w-0 flex-col gap-6 lg:col-span-4">
              <FunnelCard />
              <div ref={blockersRef}>
                <BlockersCard pinnedBlockerId={pinnedBlockerId} onPin={setPinnedBlockerId} />
              </div>
            </aside>
          </div>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} commands={commands} />
    </div>
  );
}

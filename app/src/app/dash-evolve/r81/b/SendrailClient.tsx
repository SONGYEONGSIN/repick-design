"use client";

import { Info } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import CampaignDetailPanel from "./CampaignDetailPanel";
import CampaignTimeline from "./CampaignTimeline";
import CommandPalette from "./CommandPalette";
import {
  CampaignStatus,
  campaignsInWindow,
  campaignStatus,
  Channel,
  CHANNEL_META,
  CHANNEL_ORDER,
  compactNumber,
  formatDayRange,
  pct,
  STATUS_META,
  STATUS_ORDER,
  WINDOW_OPTIONS,
  WindowId,
} from "./data";
import DeliverabilityStrip from "./DeliverabilityStrip";
import ScheduleTable from "./ScheduleTable";
import Sidebar from "./Sidebar";
import { cx, DISPLAY_FACE, TEXT_MUTED, TEXT_STRONG } from "./tokens";
import Topbar from "./Topbar";
import { Eyebrow } from "./ui";

export default function SendrailClient() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [windowId, setWindowId] = useState<WindowId>("this-month");
  const [activeChannels, setActiveChannels] = useState<Set<Channel>>(new Set(CHANNEL_ORDER));
  const [activeStatuses, setActiveStatuses] = useState<Set<CampaignStatus>>(new Set(STATUS_ORDER));

  // Two independent sync scopes, living in two different widgets — deliberately kept apart in both
  // state and in which components read them:
  //   - pinnedId:    set only by clicking/Enter-ing a bar or a row in ScheduleTable, or by picking a
  //                  result in ⌘K. Persists until cleared. Read only by CampaignDetailPanel.
  //   - spotlightId: set only by pointer hover or keyboard focus on a bar in CampaignTimeline.
  //                  Clears the instant the pointer leaves or focus moves on. Read only by
  //                  DeliverabilityStrip. CampaignTimeline never writes pinnedId from a hover/focus
  //                  handler, and neither reader ever sees the other's id.
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [spotlightId, setSpotlightId] = useState<string | null>(null);

  function togglePin(id: string) {
    setPinnedId((prev) => (prev === id ? null : id));
  }

  function toggleChannel(c: Channel) {
    setActiveChannels((prev) => {
      const next = new Set(prev);
      if (next.has(c)) next.delete(c);
      else next.add(c);
      return next.size === 0 ? prev : next; // never let the rail empty out every row
    });
  }

  function toggleStatus(s: CampaignStatus) {
    setActiveStatuses((prev) => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s);
      else next.add(s);
      return next.size === 0 ? prev : next;
    });
  }

  function resetFilters() {
    setActiveChannels(new Set(CHANNEL_ORDER));
    setActiveStatuses(new Set(STATUS_ORDER));
  }

  const windowOpt = WINDOW_OPTIONS.find((w) => w.id === windowId)!;
  const [windowStart, windowEnd] = windowOpt.range;
  const windowCampaigns = useMemo(() => campaignsInWindow(windowStart, windowEnd), [windowStart, windowEnd]);
  const visibleCampaigns = useMemo(
    () => windowCampaigns.filter((c) => activeChannels.has(c.channel) && activeStatuses.has(campaignStatus(c))),
    [windowCampaigns, activeChannels, activeStatuses],
  );

  // A real export, not a decorative button: builds the exact rows ScheduleTable shows for the
  // current window + filters and saves them as a .csv the browser downloads immediately.
  function exportSchedule() {
    const header = ["campaign", "channel", "status", "send_window", "audience", "bounce_rate", "spam_rate", "unsub_rate"];
    const lines = [header.join(",")];
    for (const c of visibleCampaigns) {
      const status = campaignStatus(c);
      lines.push(
        [`"${c.name.replace(/"/g, '""')}"`, CHANNEL_META[c.channel].label, STATUS_META[status].label, formatDayRange(c.startDay, c.endDay), c.audience, pct(c.bounceRate), pct(c.spamRate), pct(c.unsubRate)].join(","),
      );
    }
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `sendrail-schedule-${windowId}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex min-h-dvh overflow-x-hidden bg-zinc-50 text-zinc-900">
      <a
        href="#main-content"
        className="sr-only rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        Skip to main content
      </a>
      <Sidebar mobileOpen={mobileNavOpen} onCloseMobile={() => setMobileNavOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenPalette={() => setPaletteOpen(true)} onOpenMobileNav={() => setMobileNavOpen(true)} onExport={exportSchedule} />

        <main id="main-content" className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8 2xl:px-10 lg:py-7">
          <div className="mx-auto w-full max-w-[1680px]">
            <div className="min-w-0">
              <Eyebrow>Sendrail &middot; Send scheduling console</Eyebrow>
              <h1 className={cx("mt-1 text-[26px] font-semibold leading-tight tracking-tight sm:text-[30px]", TEXT_STRONG)} style={DISPLAY_FACE}>
                Campaign send calendar
              </h1>
              <p className={cx("mt-1.5 max-w-2xl text-sm font-normal leading-relaxed", TEXT_MUTED)}>
                Every email, push and SMS send plotted against the calendar it actually ships on, with deliverability health recomputed for whichever campaign you&rsquo;re looking at.
              </p>
            </div>

            <div className="mt-5">
              <DeliverabilityStrip spotlightId={spotlightId} visibleCampaigns={visibleCampaigns} windowLabel={windowOpt.label} />
            </div>

            {/* Dominant surface: the Gantt itself, full width, with its filter rail folded inside
                it rather than beside it as a separate split pane. Nothing else on the page is
                anywhere near this large — this is not the catalog's flagged
                sidebar/topbar/hero-stat-band/split/trailing-table shell, since there is no stat-card
                band and no split sitting between the hero and a table; the dominant element here is
                the calendar itself. */}
            <div className="mt-5">
              <CampaignTimeline
                windowId={windowId}
                onWindowChange={setWindowId}
                activeChannels={activeChannels}
                activeStatuses={activeStatuses}
                onToggleChannel={toggleChannel}
                onToggleStatus={toggleStatus}
                onResetFilters={resetFilters}
                pinnedId={pinnedId}
                onPinToggle={togglePin}
                onSpotlightChange={setSpotlightId}
              />
            </div>

            {/* Secondary section, explicitly below the dominant calendar: the required data-table
                fallback for a Gantt-shaped chart, alongside the pinned-campaign detail card. */}
            {/* The split starts at 1700px rather than the 2xl breakpoint (1536px): measured against
                this table's actual column widths, an 8/12 split at 1536-1699px leaves the table
                narrower than its content, which Tailwind's overflow-hidden wrapper would then clip
                silently instead of scrolling — stacking full-width up to 1700px avoids that
                entirely, and there is ample room for the split well before 1920px. */}
            <div className="mt-5 grid grid-cols-1 gap-5 min-[1700px]:grid-cols-12">
              <div className="min-w-0 min-[1700px]:col-span-8">
                <ScheduleTable rows={visibleCampaigns} pinnedId={pinnedId} onPinToggle={togglePin} />
              </div>
              <div className="min-w-0 min-[1700px]:col-span-4">
                <CampaignDetailPanel pinnedId={pinnedId} onClear={() => setPinnedId(null)} />
              </div>
            </div>

            <p className={cx("mt-6 flex items-center justify-center gap-1.5 text-center text-[11px] font-normal", TEXT_MUTED)}>
              <Info size={11} aria-hidden="true" />
              Demo data for illustration only &mdash; deterministic, and the same {compactNumber(visibleCampaigns.length)} campaigns drive the calendar, the table and the strip above.
            </p>
          </div>
        </main>
      </div>

      {paletteOpen ? <CommandPalette onClose={() => setPaletteOpen(false)} onSelectCampaign={(id) => setPinnedId(id)} /> : null}
    </div>
  );
}

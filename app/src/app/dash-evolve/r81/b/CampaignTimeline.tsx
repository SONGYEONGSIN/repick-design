"use client";

import { CalendarRange } from "lucide-react";
import { Fragment, useEffect, useMemo, useState } from "react";
import {
  campaignsInWindow,
  campaignStatus,
  CampaignStatus,
  Channel,
  CHANNEL_META,
  compactNumber,
  formatDayRange,
  STATUS_META,
  TODAY_OFFSET,
  weeksInRange,
  WINDOW_OPTIONS,
  WindowId,
} from "./data";
import { ACCENT_HEX, cx, TEXT_MUTED, TEXT_STRONG } from "./tokens";
import { Card, CardHead, CHANNEL_ICONS, Segmented, STATUS_ICONS } from "./ui";
import FilterRail from "./FilterRail";

const round2 = (n: number) => Math.round(n * 100) / 100;

// Status -> bar styling. Two tones only (the emerald accent for the one status that matters most
// right now — actively sending — everything else neutral zinc), and every tone is paired with an
// icon inside the bar plus a text badge in the always-visible row label, so status is never carried
// by color alone. "Paused" additionally gets a hatch fill, since it is a state a human chose rather
// than one the calendar derived from today's date.
const BAR_STYLE: Record<CampaignStatus, { fill: string; border: string; iconColor: string }> = {
  scheduled: { fill: "#fafafa", border: "#d4d4d8", iconColor: "#71717a" },
  sending: { fill: "#ecfdf5", border: "#047857", iconColor: "#047857" },
  sent: { fill: "#f4f4f5", border: "#d4d4d8", iconColor: "#71717a" },
  paused: { fill: "#f4f4f5", border: "#a1a1aa", iconColor: "#52525b" },
};

const LABEL_COL = "minmax(6.5rem, 10rem)";

export default function CampaignTimeline({
  windowId,
  onWindowChange,
  activeChannels,
  activeStatuses,
  onToggleChannel,
  onToggleStatus,
  onResetFilters,
  pinnedId,
  onPinToggle,
  onSpotlightChange,
}: {
  windowId: WindowId;
  onWindowChange: (id: WindowId) => void;
  activeChannels: Set<Channel>;
  activeStatuses: Set<CampaignStatus>;
  onToggleChannel: (c: Channel) => void;
  onToggleStatus: (s: CampaignStatus) => void;
  onResetFilters: () => void;
  pinnedId: string | null;
  onPinToggle: (id: string) => void;
  onSpotlightChange: (id: string | null) => void;
}) {
  const windowOpt = WINDOW_OPTIONS.find((w) => w.id === windowId)!;
  const [windowStart, windowEnd] = windowOpt.range;
  const totalDays = windowEnd - windowStart + 1;

  const windowCampaigns = useMemo(() => campaignsInWindow(windowStart, windowEnd), [windowStart, windowEnd]);
  const rows = useMemo(
    () => windowCampaigns.filter((c) => activeChannels.has(c.channel) && activeStatuses.has(campaignStatus(c))).sort((a, b) => a.startDay - b.startDay),
    [windowCampaigns, activeChannels, activeStatuses],
  );

  const weeks = useMemo(() => weeksInRange(windowStart, windowEnd), [windowStart, windowEnd]);

  // Two independently-tracked pointers (hover vs keyboard focus) so the focus outline below only
  // ever lights up for a *real* keyboard focus, never for a passing mouseover.
  const [hoverWeek, setHoverWeek] = useState<number | null>(null);
  const [hoveredBarId, setHoveredBarId] = useState<string | null>(null);
  const [focusedBarId, setFocusedBarId] = useState<string | null>(null);
  const spotlightId = focusedBarId ?? hoveredBarId;

  // This is the one place that writes the ephemeral spotlight scope DeliverabilityStrip reads.
  // CampaignDetailPanel never sees this value — it only reads the separate pinnedId prop, set
  // exclusively by onPinToggle below (a click or ⌘K selection), never by hover/focus.
  useEffect(() => {
    onSpotlightChange(spotlightId);
  }, [spotlightId, onSpotlightChange]);

  const todayVisible = TODAY_OFFSET >= windowStart && TODAY_OFFSET <= windowEnd;
  const todayPct = todayVisible ? round2(((TODAY_OFFSET - windowStart) / totalDays) * 100) : null;
  const rowSpanEnd = rows.length + 2; // line after the last data row (header is row 1)

  const activeWeek = hoverWeek != null ? weeks.find((w) => w.weekIndex === hoverWeek) : undefined;
  const weekStats = useMemo(() => {
    if (!activeWeek) return null;
    const inWeek = rows.filter((c) => c.endDay >= activeWeek.firstDay && c.startDay <= activeWeek.lastDay);
    return { count: inWeek.length, audience: inWeek.reduce((s, c) => s + c.audience, 0) };
  }, [activeWeek, rows]);

  return (
    <Card className="p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4 sm:p-5" style={{ borderColor: "#f4f4f5" }}>
        <CardHead
          title="Send calendar"
          Icon={CalendarRange}
          hint={`${rows.length} of ${windowCampaigns.length} campaigns in the ${windowOpt.label.toLowerCase()} window.`}
        />
        <Segmented ariaLabel="Calendar window" value={windowId} onChange={onWindowChange} options={WINDOW_OPTIONS.map((w) => ({ id: w.id, label: w.label }))} />
      </div>

      <div className="flex flex-col lg:flex-row">
        <FilterRail
          windowCampaigns={windowCampaigns}
          activeChannels={activeChannels}
          activeStatuses={activeStatuses}
          onToggleChannel={onToggleChannel}
          onToggleStatus={onToggleStatus}
          onReset={onResetFilters}
        />

        <div className="min-w-0 flex-1 p-4 sm:p-5">
          {rows.length === 0 ? (
            <p className={cx("py-10 text-center text-sm font-normal", TEXT_MUTED)}>No campaigns match the current filters in this window.</p>
          ) : (
            <div className="grid" style={{ gridTemplateColumns: `${LABEL_COL} 1fr`, rowGap: "2px" }}>
              {/* Header row: label spacer + week columns, each a focusable crosshair target. */}
              <div style={{ gridColumn: 1, gridRow: 1 }} className="flex items-end pb-2 pr-3">
                <span className={cx("text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_MUTED)}>Campaign</span>
              </div>
              <div style={{ gridColumn: 2, gridRow: 1 }} className="relative flex items-end pb-2">
                {weeks.map((w) => {
                  const widthPct = round2(((w.lastDay - w.firstDay + 1) / totalDays) * 100);
                  return (
                    <button
                      key={w.weekIndex}
                      type="button"
                      style={{ width: `${widthPct}%`, outline: hoverWeek === w.weekIndex ? `2px solid ${ACCENT_HEX}` : "none", outlineOffset: -1 }}
                      onMouseEnter={() => setHoverWeek(w.weekIndex)}
                      onMouseLeave={() => setHoverWeek((v) => (v === w.weekIndex ? null : v))}
                      onFocus={() => setHoverWeek(w.weekIndex)}
                      onBlur={() => setHoverWeek((v) => (v === w.weekIndex ? null : v))}
                      className="min-w-0 shrink-0 truncate border-l border-zinc-100 px-1.5 py-2 text-left text-[11px] font-medium text-zinc-500 first:border-l-0 hover:bg-zinc-50"
                    >
                      {formatDayRange(w.firstDay, w.lastDay)}
                    </button>
                  );
                })}
                {activeWeek && weekStats ? (
                  <div
                    role="status"
                    style={{ left: `${round2(((activeWeek.firstDay - windowStart) / totalDays) * 100)}%` }}
                    className="pointer-events-none absolute top-full z-10 mt-1.5 w-48 max-w-[70vw] -translate-x-1/2 rounded-lg border border-zinc-200 bg-white p-2.5 text-left shadow-lg shadow-zinc-900/10"
                  >
                    <p className={cx("text-[11px] font-medium", TEXT_STRONG)}>Week of {formatDayRange(activeWeek.firstDay, activeWeek.lastDay)}</p>
                    <p className={cx("mt-0.5 text-[11px] font-normal tabular-nums", TEXT_MUTED)}>
                      {weekStats.count} campaign{weekStats.count === 1 ? "" : "s"} &middot; {compactNumber(weekStats.audience)} audience
                    </p>
                  </div>
                ) : null}
              </div>

              {/* Today marker + crosshair band, spanning every data row but not the header. The
                  marker's position is always rendered with its own visible "Today" label — never
                  hover-only information. */}
              <div style={{ gridColumn: 2, gridRow: `2 / ${rowSpanEnd}` }} aria-hidden="true" className="pointer-events-none relative">
                {todayPct != null ? (
                  <div style={{ left: `${todayPct}%`, backgroundColor: ACCENT_HEX }} className="absolute inset-y-0 w-px">
                    <span style={{ backgroundColor: ACCENT_HEX }} className="absolute -top-0.5 left-0 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-medium text-white">
                      Today
                    </span>
                  </div>
                ) : null}
                {activeWeek ? (
                  <div
                    style={{
                      left: `${round2(((activeWeek.firstDay - windowStart) / totalDays) * 100)}%`,
                      width: `${round2(((activeWeek.lastDay - activeWeek.firstDay + 1) / totalDays) * 100)}%`,
                      backgroundColor: "rgba(4,120,87,0.05)",
                    }}
                    className="absolute inset-y-0"
                  />
                ) : null}
              </div>

              {rows.map((c, i) => {
                const rowIndex = i + 2;
                const status = campaignStatus(c);
                const barStyle = BAR_STYLE[status];
                const clampedStart = Math.max(c.startDay, windowStart);
                const clampedEnd = Math.min(c.endDay, windowEnd);
                const leftPct = round2(((clampedStart - windowStart) / totalDays) * 100);
                const widthPct = round2(((clampedEnd - clampedStart + 1) / totalDays) * 100);
                const ChannelIcon = CHANNEL_ICONS[CHANNEL_META[c.channel].iconKey];
                const StatusIcon = STATUS_ICONS[STATUS_META[status].iconKey];
                const isPinned = pinnedId === c.id;
                const isFocused = focusedBarId === c.id;
                const srLabel = `${c.name}, ${CHANNEL_META[c.channel].label}, ${STATUS_META[status].label}, ${formatDayRange(c.startDay, c.endDay)}, ${compactNumber(c.audience)} audience. Press Enter to pin details.`;

                return (
                  <Fragment key={c.id}>
                    <div style={{ gridColumn: 1, gridRow: rowIndex }} className="min-w-0 border-t border-zinc-100 py-2 pr-3">
                      <div className="flex items-center gap-1.5">
                        <ChannelIcon size={12} aria-hidden="true" className="shrink-0 text-zinc-400" />
                        <p className={cx("min-w-0 flex-1 truncate text-[12.5px] font-medium", TEXT_STRONG)}>{c.name}</p>
                        {isPinned ? <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" /> : null}
                      </div>
                      {/* Status and date range, as plain text, visible with no interaction at all —
                          the two values the brief singles out as never allowed to be hover-only. */}
                      <p
                        className={cx("mt-0.5 flex items-center gap-1 truncate text-[11px] font-normal tabular-nums", TEXT_MUTED)}
                        title={`${STATUS_META[status].label} \u00b7 ${formatDayRange(c.startDay, c.endDay)} \u00b7 ${compactNumber(c.audience)} audience`}
                      >
                        <StatusIcon size={10} aria-hidden="true" className="shrink-0" style={{ color: barStyle.iconColor }} />
                        <span className="truncate">
                          {STATUS_META[status].label} &middot; {formatDayRange(c.startDay, c.endDay)}
                        </span>
                      </p>
                    </div>
                    <div style={{ gridColumn: 2, gridRow: rowIndex }} className="relative border-t border-zinc-100 py-2">
                      <button
                        type="button"
                        aria-label={srLabel}
                        aria-pressed={isPinned}
                        title={srLabel}
                        onClick={(e) => {
                          onPinToggle(c.id);
                          // A mouse click also fires a native focus event on the button, which
                          // would otherwise leave focusedBarId pointing at whatever was just
                          // pinned — silently coupling the pin scope back into the spotlight scope
                          // the moment a mouse user clicks, even though they never tabbed here.
                          // event.detail is 0 for a keyboard-triggered click (Enter/Space on a
                          // focused button) and >=1 for a real pointer click, so this only blurs
                          // the mouse case — a keyboard user who presses Enter keeps their focus
                          // (and therefore keeps driving the spotlight) exactly as Tab would.
                          if (e.detail !== 0) e.currentTarget.blur();
                        }}
                        onMouseEnter={() => setHoveredBarId(c.id)}
                        onMouseLeave={() => setHoveredBarId((v) => (v === c.id ? null : v))}
                        onFocus={() => setFocusedBarId(c.id)}
                        onBlur={() => setFocusedBarId((v) => (v === c.id ? null : v))}
                        style={{
                          left: `${leftPct}%`,
                          width: `${widthPct}%`,
                          minWidth: "26px",
                          top: 1,
                          bottom: 1,
                          backgroundColor: barStyle.fill,
                          borderColor: isPinned ? ACCENT_HEX : barStyle.border,
                          borderWidth: isPinned ? 2 : 1,
                          backgroundImage:
                            status === "paused"
                              ? "repeating-linear-gradient(135deg, rgba(113,113,122,0.14) 0px, rgba(113,113,122,0.14) 3px, transparent 3px, transparent 7px)"
                              : undefined,
                          outline: isFocused ? `2px solid ${ACCENT_HEX}` : "none",
                          outlineOffset: 2,
                        }}
                        className="absolute grid place-items-center rounded-md border transition-[filter] duration-150 hover:brightness-95 motion-reduce:transition-none"
                      >
                        <StatusIcon size={11} aria-hidden="true" style={{ color: barStyle.iconColor }} />
                      </button>
                    </div>
                  </Fragment>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

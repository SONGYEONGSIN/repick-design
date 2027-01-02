"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Pin, PinOff } from "lucide-react";
import {
  CHANNELS,
  MONTHS,
  TODAY_WEEK,
  WEEKS,
  monthOfWeek,
  type ChannelDef,
  type Flight,
  type Granularity,
} from "../lib/data";
import { formatCurrency } from "../lib/format";
import { PacingBadge } from "./Badge";

const ACCENT = "#F97316";
const ROW_HEIGHT_PX = 80;

function GranularityToggle({ value, onChange }: { value: Granularity; onChange: (g: Granularity) => void }) {
  const options: { key: Granularity; label: string }[] = [
    { key: "week", label: "Week" },
    { key: "month", label: "Month" },
  ];
  return (
    <div role="group" aria-labelledby="schedule-heading" className="flex items-center gap-1 rounded-full border border-white/10 bg-zinc-900 p-1">
      {options.map((o) => {
        const active = value === o.key;
        return (
          <button
            key={o.key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.key)}
            className="rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2"
            style={
              active
                ? { backgroundColor: ACCENT, color: "#1c0a00", outlineColor: ACCENT }
                : { color: "#d4d4d8", outlineColor: ACCENT }
            }
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function flightInspectorText(flight: Flight | undefined): string {
  if (!flight) return "Hover or focus a flight bar to see its full detail here.";
  const channel = CHANNELS.find((c) => c.id === flight.channel)?.label ?? flight.channel;
  const range = `${WEEKS[flight.weekStart - 1]?.label} to ${WEEKS[flight.weekEnd - 1]?.label}`;
  return `${flight.name}, ${channel}, weeks ${range}. ${formatCurrency(flight.spent)} spent of ${formatCurrency(
    flight.budget
  )} budgeted, ${flight.pacing}% paced, ${flight.status}. Owner ${flight.owner}.`;
}

export function Timeline({
  flights,
  granularity,
  onGranularityChange,
  pinnedId,
  onTogglePin,
  hoverId,
  onHoverChange,
}: {
  flights: Flight[];
  granularity: Granularity;
  onGranularityChange: (g: Granularity) => void;
  pinnedId: string | null;
  onTogglePin: (id: string) => void;
  hoverId: string | null;
  onHoverChange: (id: string | null) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const rowChannels: ChannelDef[] = CHANNELS.filter((c) => flights.some((f) => f.channel === c.id));
  const cols = granularity === "week" ? 12 : 3;
  const columnLabels = granularity === "week" ? WEEKS.map((w) => w.label) : MONTHS.map((m) => m.label);

  function colRange(flight: Flight): { start: number; end: number } {
    if (granularity === "week") return { start: flight.weekStart, end: flight.weekEnd };
    return { start: monthOfWeek(flight.weekStart), end: monthOfWeek(flight.weekEnd) };
  }

  const markerLeftPct = Math.round(((TODAY_WEEK - 1) / 12) * 10000) / 100;

  function updateFade() {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollRight(el.scrollWidth - el.clientWidth - el.scrollLeft > 4);
  }

  useLayoutEffect(() => {
    updateFade();
  }, [granularity, flights.length]);

  useEffect(() => {
    function onResize() {
      updateFade();
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const hoveredFlight = flights.find((f) => f.id === hoverId);

  return (
    <section aria-labelledby="schedule-heading" className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="schedule-heading" className="text-sm font-medium text-zinc-50">
          Flight schedule
        </h2>
        <GranularityToggle value={granularity} onChange={onGranularityChange} />
      </div>

      {/* The only overflow-x-auto container this page ever renders at once:
          the table below swaps to a non-scrolling card list under `sm`, so
          at any viewport width at most one horizontal scroller is live. */}
      <div className="relative mt-4">
        <div ref={scrollRef} onScroll={updateFade} className="overflow-x-auto">
          <div className="min-w-[640px] lg:min-w-0">
            {/* Header labels row — permanent text, not hover-gated. */}
            <div className="flex">
              {/* Solid (not translucent) background: this cell stays
                  pinned via `sticky` while the track scrolls underneath on
                  narrow viewports, so it needs full opacity to actually
                  occlude the bars passing behind it. */}
              <div className="sticky left-0 z-10 w-28 shrink-0 bg-zinc-900 px-2 py-1.5 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                Channel
              </div>
              <div
                className="flex-1 grid border-b border-white/10 pb-1.5"
                style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}
              >
                {columnLabels.map((label, i) => (
                  <div key={i} className="truncate px-1 text-center text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                    {label}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex">
              <div className="sticky left-0 z-10 flex w-28 shrink-0 flex-col bg-zinc-900">
                {rowChannels.map((channel) => (
                  <div
                    key={channel.id}
                    className="flex items-center border-b border-white/5 px-2 last:border-0"
                    style={{ height: `${ROW_HEIGHT_PX}px` }}
                  >
                    <span className="block w-full truncate text-xs font-medium text-zinc-200">{channel.label}</span>
                  </div>
                ))}
              </div>

              <div className="relative flex-1">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 z-10"
                  style={{ left: `${markerLeftPct}%` }}
                >
                  <div className="h-full w-px" style={{ backgroundColor: `${ACCENT}B3` }} />
                  <span
                    className="absolute -top-0.5 left-1 whitespace-nowrap text-[10px] font-medium"
                    style={{ color: "#FDBA74" }}
                  >
                    Today
                  </span>
                </div>

                {rowChannels.map((channel) => {
                  const rowFlights = flights.filter((f) => f.channel === channel.id);
                  return (
                    <div
                      key={channel.id}
                      className="grid border-b border-white/5 last:border-0"
                      style={{ height: `${ROW_HEIGHT_PX}px`, gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}
                    >
                      {rowFlights.map((flight) => {
                        const { start, end } = colRange(flight);
                        const isPinned = pinnedId === flight.id;
                        const toneStyle =
                          flight.status === "ended"
                            ? { borderColor: "rgba(255,255,255,0.15)", backgroundColor: "rgba(39,39,42,0.9)" }
                            : flight.pacing > 100
                              ? { borderColor: `${ACCENT}66`, backgroundColor: `${ACCENT}1F` }
                              : { borderColor: "rgba(255,255,255,0.12)", backgroundColor: "rgba(39,39,42,0.95)" };
                        return (
                          <button
                            key={flight.id}
                            type="button"
                            style={{ gridColumn: `${start} / ${end + 1}`, outlineColor: ACCENT, ...toneStyle }}
                            aria-pressed={isPinned}
                            onClick={() => onTogglePin(flight.id)}
                            onMouseEnter={() => onHoverChange(flight.id)}
                            onMouseLeave={() => onHoverChange(null)}
                            onFocus={() => onHoverChange(flight.id)}
                            onBlur={() => onHoverChange(null)}
                            className={`group m-2 flex min-w-0 flex-col justify-center gap-1 rounded-lg border px-2.5 py-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 ${
                              flight.status === "ended" ? "border-dashed" : ""
                            }`}
                          >
                            {/* The accessible name comes entirely from this
                                button's own content (no aria-label), so it
                                can never drift out of sync with what's
                                rendered — this sr-only span just adds the
                                pin/unpin verb and status ahead of the
                                visible flight name + pacing badge. */}
                            <span className="sr-only">
                              {isPinned ? "Unpin" : "Pin"} this flight. Status: {flight.status}.{" "}
                            </span>
                            <span className="flex min-w-0 items-center gap-1.5">
                              {isPinned ? (
                                <Pin className="h-3 w-3 shrink-0" style={{ color: "#FDBA74" }} aria-hidden="true" />
                              ) : (
                                <PinOff
                                  className="h-3 w-3 shrink-0 text-zinc-400 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                                  aria-hidden="true"
                                />
                              )}
                              <span className="block min-w-0 truncate text-xs font-medium text-zinc-50">{flight.name}</span>
                            </span>
                            <span className="min-w-0">
                              <PacingBadge pacing={flight.pacing} compact />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
                {rowChannels.length === 0 && (
                  <div className="flex items-center justify-center py-10 text-sm font-normal text-zinc-400">
                    No flights match this filter.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Scroll-position-aware fade hint — a sibling of the scroller, not
            a descendant, so it never contributes to its scrollWidth, and it
            only shows while there is actually more to scroll to. */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-zinc-900 to-transparent transition-opacity duration-150 motion-reduce:transition-none ${
            canScrollRight ? "opacity-100" : "opacity-0"
          }`}
        />
      </div>

      <p id="flight-inspector-status" aria-live="polite" className="mt-4 min-h-[2.5rem] text-xs font-normal text-zinc-400">
        {flightInspectorText(hoveredFlight)}
      </p>
    </section>
  );
}

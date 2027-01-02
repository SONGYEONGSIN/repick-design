"use client";

import { useCallback, useRef, useState } from "react";
import { Gauge, Scale, Zap } from "lucide-react";
import {
  SNAP_ZONES,
  discountLabel,
  speedLabel,
  snapIfNear,
  type ZoneId,
} from "./data";

const ZONE_ICON: Record<ZoneId, typeof Gauge> = {
  maxValue: Gauge,
  balanced: Scale,
  quickFlip: Zap,
};

const STEP = 0.05;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function DragPad({
  x,
  y,
  activeZone,
  onMove,
  onSettle,
}: {
  x: number;
  y: number;
  activeZone: ZoneId | null;
  onMove: (x: number, y: number) => void;
  onSettle: (x: number, y: number) => void;
}) {
  const padRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const positionFromPointer = useCallback((clientX: number, clientY: number) => {
    const rect = padRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    return {
      x: clamp01((clientX - rect.left) / rect.width),
      y: clamp01((clientY - rect.top) / rect.height),
    };
  }, []);

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
      const next = positionFromPointer(event.clientX, event.clientY);
      if (next) onMove(next.x, next.y);
    },
    [onMove, positionFromPointer]
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!dragging) return;
      const next = positionFromPointer(event.clientX, event.clientY);
      if (next) onMove(next.x, next.y);
    },
    [dragging, onMove, positionFromPointer]
  );

  const endDrag = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!dragging) return;
      setDragging(false);
      const next = positionFromPointer(event.clientX, event.clientY) ?? { x, y };
      const settled = snapIfNear(next.x, next.y);
      onSettle(settled.x, settled.y);
    },
    [dragging, onSettle, positionFromPointer, x, y]
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      const big = event.shiftKey ? 2 : 1;
      let nx = x;
      let ny = y;
      switch (event.key) {
        case "ArrowLeft":
          nx = clamp01(x - STEP * big);
          break;
        case "ArrowRight":
          nx = clamp01(x + STEP * big);
          break;
        case "ArrowUp":
          ny = clamp01(y - STEP * big);
          break;
        case "ArrowDown":
          ny = clamp01(y + STEP * big);
          break;
        case "Enter":
        case " ": {
          event.preventDefault();
          const settled = snapIfNear(x, y);
          onSettle(settled.x, settled.y);
          return;
        }
        default:
          return;
      }
      event.preventDefault();
      onSettle(nx, ny);
    },
    [onSettle, x, y]
  );

  const speed = speedLabel(x);
  const discount = discountLabel(y);
  const activeZoneLabel = SNAP_ZONES.find((zone) => zone.id === activeZone)?.label ?? null;

  return (
    <div className="flex flex-col gap-4">
      <div
        ref={padRef}
        role="group"
        aria-label="Speed versus discount positioning pad"
        aria-describedby="pad-status"
        aria-roledescription="2D positioning pad"
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={handleKeyDown}
        className="relative aspect-square w-full max-w-[340px] touch-none select-none rounded-[28px] border border-white/10 bg-[#17171C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A3E635]"
      >
        {/* faint center crosshair — functional axis reference, not decoration */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-white/[0.06]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-white/[0.06]"
        />

        {/* zone markers */}
        {SNAP_ZONES.map((zone) => {
          const isTopLeft = zone.x < 0.3 && zone.y < 0.3;
          const isBottomRight = zone.x > 0.7 && zone.y > 0.7;
          return (
            <span
              key={zone.id}
              aria-hidden="true"
              className="pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
              style={{ left: `${zone.x * 100}%`, top: `${zone.y * 100}%` }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
              <span
                className={`whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.12em] text-white/60 ${
                  isTopLeft ? "translate-y-3" : isBottomRight ? "-translate-y-6" : "translate-y-3"
                }`}
              >
                {zone.label}
              </span>
            </span>
          );
        })}

        {/* the draggable puck itself */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#0B0B0F] bg-[#A3E635] shadow-[0_0_0_4px_rgba(163,230,53,0.18)]"
          style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#0B0B0F]" />
        </div>
      </div>

      <p id="pad-status" aria-live="polite" className="sr-only">
        Position: {speed}, {discount}.
        {activeZoneLabel ? ` Snapped to the ${activeZoneLabel} zone.` : ""}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60">
        <span>No rush</span>
        <span>Sell today →</span>
      </div>
      <div className="-mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60">
        <span>↑ Full price</span>
        <span>Steep discount ↓</span>
      </div>

      <div
        role="group"
        aria-label="Jump to a preset position"
        className="grid grid-cols-1 gap-2 sm:grid-cols-3"
      >
        {SNAP_ZONES.map((zone) => {
          const Icon = ZONE_ICON[zone.id];
          const active = activeZone === zone.id;
          return (
            <button
              key={zone.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSettle(zone.x, zone.y)}
              className={`flex flex-col items-start gap-1 rounded-2xl border px-3 py-2.5 text-left transition-[color,background-color,border-color,transform] duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A3E635] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
                active
                  ? "border-[#A3E635] bg-[#A3E635]/10"
                  : "border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.05]"
              }`}
            >
              <span className="flex items-center gap-1.5 text-[13px] font-semibold text-white">
                <Icon
                  className={`h-3.5 w-3.5 ${active ? "text-[#A3E635]" : "text-white/50"}`}
                  aria-hidden="true"
                />
                {zone.label}
              </span>
              <span className="text-[11px] leading-snug text-white/60">{zone.sub}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

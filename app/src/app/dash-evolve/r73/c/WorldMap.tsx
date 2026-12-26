"use client";

import { Radio } from "lucide-react";
import { REGIONS, STATUS_LABEL, STATUS_STYLE, formatCompact, type Period } from "./data";
import { FOCUS_RING } from "./ui";

// Backbone / core origin the edge PoPs peer back to. A fixed point, not a real place —
// it anchors the connector curves so the map reads as a network topology, not just dots.
const HUB = { x: 300, y: 205 };

const VIEW_W = 760;
const VIEW_H = 420;

// Soft, deliberately abstracted continent silhouettes (not a literal coastline trace) that
// give the node positions a "this is a world map" context. Hand-authored fixed path data —
// no trig, so no coordinate-rounding concern, and identical on every render.
const LANDMASSES = [
  "M90,70 C150,50 212,58 232,108 C248,150 222,192 190,216 C160,236 118,222 98,190 C74,150 70,110 90,70 Z", // North America
  "M210,236 C236,224 256,246 259,282 C263,322 246,366 222,380 C204,388 190,360 192,320 C194,280 192,252 210,236 Z", // South America
  "M340,80 C372,64 402,76 406,106 C409,132 390,152 360,150 C338,148 324,116 340,80 Z", // Europe
  "M360,150 C396,140 422,160 427,212 C432,262 422,322 396,347 C375,362 349,330 344,270 C341,220 345,180 360,150 Z", // Africa
  "M440,90 C482,50 562,44 622,70 C682,96 706,132 700,172 C695,212 650,236 600,241 C550,246 499,226 464,196 C440,170 425,130 440,90 Z", // Asia
  "M645,300 C670,288 702,296 711,316 C717,331 701,349 676,351 C655,353 635,336 640,316 Z", // Australia
];

// Literal graticule positions (equirectangular-style guide lines), not computed.
const MERIDIANS = [130, 260, 390, 520, 650];
const PARALLELS = [105, 210, 315];

function anchorClass(x: number) {
  if (x > VIEW_W * 0.68) return "right-0 translate-x-0";
  if (x < VIEW_W * 0.2) return "left-0 -translate-x-0";
  return "left-1/2 -translate-x-1/2";
}

export default function WorldMap({
  period,
  activeRegionId,
  hoveredRegionId,
  onSelect,
  onHover,
}: {
  period: Period;
  activeRegionId: string | null;
  hoveredRegionId: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  const hovered = REGIONS.find((r) => r.id === hoveredRegionId) ?? null;
  const incidentCount = REGIONS.filter((r) => r.metrics[period].status === "incident").length;

  return (
    <div>
      <div className="flex items-center justify-between gap-3 px-5 pt-5">
        <div>
          <h2 className="text-[15px] font-semibold text-zinc-900">Global edge network</h2>
          <p className="mt-0.5 text-[13px] text-zinc-500">
            10 PoP regions · click a node to filter the ranked list, hover for a quick read
          </p>
        </div>
        <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600 sm:flex">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-lime-500 motion-safe:animate-ping motion-reduce:hidden" aria-hidden="true" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-lime-600" aria-hidden="true" />
          </span>
          Live
        </span>
      </div>

      <div className="relative mt-3 overflow-hidden px-3 pb-3 sm:px-5">
        <div className="relative w-full" style={{ aspectRatio: `${VIEW_W} / ${VIEW_H}` }}>
          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className="absolute inset-0 h-full w-full"
            role="img"
            aria-label="World map showing 10 edge network PoP regions and their connections to the core backbone"
          >
            <rect x={0} y={0} width={VIEW_W} height={VIEW_H} className="fill-zinc-50" />
            {PARALLELS.map((py) => (
              <line key={`p-${py}`} x1={0} y1={py} x2={VIEW_W} y2={py} className="stroke-zinc-200" strokeWidth={1} strokeDasharray="2 6" />
            ))}
            {MERIDIANS.map((mx) => (
              <line key={`m-${mx}`} x1={mx} y1={0} x2={mx} y2={VIEW_H} className="stroke-zinc-200" strokeWidth={1} strokeDasharray="2 6" />
            ))}
            {LANDMASSES.map((d, i) => (
              <path key={i} d={d} className="fill-zinc-200/70" />
            ))}

            {REGIONS.map((r) => {
              const m = r.metrics[period];
              const midX = ((HUB.x + r.x) / 2).toFixed(2);
              const midY = (((HUB.y + r.y) / 2) - 26).toFixed(2);
              const isDim = activeRegionId !== null && activeRegionId !== r.id;
              const strokeColor =
                m.status === "incident" ? "stroke-red-400" : m.status === "degraded" ? "stroke-amber-400" : "stroke-zinc-300";
              return (
                <path
                  key={r.id}
                  d={`M${HUB.x},${HUB.y} Q${midX},${midY} ${r.x},${r.y}`}
                  fill="none"
                  className={`${strokeColor} transition-opacity motion-reduce:transition-none ${isDim ? "opacity-20" : "opacity-70"}`}
                  strokeWidth={m.status === "incident" ? 2 : 1.25}
                  strokeDasharray={m.status === "incident" ? "5 4" : undefined}
                />
              );
            })}

            <circle cx={HUB.x} cy={HUB.y} r={6} className="fill-zinc-900" />
            <circle cx={HUB.x} cy={HUB.y} r={10} className="fill-none stroke-zinc-500" strokeWidth={1} strokeDasharray="2 3" />
          </svg>

          {REGIONS.map((r) => {
            const m = r.metrics[period];
            const isActive = activeRegionId === r.id;
            const isHovered = hoveredRegionId === r.id;
            const style = STATUS_STYLE[m.status];
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => onSelect(r.id)}
                onMouseEnter={() => onHover(r.id)}
                onMouseLeave={() => onHover(null)}
                onFocus={() => onHover(r.id)}
                onBlur={() => onHover(null)}
                aria-pressed={isActive}
                aria-label={`${r.code} · ${m.p95}ms — ${r.name}, ${r.city}, ${STATUS_LABEL[m.status]}, ${formatCompact(m.requests)} requests`}
                className={`group absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${FOCUS_RING}`}
                style={{ left: `${(r.x / VIEW_W) * 100}%`, top: `${(r.y / VIEW_H) * 100}%` }}
              >
                <span className="relative flex items-center justify-center">
                  {m.status !== "healthy" ? (
                    <span
                      className={`absolute inline-flex h-5 w-5 rounded-full ${style.dot} opacity-40 motion-safe:animate-ping motion-reduce:hidden`}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span
                    className={`relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white shadow transition-transform motion-reduce:transition-none ${style.dot} ${
                      isActive ? "scale-[1.6] ring-2 ring-lime-600" : isHovered ? "scale-125" : "group-hover:scale-125"
                    }`}
                  />
                </span>
                <span className="pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded-md bg-white px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-zinc-700 shadow-sm ring-1 ring-zinc-200">
                  {r.code} <span className="text-zinc-500">·</span> {m.p95}ms
                </span>
              </button>
            );
          })}

          {hovered ? (
            <div
              role="status"
              aria-live="polite"
              className={`pointer-events-none absolute z-10 w-48 rounded-lg border border-zinc-200 bg-white p-3 shadow-lg ${anchorClass(hovered.x)}`}
              style={{
                top: `${Math.max((hovered.y / VIEW_H) * 100 - 24, 2)}%`,
                left: anchorClass(hovered.x).includes("left-1/2") ? `${(hovered.x / VIEW_W) * 100}%` : undefined,
              }}
            >
              <p className="text-sm font-semibold text-zinc-900">
                {hovered.name} <span className="font-normal text-zinc-500">· {hovered.code}</span>
              </p>
              <p className="text-xs text-zinc-500">
                {hovered.city}, {hovered.country}
              </p>
              <dl className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-xs">
                <dt className="text-zinc-500">Status</dt>
                <dd className={`text-right font-medium ${STATUS_STYLE[hovered.metrics[period].status].text}`}>
                  {STATUS_LABEL[hovered.metrics[period].status]}
                </dd>
                <dt className="text-zinc-500">Requests</dt>
                <dd className="text-right font-medium tabular-nums text-zinc-900">{formatCompact(hovered.metrics[period].requests)}</dd>
                <dt className="text-zinc-500">p95 latency</dt>
                <dd className="text-right font-medium tabular-nums text-zinc-900">{hovered.metrics[period].p95}ms</dd>
                <dt className="text-zinc-500">Uptime</dt>
                <dd className="text-right font-medium tabular-nums text-zinc-900">{hovered.metrics[period].uptime.toFixed(3)}%</dd>
              </dl>
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-zinc-100 px-5 py-3">
        {(["healthy", "degraded", "incident"] as const).map((s) => (
          <span key={s} className="flex items-center gap-1.5 text-xs font-medium text-zinc-600">
            <span className={`h-2 w-2 rounded-full ${STATUS_STYLE[s].dot}`} aria-hidden="true" />
            {STATUS_LABEL[s]}
          </span>
        ))}
        {incidentCount > 0 ? (
          <span className="ml-auto flex items-center gap-1.5 text-xs font-medium text-red-700">
            <Radio className="h-3.5 w-3.5" aria-hidden="true" />
            {incidentCount} active incident{incidentCount > 1 ? "s" : ""}
          </span>
        ) : (
          <span className="ml-auto text-xs font-medium text-zinc-500">No active incidents</span>
        )}
      </div>
    </div>
  );
}

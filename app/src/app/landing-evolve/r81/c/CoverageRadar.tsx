"use client";

import { MapPin } from "lucide-react";
import { Reveal } from "./Reveal";
import {
  MAP_CENTER,
  MAP_VIEWBOX_SIZE,
  RADIUS_STEPS,
  SELLER_NODES,
  radiusToPx,
  type RadarAggregate,
  type RadiusKm,
} from "./data";
import {
  ACCENT,
  ACCENT_SOFT_BG,
  ACCENT_TEXT,
  BORDER,
  BORDER_STRONG,
  FG,
  FOCUS_RING,
  MUTED,
  PROSE_MD,
  SURFACE,
  SURFACE_RAISED,
} from "./tokens";

/**
 * The assigned spatial mechanism: a real distance-radius map, not a scatterplot of two sliders.
 * Nine fixed sellers sit at a fixed distance + bearing from "you"; dragging the radius control
 * expands or contracts the coverage circle, which changes which sellers are actually "in range"
 * and re-derives the three proof numbers below it from that exact filtered set.
 */
export function CoverageRadar({
  radiusKm,
  radiusIndex,
  onRadiusIndexChange,
  aggregate,
}: {
  radiusKm: RadiusKm;
  radiusIndex: number;
  onRadiusIndexChange: (index: number) => void;
  aggregate: RadarAggregate;
}) {
  const circleR = radiusToPx(radiusKm);
  const inRangeIds = new Set(aggregate.inRange.map((n) => n.id));

  return (
    <section id="radar" className="px-6 py-24 sm:px-10 lg:px-16 lg:py-28" style={{ borderTop: `1px solid ${BORDER}` }}>
      <div className="mx-auto max-w-[1400px]">
        <Reveal>
          <p className="text-xs font-semibold uppercase" style={{ letterSpacing: "0.28em", color: ACCENT_TEXT }}>
            Coverage radar
          </p>
          <h2
            className="mt-3 max-w-2xl text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl"
            style={{ fontFamily: "var(--font-display-grotesk)", color: FG }}
          >
            Verified sellers are already closer than you think.
          </h2>
          <p className={`mt-4 ${PROSE_MD} text-base font-normal leading-[1.6]`} style={{ color: MUTED }}>
            Drag the radius and watch the map, and the numbers under it, recompute from the same
            fixed set of nearby sellers.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left: the control + the 3-way derived proof */}
          <Reveal delay={0.06} className="min-w-0 lg:col-span-5">
            <div>
              <label htmlFor="radius-range" className="text-sm font-semibold" style={{ color: FG }}>
                Search radius
              </label>
              <div className="mt-3 flex items-center gap-4">
                <input
                  id="radius-range"
                  type="range"
                  min={0}
                  max={RADIUS_STEPS.length - 1}
                  step={1}
                  value={radiusIndex}
                  onChange={(event) => onRadiusIndexChange(Number(event.target.value))}
                  aria-valuetext={`${radiusKm} kilometers`}
                  className={`h-2 w-full cursor-pointer appearance-none rounded-full ${FOCUS_RING}`}
                  style={{ backgroundColor: BORDER_STRONG, accentColor: ACCENT }}
                />
                <span
                  className="min-w-[4.5rem] shrink-0 rounded-full px-3 py-1 text-center text-sm font-extrabold tabular-nums"
                  style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER_STRONG}`, color: FG }}
                >
                  {radiusKm} km
                </span>
              </div>
              <div className="mt-2 flex justify-between text-xs font-normal" style={{ color: MUTED }}>
                {RADIUS_STEPS.map((step) => (
                  <span
                    key={step}
                    className="tabular-nums"
                    style={step === radiusKm ? { color: ACCENT_TEXT, fontWeight: 600 } : undefined}
                  >
                    {step}km
                  </span>
                ))}
              </div>
            </div>

            {/* 3-way value split: three derived numbers, recomputed live from the radius above */}
            <dl
              aria-live="polite"
              aria-atomic="true"
              className="mt-8 grid grid-cols-3 gap-3 rounded-2xl p-5"
              style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}` }}
            >
              <div>
                <dt className="text-xs font-normal" style={{ color: MUTED, letterSpacing: "0.12em" }}>
                  In range
                </dt>
                <dd className="mt-1 text-2xl font-extrabold tabular-nums" style={{ color: FG }}>
                  {aggregate.count}
                  <span className="text-sm font-normal" style={{ color: MUTED }}> /{aggregate.total}</span>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-normal" style={{ color: MUTED, letterSpacing: "0.12em" }}>
                  Avg. match
                </dt>
                <dd className="mt-1 text-2xl font-extrabold tabular-nums" style={{ color: FG }}>
                  {aggregate.avgMatch !== null ? `${aggregate.avgMatch}%` : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-normal" style={{ color: MUTED, letterSpacing: "0.12em" }}>
                  Avg. off retail
                </dt>
                <dd className="mt-1 text-2xl font-extrabold tabular-nums" style={{ color: FG }}>
                  {aggregate.avgDiscount !== null ? `${aggregate.avgDiscount}%` : "—"}
                </dd>
              </div>
            </dl>

            <p className="mt-5 text-sm font-normal leading-[1.6]" style={{ color: MUTED }} aria-live="polite">
              {aggregate.closest
                ? `Closest verified match: ${aggregate.closest.label}, ${aggregate.closest.distanceKm} km away.`
                : "No verified sellers fall within this radius yet."}
            </p>
          </Reveal>

          {/* Right: the map itself */}
          <Reveal delay={0.1} className="min-w-0 lg:col-span-7">
            <figure>
              <div
                className="mx-auto aspect-square w-full max-w-[420px] rounded-2xl p-4"
                style={{ backgroundColor: SURFACE_RAISED, border: `1px solid ${BORDER}` }}
              >
                <svg
                  viewBox={`0 0 ${MAP_VIEWBOX_SIZE} ${MAP_VIEWBOX_SIZE}`}
                  preserveAspectRatio="xMidYMid meet"
                  className="h-full w-full"
                  role="img"
                  aria-label={`Map of ${aggregate.total} candidate sellers by distance from you. ${aggregate.count} of them fall within the currently selected ${radiusKm} kilometer radius.`}
                >
                  {/* Fixed reference rings, one per radius step, faint */}
                  {RADIUS_STEPS.map((step) => (
                    <circle
                      key={step}
                      cx={MAP_CENTER}
                      cy={MAP_CENTER}
                      r={radiusToPx(step)}
                      fill="none"
                      stroke={BORDER_STRONG}
                      strokeWidth={1}
                    />
                  ))}

                  {/* Active coverage disk */}
                  <circle cx={MAP_CENTER} cy={MAP_CENTER} r={circleR} fill={ACCENT_SOFT_BG} stroke={ACCENT} strokeWidth={2} />

                  {/* Seller nodes: filled = in range, hollow = out of range (shape, not color alone) */}
                  {SELLER_NODES.map((node) => {
                    const inRange = inRangeIds.has(node.id);
                    return (
                      <circle
                        key={node.id}
                        cx={node.x}
                        cy={node.y}
                        r={inRange ? 6 : 4.5}
                        fill={inRange ? ACCENT : SURFACE_RAISED}
                        stroke={inRange ? SURFACE_RAISED : MUTED}
                        strokeWidth={inRange ? 2 : 1.5}
                      />
                    );
                  })}

                  {/* You, at the center */}
                  <circle cx={MAP_CENTER} cy={MAP_CENTER} r={5} fill={FG} />
                  <circle cx={MAP_CENTER} cy={MAP_CENTER} r={9} fill="none" stroke={FG} strokeWidth={1.5} />
                </svg>
              </div>
              <figcaption
                className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs font-normal"
                style={{ letterSpacing: "0.16em", color: MUTED }}
              >
                <MapPin className="size-3.5" aria-hidden="true" />
                Fig. 02 — you, at the center; filled dots are in range
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

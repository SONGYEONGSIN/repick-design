"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { COLOR } from "./theme";
import { NUM_LISTINGS } from "./data";

// ---------------------------------------------------------------------------
// A 3-node, 2-band flow (Sankey-style) diagram: Full catalog -> Condition fit
// -> Eligible for you. Every number it draws is a real count the caller
// derived from deriveFlow() — this component only lays it out.
//
// Node x-positions sit at 1/6, 1/2 and 5/6 of the viewBox width, which lines
// up each SVG column with the centre of an equal 3-column HTML grid placed
// directly below it (grid-cols-3), so the numeric/caption labels (rendered
// as ordinary HTML, not SVG <text>, so Tailwind's colour tokens — already
// contrast-checked in theme.ts — apply directly) read as attached to their
// node without needing pixel-matched SVG text metrics.
//
// Bar height is the only thing that changes as counts change, and it is
// animated ONLY via `transform: scaleY(...)` on a fixed-size rect anchored at
// its own vertical centre (originY: 0.5) — never by animating the SVG
// `height`/`y` attributes directly, so every count change is a
// transform-only animation. The connecting ribbons are plain, un-animated
// polygons: their point coordinates update instantly on state change rather
// than tweening a non-transform shape, which keeps the rule "only animate
// transform/opacity" from ever being stretched to cover a shape morph.
// All coordinates below are rounded to 2 decimals.
// ---------------------------------------------------------------------------

const VB_W = 640;
const VB_H = 190;
const NODE_W = 16;
const MAX_BAR = 140;
const MIN_FRAC = 0.09; // smallest visible bar fraction, so a 0-count stage is never invisible
const CENTER_Y = VB_H / 2;

const X = [VB_W / 6, VB_W / 2, (VB_W * 5) / 6].map((n) => round2(n));

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function frac(count: number): number {
  const raw = count / NUM_LISTINGS;
  return round2(Math.max(raw, raw > 0 ? MIN_FRAC : 0.02));
}

export function FlowDiagram({
  full,
  conditionFit,
  eligible,
}: {
  full: number;
  conditionFit: number;
  eligible: number;
}) {
  const reduceMotion = useReducedMotion();
  const fFull = frac(full);
  const fCond = frac(conditionFit);
  const fElig = frac(eligible);

  const hFull = round2(fFull * MAX_BAR);
  const hCond = round2(fCond * MAX_BAR);
  const hElig = round2(fElig * MAX_BAR);

  const topY = round2(CENTER_Y - MAX_BAR / 2);

  const band1 = ribbonPoints(X[0] + NODE_W, hFull, X[1], hCond);
  const band2 = ribbonPoints(X[1] + NODE_W, hCond, X[2], hElig);

  const srSummary = `Flow diagram. Full catalog, ${full} listings. After your condition terms, ${conditionFit} listings. Eligible for you, ${eligible} listings.`;

  return (
    <div className="min-w-0">
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        role="img"
        aria-label={srSummary}
        className="h-auto w-full"
        style={{ overflow: "visible" }}
      >
        <polygon points={band1} fill={COLOR.surfaceAlt} aria-hidden="true" />
        <polygon points={band2} fill={COLOR.accentSoft} aria-hidden="true" />

        <motion.rect
          aria-hidden="true"
          x={X[0]}
          y={topY}
          width={NODE_W}
          height={MAX_BAR}
          rx="3"
          fill={COLOR.ink}
          style={{ originX: 0.5, originY: 0.5 }}
          animate={{ scaleY: fFull }}
          transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 30 }}
        />
        <motion.rect
          aria-hidden="true"
          x={X[1]}
          y={topY}
          width={NODE_W}
          height={MAX_BAR}
          rx="3"
          fill={COLOR.fgSoft}
          style={{ originX: 0.5, originY: 0.5 }}
          animate={{ scaleY: fCond }}
          transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 30 }}
        />
        <motion.rect
          aria-hidden="true"
          x={X[2]}
          y={topY}
          width={NODE_W}
          height={MAX_BAR}
          rx="3"
          fill={COLOR.accent}
          style={{ originX: 0.5, originY: 0.5 }}
          animate={{ scaleY: fElig }}
          transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 30 }}
        />
      </svg>

      <div className="mt-3 grid grid-cols-3 items-start gap-2 text-center">
        <FlowLabel count={full} label="Full catalog" tone="ink" />
        <FlowLabel count={conditionFit} label="Condition fit" tone="soft" />
        <FlowLabel count={eligible} label="Eligible for you" tone="accent" />
      </div>
      <div className="mt-1 grid grid-cols-3 items-center gap-2" aria-hidden="true">
        <div className="flex justify-center">
          <ArrowRight size={13} style={{ color: COLOR.muted }} />
        </div>
        <div className="flex justify-center">
          <ArrowRight size={13} style={{ color: COLOR.muted }} />
        </div>
        <div />
      </div>
    </div>
  );
}

function ribbonPoints(xLeft: number, hLeft: number, xRight: number, hRight: number): string {
  const halfLeft = round2(hLeft / 2);
  const halfRight = round2(hRight / 2);
  const y1 = round2(CENTER_Y - halfLeft);
  const y2 = round2(CENTER_Y - halfRight);
  const y3 = round2(CENTER_Y + halfRight);
  const y4 = round2(CENTER_Y + halfLeft);
  return `${xLeft},${y1} ${xRight},${y2} ${xRight},${y3} ${xLeft},${y4}`;
}

function FlowLabel({
  count,
  label,
  tone,
}: {
  count: number;
  label: string;
  tone: "ink" | "soft" | "accent";
}) {
  const color = tone === "ink" ? COLOR.ink : tone === "accent" ? COLOR.accentStrong : COLOR.fgSoft;
  return (
    <div className="min-w-0">
      <p
        className="font-extrabold tabular-nums leading-none"
        style={{ fontFamily: "var(--font-display-mono)", color, fontSize: "1.6rem", letterSpacing: "0.12em" }}
      >
        {count}
      </p>
      <p className="mt-1 truncate text-[10px] font-semibold" style={{ color: COLOR.muted, letterSpacing: "0.16em" }}>
        {label.toUpperCase()}
      </p>
    </div>
  );
}

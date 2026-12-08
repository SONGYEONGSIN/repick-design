"use client";

import { buildVennLayout } from "./venn";
import { ACCENT } from "./ui";

type Props = {
  countA: number;
  countB: number;
  overlapCount: number;
  labelA: string;
  labelB: string;
};

/**
 * Real SVG geometry, not a decorative stand-in: `buildVennLayout` solves for the actual distance
 * between the two circle centers so that their drawn intersection matches the live listing
 * overlap. The lens itself is rendered as circle A clipped to circle B's bounds — the painted
 * shape IS the geometric intersection of the two circles placed by that math, not a separately
 * hand-drawn approximation of one.
 *
 * Deliberately no numerals painted inside the shapes: when one group's matches are a strict
 * subset of the other's (a real, reachable state here — pick a narrow "your filters" that only
 * ever matches overlap listings), that group's whole circle becomes the solid overlap fill, and
 * any label color chosen for the *un*filled state would sit on the wrong background in that
 * case. The three live counts render as ordinary text in `Hero.tsx`, next to the diagram, on the
 * page's plain surface color — correct in every geometry the solver can produce. The SVG carries
 * the proportional picture; the numbers it illustrates live outside it.
 *
 * Horizontal (side-by-side), at every breakpoint — see venn.ts for why that's the compacter
 * choice for this page's actual binding constraint (hero height, not hero width).
 */
export function VennDiagram({ countA, countB, overlapCount, labelA, labelB }: Props) {
  const layout = buildVennLayout(countA, countB, overlapCount);
  const clipIdB = "venn-clip-b";

  return (
    <svg
      role="img"
      aria-label={`Venn diagram: ${countA} listings match ${labelA}, ${countB} match ${labelB}, ${overlapCount} match both.`}
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      width="100%"
      preserveAspectRatio="xMidYMid meet"
      style={{ aspectRatio: `${layout.width} / ${layout.height}` }}
      className="block max-w-full"
    >
      <defs>
        <clipPath id={clipIdB}>
          <circle cx={layout.cxB} cy={layout.cyB} r={layout.rB} />
        </clipPath>
      </defs>

      {/* Group A — "you" */}
      <circle cx={layout.cxA} cy={layout.cyA} r={layout.rA} fill="#FFE4E6" stroke={ACCENT} strokeWidth={1.5} />
      {/* Group B — the other saved search */}
      <circle cx={layout.cxB} cy={layout.cyB} r={layout.rB} fill="#F4F4F5" stroke="#71717A" strokeWidth={1.5} />
      {/* Overlap — the true geometric intersection of the two circles above, painted solid */}
      <circle cx={layout.cxA} cy={layout.cyA} r={layout.rA} clipPath={`url(#${clipIdB})`} fill={ACCENT} fillOpacity={0.92} />
    </svg>
  );
}

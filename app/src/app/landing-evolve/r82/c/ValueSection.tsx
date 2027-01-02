"use client";

import { Reveal } from "./Reveal";
import { AllocatorSliders } from "./AllocatorSliders";
import {
  TRAIT_KEYS,
  TRAIT_LABEL,
  TOTAL_POINTS,
  bestFitListing,
  traitContributions,
  type TraitKey,
  type Weights,
} from "./data";
import { ACCENT, ACCENT_TEXT, BORDER, BORDER_STRONG, FG, MUTED, PROSE_MD, SURFACE } from "./tokens";

// A 4-step solid ladder of the accent hue, darkest last -- used (instead of CSS `opacity`) so the
// white numeral printed inside each segment always sits on a fully opaque fill. `opacity` would
// have faded the segment's own text along with its background, silently breaking the white-on-
// fill contrast math for every step except the first. Every shade below still clears 4.5:1 for
// small white text (computed by hand, WCAG relative-luminance formula):
//   #A21CAF -> 6.32:1   #86198F -> 8.24:1   #701A75 -> 10.03:1   #4A044E -> 14.81:1
const SEGMENT_COLOR: Record<TraitKey, string> = {
  condition: ACCENT,
  price: "#86198F",
  speed: "#701A75",
  trust: "#4A044E",
};

/**
 * Section 3 ("Value, three-part split"): the SAME allocator and the SAME lifted `weights` state
 * from Client.tsx, threaded into a second, deeper manifestation -- a read-only stacked-bar
 * restatement of the allocation (a different chart type than the Hero's radar, same underlying
 * numbers) plus a contribution breakdown that accounts for every point of the current best-fit
 * listing's live score. Nothing here is a second, independent mechanism; it is the same real
 * derivation surfaced again, just with more of the "why" shown.
 */
export function ValueSection({
  weights,
  onSliderChange,
}: {
  weights: Weights;
  onSliderChange: (key: TraitKey, rawValue: number) => void;
}) {
  const { listing, score } = bestFitListing(weights);
  const contributions = traitContributions(listing, weights);

  return (
    <section
      id="allocate-detail"
      className="px-6 py-24 sm:px-10 lg:px-16 lg:py-28"
      style={{ borderTop: `1px solid ${BORDER}` }}
    >
      <div className="mx-auto max-w-[1400px]">
        <Reveal>
          <p className="text-xs font-semibold uppercase" style={{ letterSpacing: "0.28em", color: ACCENT_TEXT }}>
            Why this, exactly
          </p>
          <h2
            className="mt-3 max-w-2xl text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl"
            style={{ fontFamily: "var(--font-display-wide)", color: FG }}
          >
            Every point in that score is accounted for.
          </h2>
          <p className={`mt-4 ${PROSE_MD} text-base font-normal leading-[1.6]`} style={{ color: MUTED }}>
            Adjust your mix again here -- the stacked bar below and the breakdown on the right
            update from the exact same four numbers as the allocator above.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <Reveal delay={0.05} className="min-w-0 lg:col-span-5">
            <div className="rounded-2xl p-5 sm:p-6" style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}` }}>
              <AllocatorSliders weights={weights} onSliderChange={onSliderChange} />
            </div>
          </Reveal>

          <Reveal delay={0.1} className="min-w-0 lg:col-span-7">
            <div className="rounded-2xl p-5 sm:p-6" style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}` }}>
              <p className="text-xs font-semibold uppercase" style={{ letterSpacing: "0.16em", color: MUTED }}>
                Your 100 points, as one bar
              </p>
              <div
                role="img"
                aria-label={`${weights.condition} percent condition, ${weights.price} percent price fairness, ${weights.speed} percent speed of delivery, ${weights.trust} percent seller trust`}
                className="relative mt-3 flex h-10 w-full overflow-hidden rounded-xl"
              >
                {TRAIT_KEYS.map((key) => (
                  <div
                    key={key}
                    aria-hidden="true"
                    className="flex min-w-0 items-center justify-center overflow-hidden transition-[width] duration-150 motion-reduce:transition-none"
                    style={{ width: `${weights[key]}%`, backgroundColor: SEGMENT_COLOR[key] }}
                  >
                    {weights[key] >= 12 && (
                      <span className="truncate px-1 text-[11px] font-extrabold text-white tabular-nums">
                        {weights[key]}
                      </span>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                {TRAIT_KEYS.map((key) => (
                  <div key={key} className="flex items-center gap-1.5 text-xs font-normal" style={{ color: MUTED }}>
                    <span
                      aria-hidden="true"
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: SEGMENT_COLOR[key] }}
                    />
                    {TRAIT_LABEL[key]}
                  </div>
                ))}
              </div>

              <div className="mt-6 border-t pt-5" style={{ borderColor: BORDER }}>
                <p className="text-xs font-semibold uppercase" style={{ letterSpacing: "0.16em", color: MUTED }}>
                  How the {listing.title}&rsquo;s {score}% breaks down
                </p>
                <dl className="mt-3 flex flex-col gap-2.5">
                  {TRAIT_KEYS.map((key) => (
                    <div key={key} className="flex min-w-0 items-center gap-3">
                      <dt className="w-28 shrink-0 text-xs font-normal" style={{ color: MUTED }}>
                        {TRAIT_LABEL[key]}
                      </dt>
                      <dd className="flex min-w-0 flex-1 items-center gap-2">
                        <span
                          className="h-2 rounded-full"
                          style={{
                            width: `${Math.max(4, (contributions[key] / Math.max(score, 1)) * 100)}%`,
                            backgroundColor: ACCENT,
                            border: `1px solid ${BORDER_STRONG}`,
                          }}
                        />
                        <span className="shrink-0 text-xs font-extrabold tabular-nums" style={{ color: FG }}>
                          {contributions[key]} pts
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 text-xs font-normal" style={{ color: MUTED }}>
                  Those four contributions always add up to exactly {score} of {TOTAL_POINTS} --
                  the same score shown on the card above.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

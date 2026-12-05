"use client";

import { STAGES } from "./data";
import { COLOR } from "./theme";

/**
 * Mobile-fold fix (post-judgment, scoped to this component only — see commit note / gap report):
 * below `lg` the device collapses to its minimum legible footprint so the two compact
 * product-proof cards after it still fit inside the 390x900 fold alongside the headline —
 * the eyebrow/"viewing" row is hidden, the instructional caption becomes `sr-only` instead of
 * visible text, and the 6 stage pills drop their text labels for icon-only chips in a single
 * row. Every piece of information that disappears visually below `lg` stays in the accessibility
 * tree (via `sr-only` / `aria-valuetext` / `aria-label`) or is restored at `lg:` where height is
 * no longer a fold constraint. No change to the ratchet mechanism, defaults, or desktop rendering.
 */
export function DeviceScrub({
  livePosition,
  earnedStageIds,
  earnedCount,
  confidenceScore,
  justUnlockedId,
  onScrub,
}: {
  livePosition: number;
  earnedStageIds: string[];
  earnedCount: number;
  confidenceScore: number;
  justUnlockedId: string | null;
  onScrub: (value: number) => void;
}) {
  const liveStage =
    [...STAGES].reverse().find((s) => s.threshold <= livePosition) ?? STAGES[0];

  return (
    <div
      className="rounded-2xl p-3 lg:p-5"
      style={{ backgroundColor: COLOR.surface, border: `1px solid ${COLOR.border}` }}
    >
      {/* Eyebrow + live "viewing" caption — decorative/supplementary; the range input's own
          aria-label + aria-valuetext already carry this information for assistive tech at
          every breakpoint, so hiding this row below `lg` loses no accessible content. */}
      <div className="hidden items-baseline justify-between gap-3 lg:flex">
        <p
          className="text-xs font-semibold"
          style={{ color: COLOR.muted, letterSpacing: "0.28em" }}
        >
          VERIFICATION RATCHET
        </p>
        <p className="text-xs" style={{ color: COLOR.muted }}>
          Viewing: <span style={{ color: COLOR.fgSoft }}>{liveStage.label}</span>
        </p>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={livePosition}
        onChange={(e) => onScrub(Number(e.target.value))}
        aria-label="Verification pipeline scrub"
        aria-valuetext={`${liveStage.label}, position ${livePosition} of 100`}
        className="mt-0 h-6 w-full cursor-pointer rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 lg:mt-3"
        style={{ accentColor: COLOR.accent, outlineColor: COLOR.accentTint }}
      />

      {/* sr-only below `lg` (present for assistive tech, zero layout height); a normal caption
          at `lg:` where it doesn't threaten the fold. */}
      <p
        className="sr-only lg:not-sr-only lg:mt-1 lg:text-[11px] lg:leading-relaxed"
        style={{ color: COLOR.muted }}
      >
        Drag forward to verify each stage. Earned stages stay locked even if you pull back.
      </p>

      <div
        className="mt-2 flex flex-wrap gap-1.5 lg:mt-4 lg:gap-2"
        role="list"
        aria-label="Pipeline stages"
      >
        {STAGES.map((stage) => {
          const earned = earnedStageIds.includes(stage.id);
          const justUnlocked = justUnlockedId === stage.id;
          const Icon = stage.Icon;
          return (
            <div
              key={stage.id}
              role="listitem"
              className={`inline-flex items-center gap-1 rounded-full px-1.5 py-1 text-xs font-semibold transition-colors lg:gap-1.5 lg:px-2.5 lg:py-1.5 ${
                justUnlocked ? "r61b-pop" : ""
              }`}
              style={{
                backgroundColor: earned ? COLOR.accent : "transparent",
                border: `1px solid ${earned ? COLOR.accent : COLOR.borderStrong}`,
                color: earned ? "#FFFFFF" : COLOR.muted,
              }}
            >
              <Icon
                size={14}
                aria-hidden="true"
                style={{ color: earned ? "#FFFFFF" : COLOR.muted }}
              />
              {/* Visible label restored at `lg:` only — it's aria-hidden at every breakpoint
                  because the sr-only span below is the single, always-present accessible name
                  for this pill, so there's never a double announcement. */}
              <span aria-hidden="true" className="hidden lg:inline">
                {stage.label}
              </span>
              <span className="sr-only">
                {stage.label} — {earned ? "verified" : "not yet verified"}
              </span>
            </div>
          );
        })}
      </div>

      <div
        className="mt-2 flex items-end justify-between gap-3 border-t pt-2 lg:mt-4 lg:pt-3"
        style={{ borderColor: COLOR.border }}
      >
        <div>
          <p className="text-xl font-extrabold lg:text-2xl" style={{ color: COLOR.fg }}>
            {confidenceScore}%
          </p>
          <p
            className="text-[10px] font-semibold"
            style={{ color: COLOR.accentTint, letterSpacing: "0.12em" }}
          >
            PRICE CONFIDENCE
          </p>
        </div>
        <p className="text-xs" style={{ color: COLOR.muted }}>
          {earnedCount} of {STAGES.length} stages verified
        </p>
      </div>
    </div>
  );
}

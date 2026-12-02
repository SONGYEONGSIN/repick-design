"use client";

import { STAGES } from "./data";
import { COLOR } from "./theme";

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
      className="rounded-2xl p-4 sm:p-5"
      style={{ backgroundColor: COLOR.surface, border: `1px solid ${COLOR.border}` }}
    >
      <div className="flex items-baseline justify-between gap-3">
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
        className="mt-3 h-6 w-full cursor-pointer rounded-full focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ accentColor: COLOR.accent, outlineColor: COLOR.accentTint }}
      />
      <p className="mt-1 text-[11px] leading-relaxed" style={{ color: COLOR.muted }}>
        Drag forward to verify each stage. Earned stages stay locked even if you pull back.
      </p>

      <div className="mt-4 flex flex-wrap gap-2" role="list" aria-label="Pipeline stages">
        {STAGES.map((stage) => {
          const earned = earnedStageIds.includes(stage.id);
          const justUnlocked = justUnlockedId === stage.id;
          const Icon = stage.Icon;
          return (
            <div
              key={stage.id}
              role="listitem"
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold transition-colors ${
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
              {stage.label}
              <span className="sr-only">{earned ? " — verified" : " — not yet verified"}</span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-end justify-between gap-3 border-t pt-3" style={{ borderColor: COLOR.border }}>
        <div>
          <p className="text-2xl font-extrabold" style={{ color: COLOR.fg }}>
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

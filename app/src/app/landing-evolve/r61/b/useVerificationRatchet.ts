import { useCallback, useMemo, useRef, useState } from "react";
import { DEFAULT_POSITION, STAGES, getConfidenceScore, getEarnedStageIds } from "./data";

/**
 * The ratchet, in one place.
 *
 * `livePosition`        — where the scrub thumb currently sits. Fully reversible: dragging it
 *                          back down changes this value freely.
 * `maxPositionReached`  — the high-water mark. The furthest the scrub has ever reached this
 *                          session. It ONLY EVER INCREASES — this is the ratchet mechanism.
 *
 * Earned stages, `earnedCount` and `confidenceScore` are all derived from `maxPositionReached`
 * only. `livePosition` never feeds the badge list or the score, so pulling the scrub backward
 * cannot un-earn a badge or lower price confidence — it can only preview an earlier stage.
 */
export function useVerificationRatchet() {
  const [livePosition, setLivePosition] = useState(DEFAULT_POSITION);
  const [maxPositionReached, setMaxPositionReached] = useState(DEFAULT_POSITION);
  const [justUnlockedId, setJustUnlockedId] = useState<string | null>(null);
  const unlockTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleScrub = useCallback((value: number) => {
    setLivePosition(value);
    setMaxPositionReached((prevMax) => {
      if (value <= prevMax) return prevMax; // ratchet: never moves backward
      const newlyEarned = STAGES.find((s) => s.threshold > prevMax && s.threshold <= value);
      if (newlyEarned) {
        setJustUnlockedId(newlyEarned.id);
        if (unlockTimer.current) clearTimeout(unlockTimer.current);
        unlockTimer.current = setTimeout(() => setJustUnlockedId(null), 900);
      }
      return value;
    });
  }, []);

  // Derived from maxPositionReached — the high-water mark — never from livePosition.
  const earnedStageIds = useMemo(() => getEarnedStageIds(maxPositionReached), [maxPositionReached]);
  const earnedCount = earnedStageIds.length;
  const confidenceScore = useMemo(() => getConfidenceScore(earnedCount), [earnedCount]);

  return {
    livePosition,
    maxPositionReached,
    earnedStageIds,
    earnedCount,
    confidenceScore,
    justUnlockedId,
    handleScrub,
  };
}

export type VerificationRatchet = ReturnType<typeof useVerificationRatchet>;

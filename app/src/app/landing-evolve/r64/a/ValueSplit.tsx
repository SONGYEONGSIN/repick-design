"use client";

import { CHECKPOINTS, type CheckpointId } from "./data";
import { trustScore } from "./model";
import { TrustChecklist } from "./TrustChecklist";
import { TrustMeter } from "./TrustMeter";
import { CAPTION, FG, MUTED } from "./tokens";

interface ValueSplitProps {
  revealed: ReadonlySet<CheckpointId>;
  onToggle: (id: CheckpointId) => void;
}

/**
 * The manipulation section. Left: the 5-item tap-to-reveal checklist itself. Right: the live
 * trust-score meter and the listing-qualification count it drives. Both sides read the exact same
 * `revealed` set — there is no second, independently-updated copy of the score anywhere.
 */
export function ValueSplit({ revealed, onToggle }: ValueSplitProps) {
  const score = trustScore(revealed);

  return (
    <section id="checklist" className="px-4 py-14 sm:px-8 lg:px-12 lg:py-24">
      <div className="max-w-[1180px]">
        <p className={CAPTION} style={{ color: MUTED }}>
          The trust checklist
        </p>
        <h2 className="mt-2 max-w-[640px] text-[clamp(1.6rem,2.8vw+0.8rem,2.3rem)] font-extrabold leading-[1.1] tracking-[-0.02em]" style={{ color: FG }}>
          Open any check, in any order. The score — and what qualifies — follows.
        </h2>
        <p className="mt-3 max-w-[560px] text-[14.5px] font-normal leading-[1.6]" style={{ color: MUTED }}>
          There&apos;s no required sequence. Tap one, five, or anything in between — the trust score on
          the right is simply how many of these {CHECKPOINTS.length} you&apos;ve opened.
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-start lg:gap-10">
          <TrustChecklist revealed={revealed} onToggle={onToggle} />
          <div className="lg:sticky lg:top-6">
            <TrustMeter score={score} revealedCount={revealed.size} />
          </div>
        </div>
      </div>
    </section>
  );
}
